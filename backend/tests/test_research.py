import numpy as np
import pytest
from PIL import Image

from backend.app.detection import preprocess
from backend.app.images import ela
from backend.app.research import Experiment, calibrate, evaluate, train


def test_metrics():
    m = evaluate([0, 1, 0, 1], [0.0, 1.0, 0.7, 0.3], 0.5)
    assert m["accuracy"] == 0.5 and m["confusion"] == [[1, 1], [1, 1]]
    assert m["brier"] == pytest.approx(0.245)
    assert m["ece"] == pytest.approx(0.35)
    with pytest.raises(ValueError):
        evaluate([1], [0.99], 0.5)


@pytest.mark.parametrize("method", ["temperature", "platt", "isotonic"])
def test_calibrate(method):
    out = calibrate(
        method, np.array([0.1, 0.3, 0.6, 0.9]), np.array([0, 0, 1, 1]), np.array([0.24, 0.89])
    )
    assert 0 <= out[0] < out[1] <= 1


def test_research_head():
    cfg = Experiment(samples=[dict(id=str(i), label=i, group=str(i)) for i in (0, 1)], epochs=4)
    rows = [
        dict(label=i, features=[float(i)], split=s)
        for i in (0, 1)
        for s in ("train", "validation", "test")
    ]
    result = train(rows, cfg)
    assert len(result["history"]) == 4 and result["best_epoch"] in range(1, 5)
    assert len(result["checkpoint"]["weights"]) == 2


def test_preprocessing():
    im = Image.new("RGB", (80, 80))
    assert preprocess(im).shape == (1, 3, 224, 224) and preprocess(im).max() == -1
    diff, error = ela(im, 90)
    assert not diff.getbbox() and error == 0


def test_missing_and_bad_model(tmp_path, monkeypatch):
    from backend.app import registry

    monkeypatch.setattr(registry, "MODELS", tmp_path)
    assert registry.details("image")["status"] == "Not installed"
    registry.path("image").write_bytes(b"wrong")
    assert registry.details("image")["status"] == "Failed"
    with pytest.raises(KeyError):
        registry.details("unknown")
