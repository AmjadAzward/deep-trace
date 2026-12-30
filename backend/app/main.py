import asyncio
import hashlib
import json
import os
import secrets
import shutil
import time
from collections import Counter, defaultdict, deque
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal
from uuid import uuid4

from fastapi import APIRouter, FastAPI, Form, HTTPException, Query, Request, UploadFile
from fastapi.responses import FileResponse, JSONResponse, StreamingResponse
from pydantic import BaseModel, Field

from . import jobs, media, reports
from . import registry as reg
from . import store as db
from .research import router as research_router

KEYS = os.getenv("DEEPTRACE_KEYS", "").split(",") if os.getenv("DEEPTRACE_KEYS") else []
if (os.getenv("HOSTED") == "1" or media.DEMO) and (not KEYS or min(map(len, KEYS)) < 24):
    raise RuntimeError("Hosted mode requires long DEEPTRACE_KEYS")
rate = defaultdict(deque)


def purge():
    with db.engine.connect() as conn:
        rows = conn.execute(db.records.select().where(db.records.c.kind == "investigations")).all()
    for r in rows:
        hours = r.data.get("retention_hours", 0)
        if (
            hours
            and (datetime.now(timezone.utc) - datetime.fromisoformat(r.created)).total_seconds()
            > hours * 3600
        ):
            try:
                db.remove(r.owner, "investigations", r.id)
            except HTTPException:
                pass


async def cleanup():
    while True:
        await asyncio.to_thread(purge)
        await asyncio.sleep(60)


@asynccontextmanager
async def lifespan(app):
    db.schema.create_all(db.engine)
    if not jobs.BROKER:
        with db.engine.begin() as conn:
            for r in conn.execute(db.records.select().where(db.records.c.kind == "jobs")).all():
                if r.data["status"] in db.ACTIVE:
                    conn.execute(
                        db.records.update()
                        .where(db.records.c.id == r.id)
                        .values(data={**r.data, "status": "Interrupted"})
                    )
                    shutil.rmtree(db.folder(r.id), ignore_errors=True)
    task = asyncio.create_task(cleanup())
    yield
    task.cancel()


app = FastAPI(
    title="DeepTrace",
    version="1.0",
    lifespan=lifespan,
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
)
api = APIRouter(prefix="/api/v1")


def identify(key):
    for candidate in KEYS:
        if candidate and secrets.compare_digest(candidate.encode(), key.encode()):
            return hashlib.sha256(key.encode()).hexdigest()
    return None if KEYS else "local"


@app.middleware("http")
async def guard(request: Request, call_next):
    rid = uuid4().hex

    def error(status, msg):
        return JSONResponse(
            {"detail": msg, "request_id": rid}, status, headers={"X-Request-ID": rid}
        )

    host = request.headers.get("host", "").split(":")[0]
    if not KEYS and host not in ("localhost", "127.0.0.1", "testserver"):
        return error(403, "Local access only")
    origin = request.headers.get("origin")
    permitted = {os.getenv("SITE_URL", "http://127.0.0.1:3000").rstrip("/")}
    if not KEYS:
        permitted.update(("http://localhost:3000", "http://127.0.0.1:3000"))
    if origin and origin not in permitted and origin != str(request.base_url).rstrip("/"):
        return error(403, "Origin rejected")
    if request.headers.get("sec-fetch-site") == "cross-site":
        return error(403, "Cross-site access denied")
    key = request.headers.get("x-api-key", request.cookies.get("dt", ""))
    owner = identify(key)
    times = rate[owner or "anon"]
    t = time.monotonic()
    while times and t - times[0] > 60:
        times.popleft()
    if len(times) >= int(os.getenv("RATE_LIMIT", "600")):
        return error(429, "Slow down")
    times.append(t)
    if not owner and request.url.path not in ("/api/v1/health", "/api/v1/session"):
        return error(401, "API key required")
    if request.method in ("POST", "PATCH", "PUT"):
        size = request.headers.get("content-length", "")
        if not size.isdigit() or int(size) > media.MAX_BYTES + 65536:
            return error(413, "Missing length or request too large")
    request.state.owner = owner
    response = await call_next(request)
    response.headers.update(
        {"X-Request-ID": rid, "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store"}
    )
    return response


