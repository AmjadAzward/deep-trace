"""Explicit user-labeled, source-grouped experiments. Never import remote datasets."""

import io
import threading
import time
from typing import Literal

import numpy as np
from fastapi import APIRouter, HTTPException, Request
from PIL import Image, ImageEnhance
from pydantic import BaseModel, Field
from scipy.optimize import minimize_scalar
from scipy.special import expit, logit

from .detection import predict, preprocess, speech_input
from .images import load_image
from .jobs import original
from .media import DEMO
from .registry import details
from .sound import decode
from .store import get

router = APIRouter(prefix="/research")
guard = threading.Lock()


class Sample(BaseModel):
    id: str
    label: Literal[0, 1]
    group: str = Field(min_length=1, max_length=100)
    split: Literal["train", "validation", "test"] = "test"


class Experiment(BaseModel):
    samples: list[Sample] = Field(min_length=2, max_length=64)
    model: Literal["image", "face", "speech"] = "image"
    threshold: float = Field(0.5, gt=0, lt=1)
    transform: Literal["jpeg", "resize", "brightness", "contrast", "crop", "noise"] = "jpeg"
    calibration: Literal["none", "temperature", "platt", "isotonic"] = "none"
    consent: bool = False
    epochs: int = Field(50, ge=1, le=200)
    learning_rate: float = Field(0.01, gt=0, le=0.5)
    seed: int = 42


def evaluate(labels, scores, threshold):
    from sklearn import metrics as m

    y = np.array(labels)
    s = np.array(scores)
    if len(set(labels)) < 2:
        raise ValueError("Both classes required")
    pred = s >= threshold
    tn, fp, fn, tp = m.confusion_matrix(y, pred, labels=[0, 1]).ravel()
    fpr, tpr, cut = m.roc_curve(y, s)
    precision, recall, _ = m.precision_recall_curve(y, s)
    bins = []
    for i in range(10):
        mask = np.minimum((s * 10).astype(int), 9) == i
        if mask.any():
            bins.append(
                dict(
                    count=int(mask.sum()),
                    score=float(s[mask].mean()),
                    fraction=float(y[mask].mean()),
                )
            )
    idx = np.argmin(abs(fpr + tpr - 1))
    return dict(
        accuracy=float(m.accuracy_score(y, pred)),
        balanced_accuracy=float(m.balanced_accuracy_score(y, pred)),
        precision=float(m.precision_score(y, pred, zero_division=0)),
        recall=float(m.recall_score(y, pred)),
        f1=float(m.f1_score(y, pred)),
        roc_auc=float(m.roc_auc_score(y, s)),
        pr_auc=float(m.auc(recall, precision)),
        fpr=float(fp / (fp + tn)),
        fnr=float(fn / (fn + tp)),
        eer_approx=float((fpr[idx] + 1 - tpr[idx]) / 2),
        brier=float(m.brier_score_loss(y, s)),
        ece=sum(b["count"] * abs(b["score"] - b["fraction"]) for b in bins) / len(s),
        reliability=bins,
        confusion=[[int(tn), int(fp)], [int(fn), int(tp)]],
        roc=[
            dict(fpr=float(a), tpr=float(b), threshold=float(c) if np.isfinite(c) else None)
            for a, b, c in zip(fpr, tpr, cut)
        ],
        pr=[dict(precision=float(a), recall=float(b)) for a, b in zip(precision, recall)],
    )


def calibrate(method, s, y, test):
    from sklearn.isotonic import IsotonicRegression
    from sklearn.linear_model import LogisticRegression

    if len(set(y)) < 2:
        raise ValueError("Calibration requires both validation classes")
    z = logit(np.clip(s, 1e-6, 1 - 1e-6))
    x = logit(np.clip(test, 1e-6, 1 - 1e-6))
    if method == "isotonic":
        return IsotonicRegression(out_of_bounds="clip").fit(s, y).predict(test)
    if method == "platt":
        return LogisticRegression().fit(z[:, None], y).predict_proba(x[:, None])[:, 1]
    t = minimize_scalar(
        lambda t: np.mean(np.logaddexp(0, z / t) - y * z / t), bounds=(0.05, 20), method="bounded"
    )
    return expit(x / t.x)


