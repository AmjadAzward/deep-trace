import hashlib
import time
from pathlib import Path

import numpy as np
import webrtcvad
from scipy import signal
from scipy.fft import dct
from scipy.io import wavfile
from scipy.special import expit

from .detection import enabled, predict, speech_input
from .images import colors
from .media import SECONDS, binary, media_args, run


def decode(p: Path, sr: int):
    raw = run(
        [
            binary("ffmpeg"),
            *media_args(p),
            "-vn",
            "-ac",
            "1",
            "-ar",
            str(sr),
            "-t",
            str(SECONDS),
            "-f",
            "s16le",
            "pipe:1",
        ],
        60,
    )
    return np.frombuffer(raw, dtype="<i2")


def features(samples, sr, window, overlap):
    x = samples.astype(np.float32) / 32768
    if len(x) < window:
        x = np.pad(x, (0, window - len(x)))
    f, _, z = signal.stft(x, sr, nperseg=window, noverlap=int(window * overlap))
    power = np.abs(z) ** 2
    energy = power.mean(axis=1)
    weights = energy / (energy.sum() + 1e-12)
    centroid = f @ weights
    edges = 700 * (10 ** (np.linspace(0, 2595 * np.log10(1 + sr / 1400), 42) / 2595) - 1)
    bank = np.maximum(
        0,
        np.minimum(
            (f - edges[:-2, None]) / np.diff(edges)[:-1, None],
            (edges[2:, None] - f) / np.diff(edges)[1:, None],
        ),
    )
    mel = 10 * np.log10(bank.astype(np.float32) @ power + 1e-10)
    mfcc = dct(mel, axis=0, norm="ortho")[:13]
    rms = float(np.sqrt(np.mean(x * x)))
    corr = signal.correlate(x, x, mode="full", method="fft")[len(x) - 1 :]
    lag = int(np.argmax(corr[sr // 400 : sr // 70]) + sr // 400)
    stats = dict(
        rms=rms,
        zcr=float(np.mean(np.diff(np.signbit(x)))),
        centroid_hz=centroid,
        bandwidth_hz=np.sqrt(((f - centroid) ** 2) @ weights),
        rolloff_hz=float(f[min(len(f) - 1, np.searchsorted(weights.cumsum(), 0.85))])
        if rms
        else None,
        clipping=float(np.mean(abs(x) > 0.999)),
        silent=rms < 0.005,
        pitch_hz=sr / lag if corr[lag] > 0.35 * corr[0] and rms > 0.005 else None,
        peak=float(np.max(abs(x))),
        noise_floor=float(np.percentile(abs(x), 10)),
        mfcc=mfcc.mean(axis=1).tolist(),
    )
    return stats, [10 * np.log10(power + 1e-10), mel, mfcc, energy[:, None]]


def speech_summary(segments: list[dict]) -> dict:
    valid = [s for s in segments if "prediction" in s]
    summary = dict(
        scored=len(valid),
        total=len(segments),
        scored_seconds=sum(s["end"] - s["start"] for s in valid),
    )
    if not valid:
        return dict(**summary, status="Inconclusive", score=None)
    logits = [s["prediction"]["logit"] for s in valid]
    durations = [s["end"] - s["start"] for s in valid]
    return dict(
        **summary,
        status="Scored windows only",
        score=float(expit(np.average(logits, weights=durations))),
        method="Duration-weighted mean speech logit, then sigmoid. Uncalibrated.",
    )


def analyze_audio(p: Path, out: Path, cfg, tick):
    start = time.perf_counter()
    sr = cfg.sample_rate
    data = decode(p, sr)
    if not len(data):
        raise ValueError("Empty audio")
    wavfile.write(out / "track.wav", sr, data)
    step = int(sr * cfg.segment)
    chunks = [data[i : i + step] for i in range(0, len(data), step)]
    segments = []
    images = [[], [], [], []]
    seen = {}
    vad = webrtcvad.Vad(2)
    for i, s in enumerate(chunks):
        tick("Analyzing", i, len(chunks))
        stats, maps = features(s, sr, cfg.window, cfg.overlap)
        for j, m in enumerate(maps):
            width = max(1, int(1400 * len(s) / len(data))) if j < 3 else 1
            images[j].append(m[:, np.linspace(0, m.shape[1] - 1, width).astype(int)])
        key = hashlib.sha256(s).hexdigest()
        mono = signal.resample_poly(s.astype(np.float32) / 32768, 16000, sr)
        pcm = np.array(np.clip(mono * 32768, -32768, 32767), dtype="<i2")
        voiced = (
            sum(
                vad.is_speech(pcm[j : j + 320].tobytes(), 16000)
                for j in range(0, len(pcm) - 319, 320)
            )
            * 0.02
        )
        item = dict(
            start=i * step / sr,
            end=(i * step + len(s)) / sr,
            speech_seconds=voiced,
            repeat_of=seen.get(key),
            **stats,
        )
        seen[key] = item["start"]
        if i:
            item.update(
                rms_change=stats["rms"] - segments[-1]["rms"],
                centroid_change=stats["centroid_hz"] - segments[-1]["centroid_hz"],
            )
        if voiced < 0.6 or len(mono) < 16000 or stats["silent"] or stats["clipping"] > 0.1:
            item["status"] = "Inconclusive • insufficient usable speech"
        elif enabled("speech", cfg):
            item["prediction"] = predict("speech", speech_input(mono), cfg.threshold)
            item["window_seconds"] = min(len(mono) / 16000, 4.0)
        else:
            item["status"] = "Detector unavailable or deselected"
        segments.append(item)
    for name, parts in zip(["spectrogram", "mel", "mfcc", "spectrum"], images):
        arr = np.hstack(parts)
        if name == "spectrum":
            arr = 10 * np.log10(arr + 1e-10)
        colors(arr[::-1]).resize((1200, 300)).save(out / (name + ".png"))
    levels = [s["rms"] for s in segments]
    peaks = [
        int(np.max(abs(v.astype(int)))) / 32768 for v in np.array_split(data, min(len(data), 1200))
    ]
    return dict(
        segments=segments,
        speech_summary=speech_summary(segments),
        waveform=peaks,
        sample_rate=sr,
        dynamic_range_db=float(20 * np.log10((max(levels) + 1e-7) / (min(levels) + 1e-7))),
        audio_ms=(time.perf_counter() - start) * 1000,
    )
