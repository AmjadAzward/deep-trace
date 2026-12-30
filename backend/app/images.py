import io
import time
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageOps
from scipy.fft import dctn, fft2, fftshift

from .detection import vision


def load_image(p: Path, size: int) -> Image.Image:
    with Image.open(p) as src:
        im = ImageOps.exif_transpose(src).convert("RGB")
        im.thumbnail((size, size))
        return im


def colors(data):
    v = np.asarray(data, dtype=np.float32)
    gray = np.uint8(cv2.normalize(v, None, 0, 255, cv2.NORM_MINMAX))
    return Image.fromarray(cv2.applyColorMap(gray, cv2.COLORMAP_INFERNO)[:, :, ::-1])


def ela(im, quality):
    buf = io.BytesIO()
    im.save(buf, "JPEG", quality=quality)
    delta = np.abs(np.asarray(im, dtype=np.int16) - np.asarray(Image.open(buf), dtype=np.int16))
    return Image.fromarray(np.uint8(np.minimum(delta * 12, 255))), float(delta.mean())


def matches(im, similarity):
    rgb = np.asarray(im).copy()
    points, desc = cv2.ORB_create(nfeatures=700).detectAndCompute(
        cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY), None
    )
    pairs = []
    if desc is not None:
        for group in cv2.BFMatcher(cv2.NORM_HAMMING).knnMatch(desc, desc, k=4):
            for m in group:
                a, b = m.queryIdx, m.trainIdx
                if a >= b or 1 - m.distance / 256 < similarity:
                    continue
                p, q = points[a].pt, points[b].pt
                if np.linalg.norm(np.subtract(p, q)) < 32:
                    continue
                cv2.line(rgb, tuple(map(int, p)), tuple(map(int, q)), (6, 225, 255), 2)
                pairs.append([p, q, 1 - m.distance / 256])
                if len(pairs) >= 100:
                    return Image.fromarray(rgb), pairs
    return Image.fromarray(rgb), pairs


def analyze_image(p: Path, out: Path, cfg, tick):
    t = time.perf_counter()
    im = load_image(p, cfg.resolution)
    prep = (time.perf_counter() - t) * 1000
    tick("Analyzing")
    gray = np.asarray(im.convert("L"), dtype=np.float32)
    residual = gray - cv2.GaussianBlur(gray, (5, 5), 1)
    variance = cv2.blur(residual**2, (15, 15)) - cv2.blur(residual, (15, 15)) ** 2
    spectrum = np.log1p(np.abs(fftshift(fft2(gray))))
    dct = np.log1p(np.abs(dctn(gray, norm="ortho")))
    diff, error = ela(im, cfg.quality)
    overlay, pairs = matches(im, cfg.similarity)
    edges = np.abs(np.diff(gray, axis=1, prepend=gray[:, :1])) + np.abs(
        np.diff(gray, axis=0, prepend=gray[:1])
    )
    blocks = np.zeros_like(gray)
    blocks[8::8] = edges[8::8]
    blocks[:, 8::8] = edges[:, 8::8]
    pic = {
        "preview": im,
        "ela": diff,
        "noise": colors(np.abs(residual)),
        "variance": colors(variance),
        "fft": colors(spectrum),
        "dct": colors(dct),
        "block-boundaries": colors(blocks),
        "matches": overlay,
        "high-frequency": colors(cv2.Laplacian(gray, cv2.CV_32F) ** 2),
    }
    for space in ("RGB", "HSV", "YCbCr"):
        for band, channel in zip(im.convert(space).getbands(), im.convert(space).split()):
            pic[f"{space}-{band}"] = channel
    for name, img in pic.items():
        img.save(out / (name + ".png"))
    return dict(
        width=im.width,
        height=im.height,
        preprocess_ms=prep,
        histogram=np.asarray(im.histogram()).reshape(3, 256).tolist(),
        ela_mean=error,
        noise_rms=float(np.sqrt(np.mean(residual**2))),
        candidate_pairs=pairs,
        views=list(pic),
        **vision(im, out, cfg, tick),
    )
