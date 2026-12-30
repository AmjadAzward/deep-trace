import base64
import csv
import json
import shutil
import time
from html import escape
from uuid import uuid4

from pydantic import BaseModel, Field
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Image, Paragraph, SimpleDocTemplate, Spacer

from .registry import digest
from .store import create, folder, get, listing, now

WARNING = "AI-assisted investigation. Findings are not definitive proof of authenticity or legally certified evidence. Scores are uncalibrated. Compression, quality, domain shift and bias can cause errors. Missing metadata or credentials are inconclusive. Maps of model influence do not locate edits."


class Options(BaseModel):
    investigation_id: str
    investigator: str = Field("", max_length=100)
    notes: bool = False
    metadata: bool = False
    visuals: bool = False
    faces: bool = False


def summary(result):
    return {
        k: v
        for k, v in result.items()
        if k
        not in (
            "histogram",
            "waveform",
            "candidate_pairs",
            "artifacts",
            "frames",
            "segments",
            "metadata",
            "views",
            "faces",
        )
    }


def generate(owner: str, opts: Options):
    start = time.perf_counter()
    uid = uuid4().hex
    out = folder(uid)
    case = get(owner, "investigations", opts.investigation_id)
    info = dict(
        report_id=uid,
        created=now(),
        investigator=opts.investigator,
        case=case["name"],
        investigation_id=case["id"],
        disclaimer=WARNING,
    )
    if opts.notes:
        info["notes"] = case["notes"]
    blocks = [("Investigation", info, [])]
    rows = []
    for e in listing(owner, "evidence", case["id"]):
        item = {
            k: e[k]
            for k in (
                "id",
                "filename",
                "size",
                "media",
                "sha256",
                "sha512",
                "created",
                "provenance",
            )
        }
        if opts.metadata:
            item["metadata"] = e["metadata"]
        blocks.append(("Evidence", item, []))
        rows.append([e["id"], e["filename"], e["media"], e["size"], e["sha256"]])
        for job in listing(owner, "jobs", e["id"]):
            if job["status"] != "Completed":
                continue
            result = job["result"]
            analysis = dict(
                id=job["id"],
                finished=job["finished"],
                method=job["mode"],
                config=job["config"],
                results=summary(result),
            )
            images = []
            for key in ("faces", "frames", "segments"):
                if key in result:
                    analysis[key] = [
                        {k: v for k, v in row.items() if k != "mfcc"} for row in result[key]
                    ]
            if opts.visuals:
                for name in [
                    "ela.png",
                    "noise.png",
                    "fft.png",
                    "occlusion.png",
                    "spectrogram.png",
                    *[f["file"] for f in result.get("frames", [])[:3]],
                ]:
                    if name in result["artifacts"]:
                        images.append(folder(job["id"]) / name)
            if opts.faces:
                images.extend(folder(job["id"]) / f["file"] for f in result.get("faces", []))
            blocks.append(("Analysis", analysis, images))
    out.mkdir(mode=0o700)
    try:
        styles = getSampleStyleSheet()
        story = [Paragraph("DeepTrace   /   Investigation report", styles["Title"])]
        html = [
            '<!doctype html><meta charset="utf-8"><style>body{font:16px system-ui;max-width:850px;margin:auto;color:#18263b}pre{white-space:pre-wrap;overflow-wrap:anywhere}img{max-width:48%}h2{color:#007287}</style><h1>DeepTrace / Investigation report</h1>'
        ]
        exported = []
        for heading, data, images in blocks:
            story.append(Paragraph(heading, styles["Heading2"]))
            html.append("<h2>" + heading + "</h2>")
            for field, value in data.items():
                line = escape(
                    field.replace("_", " ").title()
                    + " — "
                    + (value if isinstance(value, str) else json.dumps(value, ensure_ascii=False))
                )
                html.append("<pre>" + line + "</pre>")
                story.append(Paragraph(line, styles["BodyText"]))
            visuals = {}
            for path in images:
                pic = Image(str(path))
                pic._restrictSize(370, 220)
                story.extend(
                    [
                        Spacer(1, 10),
                        pic,
                        Paragraph(
                            path.name,
                            styles["Caption"] if "Caption" in styles else styles["BodyText"],
                        ),
                    ]
                )
                src = (
                    "data:image/"
                    + ("jpeg" if path.suffix == ".jpg" else "png")
                    + ";base64,"
                    + base64.b64encode(path.read_bytes()).decode()
                )
                html.append(
                    f'<figure><img src="{src}"><figcaption>{path.name}</figcaption></figure>'
                )
                visuals[path.name] = src
            exported.append(dict(section=heading, data=data, visuals=visuals))
        SimpleDocTemplate(
            str(out / "report.pdf"), pagesize=A4, title="DeepTrace investigation"
        ).build(story)
        (out / "report.html").write_text("".join(html))
        (out / "report.json").write_text(json.dumps(exported, indent=2))
        with (out / "report.csv").open("w", newline="") as f:
            writer = csv.writer(f)
            writer.writerow(["Evidence", "File", "Type", "Bytes", "SHA-256"])
            for row in rows:
                writer.writerow(
                    [
                        "'" + v
                        if isinstance(v, str) and v.lstrip().startswith(("=", "+", "-", "@"))
                        else v
                        for v in row
                    ]
                )
        return create(
            owner,
            "reports",
            dict(
                name=case["name"],
                options=opts.model_dump(),
                files={f.name: digest(f) for f in out.iterdir()},
                elapsed=time.perf_counter() - start,
            ),
            case["id"],
            uid,
        )
    except Exception:
        shutil.rmtree(out, ignore_errors=True)
        raise