def transformed(im, method, seed):
    if method == "jpeg":
        buf = io.BytesIO()
        im.save(buf, "JPEG", quality=60)
        return Image.open(buf).convert("RGB")
    if method == "resize":
        return im.resize((128, 128))
    if method == "brightness":
        return ImageEnhance.Brightness(im).enhance(1.12)
    if method == "contrast":
        return ImageEnhance.Contrast(im).enhance(0.85)
    if method == "crop":
        return im.crop((im.width // 10, im.height // 10, im.width * 9 // 10, im.height * 9 // 10))
    return Image.fromarray(
        np.clip(
            np.asarray(im) + np.random.default_rng(seed).normal(0, 4, (*im.size[::-1], 3)), 0, 255
        ).astype("uint8")
    )


def train(rows, cfg):
    import copy

    from sklearn.neural_network import MLPClassifier

    def split(name):
        subset = [r for r in rows if r["split"] == name]
        if len({r["label"] for r in subset}) < 2:
            raise ValueError("Both classes needed in every split")
        return np.array([r["features"] for r in subset]), np.array([r["label"] for r in subset])

    x, y = split("train")
    v, w = split("validation")
    test, truth = split("test")
    model = MLPClassifier(
        (16,),
        learning_rate_init=cfg.learning_rate,
        random_state=cfg.seed,
        batch_size=min(8, len(y)),
    )
    history = []
    best = None
    for i in range(cfg.epochs):
        model.partial_fit(x, y, classes=[0, 1])
        scores = model.predict_proba(v)[:, 1]
        loss = float(np.mean((scores - w) ** 2))
        history.append(
            dict(
                epoch=i + 1,
                train_loss=float(model.loss_),
                validation_brier=loss,
                train_accuracy=float(model.score(x, y)),
                validation_accuracy=float(model.score(v, w)),
            )
        )
        if best is None or loss < best[0]:
            best = (loss, i, copy.deepcopy(model))
        elif i - best[1] >= 8:
            break
    net = best[2]
    return dict(
        history=history,
        best_epoch=best[1] + 1,
        checkpoint=dict(
            weights=[a.tolist() for a in net.coefs_],
            biases=[a.tolist() for a in net.intercepts_],
            activation="relu",
            output="sigmoid",
        ),
        test=evaluate(truth, net.predict_proba(test)[:, 1], cfg.threshold),
    )


def run(owner, mode, cfg):
    if details(cfg.model)["status"] != "Verified":
        raise ValueError("Install detector first")
    if mode == "train" and not cfg.consent:
        raise ValueError("Training requires explicit consent")
    groups = {}
    seen = set()
    rows = []
    for sample in cfg.samples:
        e = get(owner, "evidence", sample.id)
        if e["sha256"] in seen or groups.setdefault(sample.group, sample.split) != sample.split:
            raise ValueError("Duplicate evidence or source-group leakage")
        seen.add(e["sha256"])
        p = original(e)
        if cfg.model == "speech":
            if e["media"] != "audio" or mode == "robustness":
                raise ValueError("Use labeled speech recordings for evaluation or training")
            data = decode(p, 16000)
            if len(data) < 16000 or np.std(data) < 30:
                raise ValueError("Insufficient audio")
            x = speech_input(data)
        else:
            if e["media"] != "image":
                raise ValueError("Use images or pre-cropped faces")
            im = load_image(p, 960)
            x = preprocess(im)
        prediction = predict(cfg.model, x)
        row = {**sample.model_dump(), **prediction}
        if mode == "train":
            row["features"] = [
                prediction["score"],
                *np.histogram(x, bins=32, range=(-3, 3))[0].astype(float) / x.size,
            ]
        if mode == "robustness":
            row["transformed"] = predict(
                cfg.model, preprocess(transformed(im, cfg.transform, cfg.seed))
            )["score"]
        rows.append(row)
    test = [r for r in rows if r["split"] == "test"]
    labels = [r["label"] for r in test]
    scores = [r["score"] for r in test]
    result = dict(
        rows=rows,
        config=cfg.model_dump(),
        raw=evaluate(labels, scores, cfg.threshold),
        errors=[r["id"] for r in test if (r["score"] >= cfg.threshold) != bool(r["label"])],
    )
    if mode == "robustness":
        result["transformed"] = evaluate(labels, [r["transformed"] for r in test], cfg.threshold)
    if mode == "train":
        result["training"] = train(rows, cfg)
    if cfg.calibration != "none":
        val = [r for r in rows if r["split"] == "validation"]
        calibrated = calibrate(
            cfg.calibration,
            np.array([r["score"] for r in val]),
            np.array([r["label"] for r in val]),
            scores,
        )
        result.update(
            calibrated=evaluate(labels, calibrated, cfg.threshold),
            calibrated_scores=calibrated.tolist(),
        )
    return result


@router.post("/{mode}")
def experiment(request: Request, mode: Literal["evaluate", "robustness", "train"], cfg: Experiment):
    if DEMO:
        raise HTTPException(403, "Research disabled in demo")
    if not guard.acquire(False):
        raise HTTPException(429, "Research already running")
    try:
        start = time.perf_counter()
        result = run(request.state.owner, mode, cfg)
        return dict(**result, seconds=time.perf_counter() - start)
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc
    finally:
        guard.release()
