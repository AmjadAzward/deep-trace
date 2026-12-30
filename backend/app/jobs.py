import logging
import os
import shutil
import time
from concurrent.futures import ThreadPoolExecutor
from threading import Lock
from typing import Literal

import psutil
from pydantic import BaseModel, ConfigDict, Field

from .images import analyze_image
from .media import DEMO, credentials
from .registry import CATALOG, digest
from .sound import analyze_audio
from .store import ACTIVE, create, engine, folder, get, now, patch, records
from .video import analyze_video


class Config(BaseModel):
    model_config = ConfigDict(extra="forbid")
    evidence_id: str
    models: list[Literal["image", "face", "speech"]] = Field(
        default_factory=lambda: list(CATALOG), max_length=3
    )
    threshold: float = Field(0.5, ge=0, le=1)
    quality: int = Field(90, ge=20, le=100)
    similarity: float = Field(0.89, ge=0.6, le=1)
    resolution: int = Field(960, ge=128, le=1600)
    explain: bool = False
    faces: bool = True
    interval: float = Field(2, ge=0.2, le=60)
    max_frames: int = Field(10 if DEMO else 24, ge=1, le=10 if DEMO else 80)
    temporal: bool = True
    audio: bool = True
    sample_rate: Literal[8000, 16000, 32000, 48000] = 16000
    segment: float = Field(4, ge=1, le=4)
    window: Literal[256, 512, 1024, 2048] = 512
    overlap: float = Field(0.5, ge=0, le=0.8)


pool = ThreadPoolExecutor(max_workers=1)
lock = Lock()
BROKER = os.getenv("REDIS_URL")
if BROKER:
    from celery import Celery

    celery = Celery("trace", broker=BROKER)
    celery.conf.update(worker_prefetch_multiplier=1, task_soft_time_limit=850, task_time_limit=900)


class Cancelled(Exception):
    pass


def original(e):
    return folder(e["id"]) / e["stored"]


def execute(owner: str, uid: str):
    job = get(owner, "jobs", uid)
    cfg = Config(**job["config"])
    e = get(owner, "evidence", cfg.evidence_id)
    p = original(e)
    out = folder(uid)
    start = time.perf_counter()
    stage = None

    def tick(state, n=None, total=None):
        nonlocal stage
        if get(owner, "jobs", uid)["status"] in ("Cancelling", "Cancelled"):
            raise Cancelled()
        if time.perf_counter() - start > 840:
            raise TimeoutError()
        if stage != state or n is not None:
            patch(
                owner,
                "jobs",
                uid,
                status=state,
                processed=n,
                total=total,
                elapsed=round(time.perf_counter() - start, 2),
            )
            stage = state

    try:
        tick("Preprocessing")
        out.mkdir(mode=0o700)
        if digest(p) != e["sha256"]:
            raise ValueError("Original failed integrity verification")
        mode = job["mode"]
        if mode == "metadata":
            result = {"metadata": e["metadata"]}
        elif mode == "provenance":
            result = {"provenance": credentials(p)}
        elif e["media"] == "video":
            result = analyze_video(p, out, cfg, tick, e["metadata"])
        else:
            result = {"image": analyze_image, "audio": analyze_audio}[e["media"]](p, out, cfg, tick)
        tick("Aggregating")
        signals = {}
        for row in [result, *result.get("frames", []), *result.get("segments", [])]:
            for obj in [row, *row.get("faces", [])]:
                if pred := obj.get("prediction"):
                    signals.setdefault(pred["model"], []).append(pred["elevated"])
        result["indicators"] = {
            k: dict(elevated=sum(v), examined=len(v), limitations=CATALOG[k]["limitations"])
            for k, v in signals.items()
        }
        result["artifacts"] = {file.name: digest(file) for file in out.iterdir()}
        result["rss_mb"] = psutil.Process().memory_info().rss // 2**20
        tick("Aggregating")
        patch(
            owner,
            "jobs",
            uid,
            status="Completed",
            result=result,
            elapsed=time.perf_counter() - start,
            finished=now(),
        )
        return
    except Cancelled:
        state, error = "Cancelled", None
    except Exception as exc:
        logging.error("Analysis %s failed (%s)", uid, type(exc).__name__)
        state, error = (
            "Failed",
            type(exc).__name__ + " • check media integrity, decoder and model compatibility",
        )
    shutil.rmtree(out, ignore_errors=True)
    patch(owner, "jobs", uid, status=state, error=error, finished=now())


if BROKER:
    worker = celery.task(name="trace.analyze")(execute)


def submit(owner, mode, cfg):
    from fastapi import HTTPException

    with lock:
        e = get(owner, "evidence", cfg.evidence_id)
        if mode not in (e["media"], "forensics", "metadata", "provenance"):
            raise HTTPException(422, "Wrong analysis mode")
        with engine.connect() as db:
            if sum(
                r.data["status"] in ACTIVE
                for r in db.execute(records.select().where(records.c.kind == "jobs"))
            ) >= (2 if DEMO else 12):
                raise HTTPException(429, "Queue full")
        job = create(
            owner,
            "jobs",
            dict(
                status="Queued",
                mode=mode,
                filename=e["filename"],
                media=e["media"],
                config=cfg.model_dump(),
            ),
            e["id"],
        )
        try:
            if BROKER:
                worker.delay(owner, job["id"])
            else:
                pool.submit(execute, owner, job["id"])
        except Exception:
            patch(owner, "jobs", job["id"], status="Failed", error="Worker unavailable")
            raise HTTPException(503, "Worker unavailable")
        return job
