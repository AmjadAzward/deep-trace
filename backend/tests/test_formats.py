import pytest
from PIL import Image

from backend.app import media


@pytest.mark.parametrize("ext", ["jpg", "png", "webp", "bmp", "tiff"])
def test_images(ext, samples, tmp_path):
    p = tmp_path / ("source." + ext)
    with Image.open(samples / "range.png") as im:
        im.save(p)
    result = media.inspect(p, media.TYPES[ext])
    assert result["metadata"]["width"] == 880


@pytest.mark.parametrize(
    "ext", ["mp4", "mov", "avi", "mkv", "webm", "wav", "mp3", "flac", "m4a", "ogg"]
)
def test_av(ext, samples, tmp_path):
    kind = media.TYPES[ext].split("/")[0]
    source = samples / ("pattern.mp4" if kind == "video" else "silence.wav")
    p = tmp_path / ("sample." + ext)
    codec = ["-c:v", "libvpx"] if ext == "webm" else ["-c:v", "mpeg4"] if kind == "video" else []
    media.run([media.binary("ffmpeg"), "-v", "error", "-i", str(source), "-t", "1", *codec, str(p)])
    assert media.inspect(p, media.TYPES[ext])["media"] == kind


def test_limits(samples, monkeypatch):
    monkeypatch.setattr(media, "PIXELS", 100)
    with pytest.raises(ValueError):
        media.inspect(samples / "range.png", "image/png")
    monkeypatch.setattr(media, "SECONDS", 1)
    with pytest.raises(ValueError):
        media.inspect(samples / "silence.wav", "audio/wav")
