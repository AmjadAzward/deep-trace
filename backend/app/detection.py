import time
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from scipy.special import softmax

from .registry import CATALOG, details, path, session


def preprocess(im: Image.Image) -> np.ndarray:
    a = np.asarray(
        im.convert("RGB").resize((224, 224), Image.Resampling.BILINEAR), dtype=np.float32
    )
    return (a.transpose(2, 0, 1)[None] / 127.5) - 1


def speech_input(x: np.ndarray):
    x = np.resize(x.astype(np.float32), 64000)
    return ((x - x.mean()) / np.sqrt(x.var() + 1e-7))[None].astype(np.float32)


def predict(key: str, x: np.ndarray, threshold: float = 0.5) -> dict:
    net, init = session(key, path(key).stat().st_mtime_ns)
    start = time.perf_counter()
    logits = net.run(None, {net.get_inputs()[0].name: x})[0][0]
    if logits.shape != (2,) or not np.isfinite(logits).all():
        raise ValueError("Unexpected logits")
    score = float(softmax(logits)[1])
    return dict(
        model=key,
        version=CATALOG[key]["version"],
        score=score,
        threshold=threshold,
        elevated=score >= threshold,
        logit=float(logits[1] - logits[0]),
        init_ms=init,
        inference_ms=round((time.perf_counter() - start) * 1000, 2),
        provider=net.get_providers()[0],
    )


def occlusion(key, x, base, out: Path, tick):
    grid = np.zeros((4, 4))
    for row, col in np.ndindex(grid.shape):
        tick("Explaining")
        masked = x.copy()
        masked[:, :, row * 56 : (row + 1) * 56, col * 56 : (col + 1) * 56] = 0
        grid[row, col] = base - predict(key, masked)["score"]
    peak = float(np.max(np.abs(grid))) or 1
    scaled = np.uint8(np.clip(grid / peak * 127 + 128, 0, 255))
    cv2.imwrite(
        str(out),
        cv2.applyColorMap(
            cv2.resize(scaled, (224, 224), interpolation=cv2.INTER_NEAREST), cv2.COLORMAP_COOL
        ),
    )
    return dict(
        file=out.name,
        score_changes=grid.tolist(),
        method="4 × 4 occlusion • magenta = score decreased, cyan = increased. Influence only, not edit location.",
    )


def enabled(key, config):
    return key in config.models and details(key)["status"] == "Verified"


def vision(im: Image.Image, out: Path, cfg, tick, prefix="") -> dict:
    result = {"faces": [], "face_status": "Face search disabled"}
    if enabled("image", cfg):
        x = preprocess(im)
        result["prediction"] = predict("image", x, cfg.threshold)
        if cfg.explain and not prefix:
            result["explanation"] = occlusion(
                "image", x, result["prediction"]["score"], out / "occlusion.png", tick
            )
    else:
        result["image_status"] = "Unavailable or deselected"
    if not cfg.faces:
        return result
    gray = cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2GRAY)
    cascade = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    eyes = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_eye.xml")
    for i, (x, y, w, h) in enumerate(cascade.detectMultiScale(gray, 1.15, 5, minSize=(40, 40))[:6]):
        tick("Analyzing")
        x, y, w, h = map(int, (x, y, w, h))
        crop = im.crop((x, y, x + w, y + h))
        roi = gray[y : y + h, x : x + w]
        marks = eyes.detectMultiScale(roi[: h * 2 // 3], 1.1, 5)
        angle = 0.0
        if len(marks) == 2:
            (a, b), (c, d) = sorted((float(u + s / 2), float(v + t / 2)) for u, v, s, t in marks)
            if c - a > w * 0.2:
                angle = float(np.degrees(np.arctan2(d - b, c - a)))
                if abs(angle) < 30:
                    crop = crop.rotate(angle, Image.Resampling.BILINEAR)
                else:
                    angle = 0.0
        name = f"{prefix}face-{i}.jpg"
        crop.save(out / name)
        face = dict(
            box=[x, y, w, h],
            file=name,
            rotation=angle,
            laplacian_variance=float(cv2.Laplacian(roi, cv2.CV_64F).var()),
        )
        if enabled("face", cfg) and w >= 64 and face["laplacian_variance"] >= 10:
            tensor = preprocess(crop)
            face["prediction"] = predict("face", tensor, cfg.threshold)
            if cfg.explain and not prefix:
                face["explanation"] = occlusion(
                    "face", tensor, face["prediction"]["score"], out / f"face-map-{i}.png", tick
                )
        else:
            face["status"] = "Insufficient quality or detector unavailable"
        result["faces"].append(face)
    result["face_status"] = (
        "Candidate regions" if result["faces"] else "Unavailable • no frontal face detected"
    )
    return result
