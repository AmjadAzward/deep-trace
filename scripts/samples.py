"""Original deterministic test patterns, not detector benchmarks."""

from pathlib import Path

from PIL import Image, ImageDraw

from backend.app.media import binary, run


def fixtures(out: Path):
    out.mkdir(exist_ok=True, parents=True)
    im = Image.new("RGB", (880, 560), "#091729")
    g = ImageDraw.Draw(im)
    for y in range(560):
        g.line((0, y, 880, y), fill=(15 + y // 12, 30 + y // 7, 64 + y // 6))
    for r in range(152, 0, -1):
        g.ellipse((575 - r, 240 - r, 575 + r, 240 + r), fill=(255, 199 - r // 2, 100 + r // 3))
    for i, color in enumerate(["#476391", "#273f62", "#162942", "#091728"]):
        y = 250 + i * 69
        g.polygon(
            [
                (0, y),
                (118, y - 90 + i * 27),
                (260, y + 22),
                (410, y - 70 + i * 15),
                (621, y + 21),
                (800, y - 85),
                (880, y),
                (880, 560),
                (0, 560),
            ],
            fill=color,
        )
    im.save(out / "range.png")
    for name, args in [
        ("silence.wav", ["-i", "anullsrc=r=16000:cl=mono"]),
        ("pattern.mp4", ["-i", "testsrc2=size=320x240:rate=12", "-c:v", "mpeg4"]),
    ]:
        run(
            [
                binary("ffmpeg"),
                "-v",
                "error",
                "-y",
                "-f",
                "lavfi",
                *args,
                "-t",
                "3",
                str(out / name),
            ]
        )


if __name__ == "__main__":
    fixtures(Path("artifacts/samples"))