@api.post("/session")
def login(request: Request):
    key = request.headers.get("x-api-key", "")
    if not identify(key):
        raise HTTPException(401, "Invalid key")
    r = JSONResponse({"ok": True})
    r.set_cookie(
        "dt", key, httponly=True, samesite="strict", secure=os.getenv("SECURE_COOKIES") == "1"
    )
    return r


@api.delete("/session")
def logout():
    r = JSONResponse({"ok": True})
    r.delete_cookie("dt")
    return r


def user(request: Request):
    return request.state.owner


@api.get("/health")
def health():
    return {"status": "ok", "auth": bool(KEYS), "worker": "Celery" if jobs.BROKER else "Local CPU"}


@api.get("/system")
def system():
    return media.system()


@api.get("/capabilities")
def capabilities():
    return dict(
        formats=media.FORMATS, models=models(), explanations=["occlusion"], temporal_model=False
    )


@api.get("/stats")
def stats(request: Request):
    owner = user(request)
    runs = db.listing(owner, "jobs")
    done = [j for j in runs if j["status"] == "Completed"]
    return dict(
        investigations=len(db.listing(owner, "investigations")),
        files=len(set(j["parent"] for j in done)),
        media=Counter(j["media"] for j in done),
        jobs=Counter(j["status"] for j in runs),
        active=sum(j["status"] in db.ACTIVE for j in runs),
        reports=len(db.listing(owner, "reports")),
        models=sum(m["status"] == "Verified" for m in models()),
    )


class Case(BaseModel):
    name: str = Field(min_length=1, max_length=100, pattern=r"\S")
    description: str = Field("", max_length=1000)
    notes: str = Field("", max_length=12000)
    archived: bool = False
    retention_hours: int = Field(0, ge=0, le=87600)


class Update(Case):
    name: str | None = Field(None, min_length=1, max_length=100, pattern=r"\S")


class Settings(BaseModel):
    resolution: int = Field(960, ge=128, le=1600)
    quality: int = Field(90, ge=20, le=100)
    threshold: float = Field(0.5, ge=0, le=1)


@api.get("/settings")
def settings(request: Request):
    rows = db.listing(user(request), "settings")
    return Settings(**rows[0]) if rows else Settings()


@api.patch("/settings")
def save_settings(request: Request, opt: Settings):
    owner = user(request)
    rows = db.listing(owner, "settings")
    if rows:
        return db.patch(owner, "settings", rows[0]["id"], **opt.model_dump(exclude_unset=True))
    return db.create(owner, "settings", opt.model_dump())


def log(owner, case, event):
    db.create(owner, "activity", dict(event=event), case)


@api.post("/investigations")
def add(request: Request, data: Case):
    if media.DEMO:
        data.retention_hours = 1
    return db.create(user(request), "investigations", data.model_dump())


@api.patch("/investigations/{uid}")
def edit(request: Request, uid: str, data: Update):
    changes = data.model_dump(exclude_unset=True, exclude_none=True)
    if media.DEMO:
        changes["retention_hours"] = 1
    updated = db.patch(user(request), "investigations", uid, **changes)
    log(user(request), uid, "Updated " + ", ".join(changes))
    return updated


