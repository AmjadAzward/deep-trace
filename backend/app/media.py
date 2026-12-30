import json
import math
import os
import platform
import re
import shutil
import subprocess
import sys
from pathlib import Path

import c2pa
import filetype
import onnxruntime as ort
import psutil
from PIL import ExifTags, Image

DEMO = os.getenv("DEMO") == "1"
MAX_BYTES = min(int(os.getenv("MAX_MB", "80")), 12 if DEMO else 80) * 1024**2
PIXELS = int(os.getenv("MAX_PIXELS", "16000000"))
SECONDS = min(int(os.getenv("MAX_SECONDS", "300")), 30 if DEMO else 300)
Image.MAX_IMAGE_PIXELS = PIXELS
FORMATS = {
    "image": "jpg jpeg png webp bmp tif tiff",
    "video": "mp4 mov avi mkv webm",
    "audio": "wav mp3 flac m4a ogg",
}
TYPES = dict(
    jpg="image/jpeg",
    jpeg="image/jpeg",
    png="image/png",
    webp="image/webp",
    bmp="image/bmp",
    tif="image/tiff",
    tiff="image/tiff",
    mp4="video/mp4",
    mov="video/quicktime",
    avi="video/x-msvideo",
    mkv="video/x-matroska",
    webm="video/webm",
    wav="audio/wav",
    mp3="audio/mpeg",
    flac="audio/flac",
    m4a="audio/mp4",
    ogg="audio/ogg",
)


def binary(name: str) -> str:
    if sys.platform == "darwin":
        import ffmpeg

        return str(Path(ffmpeg.__file__).parent / "binaries" / name)
    return shutil.which(name) or name


def system() -> dict:
    devices = ["cpu"]
    try:
        import torch

        if torch.cuda.is_available():
            devices.append("cuda")
        if torch.backends.mps.is_available():
            devices.append("mps")
    except ImportError:
        devices = []
    return dict(
        os=platform.system(),
        arch=platform.machine(),
        available_mb=psutil.virtual_memory().available // 2**20,
        python=platform.python_version(),
        onnx=ort.get_available_providers(),
        torch=devices,
        cuda="cuda" in devices,
        gpu=bool(set(devices) - {"cpu"}),
        ffmpeg=bool(shutil.which(binary("ffmpeg"))),
        ffprobe=bool(shutil.which(binary("ffprobe"))),
        exiftool=bool(shutil.which("exiftool")),
        max_bytes=MAX_BYTES,
        max_seconds=SECONDS,
        max_pixels=PIXELS,
        formats=FORMATS,
    )


def media_args(p: Path):
    return [
        "-v",
        "error",
        "-protocol_whitelist",
        "file",
        "-format_whitelist",
        "mov,matroska,webm,avi,wav,mp3,flac,ogg",
        "-threads",
        "1",
        "-i",
        str(p),
    ]


def run(args, timeout=30) -> bytes:
    return subprocess.run(
        args,
        stdin=subprocess.DEVNULL,
        stdout=subprocess.PIPE,
        stderr=subprocess.DEVNULL,
        timeout=timeout,
        check=True,
    ).stdout


def clean(data):
    if isinstance(data, dict):
        return {
            str(k): clean(v)
            for k, v in list(data.items())[:200]
            if not re.search(
                "gps|location|latitude|longitude|position|serial|directory|filename|thumbnail|makerNote|comment|xml|description|lyrics|owner|author|artist|copyright|path",
                str(k),
                re.I,
            )
            and not isinstance(v, bytes)
        }
    if isinstance(data, (list, tuple)):
        return [clean(x) for x in data[:100]]
    if isinstance(data, float) and not math.isfinite(data):
        return None
    if isinstance(data, (float, int, bool)):
        return data
    return str(data)[:256]


