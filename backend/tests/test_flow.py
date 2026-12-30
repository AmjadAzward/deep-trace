import hashlib
import time

import numpy as np
import pytest
from PIL import Image

from backend.app.detection import predict, preprocess, speech_input
from backend.app.registry import details
from backend.app.store import folder


def post(client, url, **data):
    r = client.post("/api/v1/" + url, json=data)
    assert r.is_success, r.text
    return r.json()


@pytest.mark.parametrize(
    "media,name,mime",
    [
        ("image", "range.png", "image/png"),
        ("audio", "silence.wav", "audio/wav"),
        ("video", "pattern.mp4", "video/mp4"),
    ],
)
def test_flow(client, samples, media, name, mime):
    case = post(client, "investigations", name="Test " + media)["id"]
    raw = (samples / name).read_bytes()

    def upload():
        r = client.post(
            "/api/v1/evidence/upload",
            data={"investigation_id": case, "sha512": True},
            files={"file": (name, raw, mime)},
        )
        assert r.is_success, r.text
        return r.json()

    e = upload()
    uid = e["id"]
    assert e["sha256"] == hashlib.sha256(raw).hexdigest()
    assert upload()["duplicate"] == uid
    assert post(client, "evidence/" + uid + "/verify-integrity")["verified"]
    assert client.get("/api/v1/evidence/" + uid + "/original").content == raw
    j = post(client, "analyze/" + media, evidence_id=uid, interval=1, explain=True)
    url = "/api/v1/analyses/" + j["id"]
    for _ in range(600):
        job = client.get(url).json()
        if job["status"] in ("Completed", "Failed"):
            break
        time.sleep(0.1)
    assert job["status"] == "Completed", job
    result = job["result"]
    if media == "image":
        assert e["provenance"]["status"] == "Missing manifest"
        assert result["ela_mean"] > 0 and sum(result["histogram"][0]) == 880 * 560
        for f in ("fft", "noise", "RGB-R", "matches"):
            assert client.get(url + "/artifacts/" + f + ".png").content.startswith(b"\x89PNG")
        if details("image")["status"] == "Verified":
            assert np.array(result["explanation"]["score_changes"]).shape == (4, 4)
            print(result["prediction"])
    if media == "audio":
        assert result["segments"][0]["silent"] and "prediction" not in result["segments"][0]
        assert "spectrogram.png" in result["artifacts"]
    if media == "video":
        expected = sorted(
            [f["prediction"]["score"] for f in result["frames"] if "prediction" in f], reverse=True
        )
        assert [f["score"] for f in result["review_frames"]] == expected[:5]
        assert [f["time"] for f in result["frames"]] == pytest.approx([0, 1, 2], abs=0.09)
    report = post(client, "reports", investigation_id=case, visuals=True, metadata=True)
    for fmt, header in [
        ("pdf", b"%PDF"),
        ("json", b"["),
        ("html", b"<!doctype"),
        ("csv", b"Evidence"),
    ]:
        assert client.get(
            "/api/v1/reports/" + report["id"] + "/download?format=" + fmt
        ).content.startswith(header)
    assert client.delete("/api/v1/investigations/" + case).is_success
    assert not any(folder(i).exists() for i in [uid, j["id"], report["id"]])


@pytest.mark.parametrize("key", ["image", "speech", "face"])
def test_cpu(key):
    if details(key)["status"] != "Verified":
        pytest.skip("Checkpoint absent")
    x = (
        speech_input(np.random.default_rng(2).normal(size=64000))
        if key == "speech"
        else preprocess(Image.new("RGB", (224, 224)))
    )
    pred = predict(key, x)
    print(key, pred)
    assert 0 <= pred["score"] <= 1 and pred["provider"] == "CPUExecutionProvider"


def test_ownership(client, samples, monkeypatch):
    from backend.app import main

    monkeypatch.setattr(main, "KEYS", ["alice", "bob"])
    client.headers["x-api-key"] = "alice"
    case = post(client, "investigations", name="Private")["id"]
    for name, mime in [
        ("../file.png", "image/png"),
        ("bad.png", "image/jpeg"),
        ("bad.exe", "image/png"),
        ("bad.jpg", "image/jpeg"),
    ]:
        assert client.post(
            "/api/v1/evidence/upload",
            data={"investigation_id": case},
            files={"file": (name, (samples / "range.png").read_bytes(), mime)},
        ).status_code in (415, 422)
    client.headers["x-api-key"] = "bob"
    assert client.get("/api/v1/investigations/" + case).status_code == 404
    del client.headers["x-api-key"]
    assert client.get("/api/v1/investigations").status_code == 401


def test_speech_coverage():
    from backend.app.sound import speech_summary

    rows = [dict(start=0, end=1)]
    assert speech_summary(rows)["score"] is None
    rows.extend(
        [
            dict(start=1, end=3, prediction=dict(logit=1)),
            dict(start=3, end=4, prediction=dict(logit=-2)),
        ]
    )
    result = speech_summary(rows)
    assert result["score"] == pytest.approx(0.5)
    assert result["scored"] == 2 and result["total"] == 3 and result["scored_seconds"] == 3