@api.post("/evidence/upload")
def upload(
    request: Request, file: UploadFile, investigation_id: str = Form(), sha512: bool = Form(False)
):
    owner = user(request)
    db.get(owner, "investigations", investigation_id)
    name = file.filename or ""
    if len(name) > 180 or any(c in name for c in "/\\\x00") or any(ord(c) < 32 for c in name):
        raise HTTPException(422, "Invalid filename")
    ext = Path(name).suffix.lower()
    if ext[1:] not in media.TYPES:
        raise HTTPException(415, "Unsupported extension")
    uid = uuid4().hex
    out = db.folder(uid)
    out.mkdir(mode=0o700)
    p = out / ("original" + ext)
    try:
        with p.open("xb") as target:
            while chunk := file.file.read(1 << 20):
                target.write(chunk)
                if target.tell() > media.MAX_BYTES:
                    raise HTTPException(413, "File too large")
        p.chmod(0o400)
        data = media.inspect(p, file.content_type or "")
        hash256 = reg.digest(p)
        duplicate = next(
            (e["id"] for e in db.listing(owner, "evidence") if e["sha256"] == hash256), None
        )
        record = db.create(
            owner,
            "evidence",
            dict(
                **data,
                stored=p.name,
                filename=name,
                size=p.stat().st_size,
                sha256=hash256,
                sha512=reg.digest(p, "sha512") if sha512 else None,
                duplicate=duplicate,
                bookmark=False,
            ),
            investigation_id,
            uid,
        )
    except Exception as exc:
        shutil.rmtree(out, ignore_errors=True)
        if isinstance(exc, HTTPException):
            raise
        raise HTTPException(422, "Invalid media, MIME mismatch or unsupported limits") from exc
    log(owner, investigation_id, "Uploaded " + uid)
    return record


@api.get("/evidence/{uid}/original")
def original(request: Request, uid: str):
    e = db.get(user(request), "evidence", uid)
    return FileResponse(jobs.original(e), media_type=e["mime"])


@api.get("/evidence/{uid}/metadata")
def metadata(request: Request, uid: str):
    return db.get(user(request), "evidence", uid)["metadata"]


@api.patch("/evidence/{uid}")
def bookmark(request: Request, uid: str, bookmark: bool):
    return db.patch(user(request), "evidence", uid, bookmark=bookmark)


@api.post("/evidence/{uid}/verify-integrity")
def verify(request: Request, uid: str):
    e = db.get(user(request), "evidence", uid)
    p = jobs.original(e)
    ok = (
        p.is_file()
        and reg.digest(p) == e["sha256"]
        and (not e["sha512"] or reg.digest(p, "sha512") == e["sha512"])
    )
    log(user(request), e["parent"], f"Integrity {uid} • {ok}")
    return {"verified": ok}


@api.get("/models")
def models():
    return [reg.details(k) for k in reg.CATALOG]


@api.get("/models/{key}")
def model(key: Literal["image", "face", "speech"]):
    return reg.details(key)


@api.post("/models/{key}/{action}")
def manage(
    key: Literal["image", "face", "speech"],
    action: Literal["verify", "install", "activate", "disable", "remove"],
):
    if (KEYS or media.DEMO) and action != "verify":
        raise HTTPException(403, "Manage hosted models from the server")
    p = reg.path(key)
    disabled = p.with_suffix(".disabled")
    if action == "install":
        reg.install(key)
    if action == "remove":
        p.unlink(missing_ok=True)
    if action == "disable":
        disabled.touch()
    if action in ("activate", "remove", "install"):
        disabled.unlink(missing_ok=True)
    reg.verified.cache_clear()
    reg.session.cache_clear()
    return reg.details(key)


@api.post("/analyze/{mode}")
def analyze(
    request: Request,
    mode: Literal["image", "audio", "video", "metadata", "provenance", "forensics"],
    cfg: jobs.Config,
):
    return jobs.submit(user(request), mode, cfg)


@api.post("/jobs/{uid}/{action}")
def control(request: Request, uid: str, action: Literal["retry", "cancel"]):
    owner = user(request)
    j = db.get(owner, "jobs", uid)
    if action == "retry":
        return jobs.submit(owner, j["mode"], jobs.Config(**j["config"]))
    if j["status"] not in db.ACTIVE:
        raise HTTPException(409, "Already finished")
    return db.patch(owner, "jobs", uid, status="Cancelling")