def credentials(p: Path) -> dict:
    try:
        settings = c2pa.Settings.from_dict(
            {
                "verify": {
                    "remote_manifest_fetch": False,
                    "verify_after_reading": True,
                    "verify_trust": True,
                }
            }
        )
        with c2pa.Reader(p, context=c2pa.Context(settings)) as r:
            data = json.loads(r.json())
            manifest = data.get("manifests", {}).get(data.get("active_manifest"), {})
            statuses = data.get("validation_results", {}).get("activeManifest", {})
            codes = [
                s.get("code", "")
                for group in statuses.values()
                if isinstance(group, list)
                for s in group
            ]
            codes += [s["code"] for s in data.get("validation_status", [])]
            state = str(r.get_validation_state())
            return dict(
                status=state,
                signature="Invalid"
                if "claimSignature.mismatch" in codes
                else "Valid"
                if "claimSignature.validated" in codes
                else "Undetermined",
                trust="Untrusted"
                if "signingCredential.untrusted" in codes
                else "Trusted"
                if state == "Trusted"
                else "Undetermined",
                codes=codes,
                assertions=[a.get("label") for a in manifest.get("assertions", [])],
                ingredients=len(manifest.get("ingredients", [])),
                actions=[
                    act.get("action")
                    for a in manifest.get("assertions", [])
                    if str(a.get("label")).startswith("c2pa.actions")
                    for act in a.get("data", {}).get("actions", [])
                ],
            )
    except Exception as exc:
        label = type(exc).__name__
        return {
            "status": "Missing manifest"
            if "ManifestNotFound" in label
            else "Unsupported"
            if "Unsupported" in label
            else "Verification unavailable",
            "reason": label,
        }


def inspect(p: Path, mime: str) -> dict:
    ext = p.suffix.lower()[1:]
    expected = TYPES.get(ext)
    aliases = {
        "wav": ["audio/x-wav", "audio/wave"],
        "avi": ["video/avi"],
        "m4a": ["audio/x-m4a"],
        "ogg": ["application/ogg"],
        "flac": ["audio/x-flac"],
        "mp3": ["audio/mp3"],
    }
    if not expected or mime.split(";")[0] not in [
        expected,
        "application/octet-stream",
        "",
        *aliases.get(ext, []),
    ]:
        raise ValueError("Unsupported extension or MIME mismatch")
    kind = expected.split("/")[0]
    if kind == "image":
        allowed = ["JPEG", "PNG", "WEBP", "BMP", "TIFF"]
        with Image.open(p, formats=allowed) as im:
            if (
                im.get_format_mimetype() != expected
                or im.width * im.height > PIXELS
                or getattr(im, "n_frames", 1) != 1
            ):
                raise ValueError("Image format, resolution or frame limit")
            im.verify()
        with Image.open(p, formats=allowed) as im:
            im.load()
            tags = im.getexif()
            meta = dict(
                width=im.width,
                height=im.height,
                mode=im.mode,
                format=im.format,
                icc_profile=bool(im.info.get("icc_profile")),
                exif=clean({ExifTags.TAGS.get(k, k): v for k, v in tags.items()}),
                quantization=getattr(im, "quantization", None),
            )
    else:
        with p.open("rb") as f:
            header = f.read(8192)
        sig = filetype.guess(header)
        iso = ext in ("mp4", "mov", "m4a") and header[4:8] in (b"ftyp", b"moov", b"mdat", b"wide")
        if (
            not iso
            and (not sig or sig.extension != ext)
            and not (ext == "mp3" and header[:1] == b"\xff")
        ):
            raise ValueError("Signature mismatch")
        probe = json.loads(
            run(
                [binary("ffprobe"), *media_args(p), "-show_streams", "-show_format", "-of", "json"],
                12,
            )
        )
        streams = probe["streams"]
        videos = [
            s
            for s in streams
            if s["codec_type"] == "video" and not s.get("disposition", {}).get("attached_pic")
        ]
        audio = any(s["codec_type"] == "audio" for s in streams)
        duration = float(probe["format"].get("duration", 0))
        if (
            not 0 < duration <= SECONDS
            or bool(videos) != (kind == "video")
            or (kind == "audio" and not audio)
        ):
            raise ValueError("Duration or stream mismatch")
        for v in videos:
            if not 0 < v["width"] * v["height"] <= PIXELS or max(v["width"], v["height"]) > 8192:
                raise ValueError("Video resolution limit")
        meta = dict(
            duration=duration, audio=audio, container=clean(probe["format"]), streams=clean(streams)
        )
    if shutil.which("exiftool"):
        try:
            meta["exiftool"] = clean(
                json.loads(
                    run(
                        [
                            "exiftool",
                            "-j",
                            "-G",
                            "-fast2",
                            "-EXIF:all",
                            "-IPTC:all",
                            "-XMP:all",
                            str(p),
                        ],
                        8,
                    )
                )[0]
            )
        except (ValueError, subprocess.SubprocessError):
            meta["exiftool"] = "Unavailable"
    return dict(media=kind, mime=expected, metadata=meta, provenance=credentials(p))
