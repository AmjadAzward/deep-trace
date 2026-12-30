"""Pinned ONNX artifacts. No remote code or user-supplied model URLs."""

import hashlib
import os
import tempfile
import time
import urllib.request
from functools import lru_cache
from pathlib import Path

import onnxruntime as ort

ROOT = Path(os.getenv("DEEPTRACE_HOME", "artifacts")).resolve()
ROOT.mkdir(parents=True, exist_ok=True, mode=0o700)
MODELS = Path(os.getenv("MODEL_DIR", ROOT / "models")).resolve()
MODELS.mkdir(parents=True, exist_ok=True, mode=0o700)
CATALOG = {
    "image": dict(
        name="CapCheck • ViT",
        source="onnx-community/ai-image-detection-ONNX",
        version="e3cfe99f2841930a040a6281682c10c989965603",
        sha256="11a8189f453b9bd7f3bbb6527f8aa5a116e6b6559ca933951ed434abf6ac8d95",
        training="CIFAKE",
        labels=["REAL", "FAKE"],
        limitations="Older generators and small images. Weak transfer to current imagery.",
    ),
    "face": dict(
        name="Deep Fake Detector v2 • ViT",
        source="onnx-community/Deep-Fake-Detector-v2-Model-ONNX",
        version="4ea3d66dfb1bedca29727c6a0c6fa061d5f3f9c9",
        sha256="3519c22b9695f99ddc00821228eeac91239065a90bfbdb4917858b3ec1dcfc42",
        training="Curated face images, incomplete documentation",
        labels=["Realism", "Deepfake"],
        limitations="Face crops only. Pose, demographic bias and compression affect scores.",
    ),
    "speech": dict(
        name="GPTTrace • WavLM v3",
        source="nakas/gpttrace-wavlm-audio-v3",
        version="c4c32cbedfc8d7f037181f4ba3d387bc6be8d96f",
        sha256="81ecdf5bb8b9f7755718a26e16d2d1dbc0087339daaa14666ff3a1f03a513e73",
        training="ASVspoof 2019 LA, WaveFake, LJSpeech",
        labels=["human", "AI"],
        limitations="Speech only. Noise, language, music and multiple speakers may confound inference.",
    ),
}
for key, m in CATALOG.items():
    speech = key == "speech"
    m.update(
        id=key,
        license="CC BY-SA 4.0" if speech else "Apache-2.0",
        bytes=122445679 if speech else 87333629,
        threshold=0.5,
        calibration="Uncalibrated",
        input="4 s mono 16 kHz standardized" if speech else "224 × 224 RGB bilinear, mean/std 0.5",
        runtime="ONNX Runtime • CPU",
    )


def path(key: str) -> Path:
    return MODELS / (CATALOG[key]["id"] + ".onnx")


def digest(p: Path, algo="sha256") -> str:
    with p.open("rb") as f:
        return hashlib.file_digest(f, algo).hexdigest()


@lru_cache(8)
def verified(key, mtime):
    return digest(path(key)) == CATALOG[key]["sha256"]


def details(key: str) -> dict:
    p = path(key)
    status = "Not installed"
    if p.exists():
        status = "Verified" if verified(key, p.stat().st_mtime_ns) else "Failed"
        if p.with_suffix(".disabled").exists():
            status = "Disabled"
    return dict(**CATALOG[key], status=status)


def install(key: str):
    m = CATALOG[key]
    url = f"https://huggingface.co/{m['source']}/resolve/{m['version']}/onnx/model_quantized.onnx"
    with tempfile.TemporaryDirectory(dir=MODELS) as d:
        target = Path(d) / "weights"
        with urllib.request.urlopen(url, timeout=90) as r, target.open("wb") as f:
            while b := r.read(1 << 20):
                f.write(b)
                if f.tell() > m["bytes"]:
                    raise ValueError("Oversized checkpoint")
        if digest(target) != m["sha256"]:
            raise ValueError("Checkpoint digest mismatch")
        target.replace(path(key))
    return details(key)


@lru_cache(3)
def session(key, mtime):
    start = time.perf_counter()
    if details(key)["status"] != "Verified":
        raise ValueError("Detector unavailable")
    cfg = ort.SessionOptions()
    cfg.intra_op_num_threads = 2
    cfg.inter_op_num_threads = 1
    provider = os.getenv("ONNX_PROVIDER", "CPUExecutionProvider")
    if provider not in ort.get_available_providers():
        raise ValueError("Unsupported provider")
    model = ort.InferenceSession(str(path(key)), cfg, providers=[provider])
    return model, round((time.perf_counter() - start) * 1000, 2)


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser()
    parser.add_argument("keys", nargs="*")
    args = parser.parse_args()
    for k in args.keys or CATALOG:
        print(details(k), flush=True)
        if args.keys:
            install(k)
            net, ms = session(k, path(k).stat().st_mtime_ns)
            print(
                k, ms, [(x.name, x.shape) for x in net.get_inputs() + net.get_outputs()], flush=True
            )