@api.get("/jobs/{uid}/events")
async def events(request: Request, uid: str):
    owner = user(request)
    db.get(owner, "jobs", uid)

    async def feed():
        while not await request.is_disconnected():
            j = await asyncio.to_thread(db.get, owner, "jobs", uid)
            j.pop("result", None)
            yield "data: " + json.dumps(j) + "\n\n"
            if j["status"] not in db.ACTIVE:
                return
            await asyncio.sleep(0.75)

    return StreamingResponse(feed(), media_type="text/event-stream")


@api.get("/analyses/{uid}/artifacts/{name}")
def artifact(request: Request, uid: str, name: str):
    j = db.get(user(request), "jobs", uid)
    if name not in j.get("result", {}).get("artifacts", {}):
        raise HTTPException(404, "Artifact unavailable")
    return FileResponse(db.folder(uid) / name)


@api.get("/analyses/{uid}/{part}")
def parts(request: Request, uid: str, part: Literal["frames", "segments", "explanations"]):
    data = db.get(user(request), "jobs", uid).get("result", {})
    if part == "explanations":
        return [
            row["explanation"] for row in [data, *data.get("faces", [])] if "explanation" in row
        ]
    return data.get(part, [])


@api.post("/reports")
def report(request: Request, opts: reports.Options):
    return reports.generate(user(request), opts)


@api.get("/reports/{uid}/download")
def download(request: Request, uid: str, format: Literal["html", "json", "pdf", "csv"] = "pdf"):
    db.get(user(request), "reports", uid)
    return FileResponse(
        db.folder(uid) / ("report." + format), filename=f"DeepTrace-{uid[:8]}.{format}"
    )


class Pair(BaseModel):
    left: str
    right: str


@api.post("/compare")
def compare(request: Request, pair: Pair):
    import base64
    import io

    from PIL import ImageChops

    from .images import load_image

    a, b = [db.get(user(request), "evidence", key) for key in (pair.left, pair.right)]
    result = dict(same_digest=a["sha256"] == b["sha256"], aligned=False)
    if a["media"] == b["media"] == "image":
        x, y = [load_image(jobs.original(e), 960) for e in (a, b)]
        buf = io.BytesIO()
        ImageChops.difference(x, y.resize(x.size)).save(buf, "PNG")
        result.update(
            difference=base64.b64encode(buf.getvalue()).decode(),
            normalization="Right resized to left. No registration.",
        )
    return result


@api.post("/live")
def live(file: UploadFile):
    import tempfile

    from .detection import vision
    from .images import load_image

    if KEYS:
        raise HTTPException(403, "Local mode only")
    with tempfile.TemporaryDirectory(dir=reg.ROOT) as d:
        p = Path(d) / "camera.jpg"
        p.write_bytes(file.file.read(2000000))
        media.inspect(p, "image/jpeg")
        return vision(load_image(p, 640), Path(d), jobs.Config(evidence_id="live"), lambda *_: None)


Collection = Literal["investigations", "evidence", "activity", "jobs", "analyses", "reports"]


@api.get("/{kind}")
def index(
    request: Request,
    kind: Collection,
    parent: str | None = None,
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
):
    rows = db.listing(user(request), "jobs" if kind == "analyses" else kind, parent, limit, offset)
    if kind == "jobs":
        for j in rows:
            j.pop("result", None)
    return rows


@api.get("/{kind}/{uid}")
def show(request: Request, kind: Collection, uid: str):
    return db.get(user(request), "jobs" if kind == "analyses" else kind, uid)


@api.delete("/{kind}/{uid}")
def delete(request: Request, kind: Literal["investigations", "evidence", "reports"], uid: str):
    db.remove(user(request), kind, uid)
    return {"deleted": uid}


app.include_router(research_router, prefix="/api/v1")
app.include_router(api)
