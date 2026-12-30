import time
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

from .detection import vision
from .images import colors
from .sound import analyze_audio


def track(current, previous, index):
    pool = previous.copy()
    for face in current:
        x, y, w, h = face["box"]
        best = None
        distance = float("inf")
        for candidate in pool:
            a, b, c, d = candidate["box"]
            delta = np.hypot(x + w / 2 - a - c / 2, y + h / 2 - b - d / 2)
            if delta < min(w, c) * 0.65 and delta < distance:
                best, distance = candidate, delta
        if best:
            pool.remove(best)
            face.update(track=best["track"], movement_px=float(distance))
        else:
            face.update(track=index)
            index += 1
    return index


def analyze_video(p: Path, out: Path, cfg, tick, meta):
    start = time.perf_counter()
    cap = cv2.VideoCapture(str(p), cv2.CAP_FFMPEG)
    frames = []
    prev = None
    scene = 0
    track_id = 1
    try:
        fps = cap.get(cv2.CAP_PROP_FPS)
        if not 0 < fps <= 240:
            raise ValueError("Unsupported frame rate")
        target = 0.0
        index = -1
        while len(frames) < cfg.max_frames and cap.grab():
            index += 1
            if index % 50 == 0:
                tick("Analyzing", len(frames), cfg.max_frames)
            t = cap.get(cv2.CAP_PROP_POS_MSEC) / 1000
            if not np.isfinite(t) or t <= 0:
                t = index / fps
            if t + 1e-6 < target:
                continue
            ok, bgr = cap.retrieve()
            if not ok:
                break
            target += cfg.interval
            im = Image.fromarray(bgr[:, :, ::-1])
            im.thumbnail((cfg.resolution, cfg.resolution))
            name = f"frame-{index}"
            im.save(out / (name + ".jpg"), quality=92)
            gray = cv2.resize(cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY), (320, 180))
            row = dict(
                time=t,
                index=index,
                file=name + ".jpg",
                width=im.width,
                height=im.height,
                **vision(im, out, cfg, tick, name + "-"),
            )
            if prev is not None and cfg.temporal:
                change = float(cv2.absdiff(gray, prev).mean() / 255)
                if change > 0.32:
                    scene += 1
                flow = cv2.calcOpticalFlowFarneback(prev, gray, None, 0.5, 3, 15, 3, 5, 1.2, 0)
                motion = np.linalg.norm(flow, axis=2)
                colors(motion).save(out / (name + "-flow.png"))
                row.update(
                    flow=name + "-flow.png",
                    motion=float(motion.mean()),
                    motion_std=float(motion.std()),
                    difference=change,
                    near_duplicate=change < 0.002,
                )
                if "prediction" in row and "prediction" in frames[-1]:
                    row["score_delta"] = (
                        row["prediction"]["score"] - frames[-1]["prediction"]["score"]
                    )
            row["scene"] = scene
            track_id = track(
                row["faces"],
                frames[-1]["faces"] if frames and frames[-1]["scene"] == scene else [],
                track_id,
            )
            frames.append(row)
            prev = gray
    finally:
        cap.release()
    if not frames:
        raise ValueError("No decodable frames")
    result = dict(
        frames=frames,
        fps=fps,
        sampled=len(frames),
        samples_per_second=len(frames) / (time.perf_counter() - start),
        coverage="Frame-based only. All other frames unexamined.",
        scenes=[],
        review_frames=sorted(
            [
                dict(position=i, time=f["time"], score=f["prediction"]["score"])
                for i, f in enumerate(frames)
                if "prediction" in f
            ],
            key=lambda r: r["score"],
            reverse=True,
        )[:5],
    )
    for i in range(scene + 1):
        group = [f for f in frames if f["scene"] == i]
        scores = [f["prediction"]["score"] for f in group if "prediction" in f]
        result["scenes"].append(
            dict(
                start=group[0]["time"], count=len(group), max_image_score=max(scores, default=None)
            )
        )
    if meta["audio"] and cfg.audio:
        result.update(analyze_audio(p, out, cfg, tick))
    return result
