import json
import sys

from backend.app.media import binary, run, system
from backend.app.registry import CATALOG, details

if __name__ == "__main__":
    print(json.dumps(system(), indent=2))
    for k in ["ffmpeg", "ffprobe"]:
        print(run([binary(k), "-version"]).decode().splitlines()[0])
    for key in CATALOG:
        print(key, details(key)["status"])
    if sys.version_info[:2] != (3, 12):
        raise SystemExit("Use Python 3.12")
