import argparse
import json
import os
from pathlib import Path

from . import DeepTraceClient


def main():
    parser = argparse.ArgumentParser(prog="deeptrace")
    parser.add_argument("--url", default=os.getenv("DEEPTRACE_URL", "http://127.0.0.1:8000"))
    sub = parser.add_subparsers(dest="command", required=True)
    for cmd in ["metadata", "provenance", "analyze"]:
        p = sub.add_parser(cmd)
        if cmd == "analyze":
            p.add_argument("media", choices=["image", "video", "audio"])
        p.add_argument("path", type=Path)
        p.add_argument("--case")
    sub.add_parser("models").add_argument("action", choices=["list"])
    for cmd, action in (("jobs", "status"), ("report", "generate")):
        p = sub.add_parser(cmd)
        p.add_argument("action", choices=[action])
        p.add_argument("id")
        if cmd == "report":
            p.add_argument("--output", type=Path)
    args = parser.parse_args()
    with DeepTraceClient(args.url, os.getenv("DEEPTRACE_KEY")) as c:
        if args.command == "models":
            result = c.models.list()
        elif args.command == "jobs":
            result = c.jobs.get(args.id)
        elif args.command == "report":
            result = c.reports.generate(args.id)
            if args.output:
                with args.output.open("xb") as f:
                    f.write(c.reports.download(result.id))
        else:
            uid = args.case or c.investigations.create(name=args.path.name[:100]).id
            evidence = c.evidence.upload(uid, args.path)
            result = dict(investigation_id=uid, evidence_id=evidence.id)
            if args.command == "analyze":
                job = c.analyze.submit(args.media, evidence.id)
                result["job"] = c.jobs.wait(job.id)
            else:
                result[args.command] = evidence[args.command]
        print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
