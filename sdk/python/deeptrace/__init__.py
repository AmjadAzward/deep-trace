"""Small synchronous client for a trusted DeepTrace service."""

import mimetypes
import time
from pathlib import Path

import httpx


class Record(dict):
    def __getattr__(self, key):
        try:
            return self[key]
        except KeyError:
            raise AttributeError(key) from None


class Resource:
    def __init__(self, client, route):
        self.c = client
        self.route = route

    def list(self, **params):
        return self.c.request("GET", self.route, params=params)

    def get(self, id):
        return self.c.request("GET", f"{self.route}/{id}")

    def delete(self, id):
        return self.c.request("DELETE", f"{self.route}/{id}")


class Investigations(Resource):
    def create(self, name: str, **options):
        return self.c.request("POST", self.route, json=dict(name=name, **options))


class Evidence(Resource):
    def upload(self, investigation_id: str, path: str | Path):
        p = Path(path)
        with p.open("rb") as f:
            return self.c.request(
                "POST",
                "evidence/upload",
                files={
                    "file": (
                        p.name,
                        f,
                        mimetypes.guess_type(p.name)[0] or "application/octet-stream",
                    )
                },
                data=dict(investigation_id=investigation_id),
            )

    def metadata(self, id):
        return self.c.request("GET", f"evidence/{id}/metadata")

    def verify(self, id):
        return self.c.request("POST", f"evidence/{id}/verify-integrity")


class Analysis(Resource):
    def submit(self, mode, evidence_id, **options):
        return self.c.request(
            "POST", "analyze/" + mode, json=dict(evidence_id=evidence_id, **options)
        )

    def image(self, evidence_id, **opts):
        return self.submit("image", evidence_id, **opts)

    def video(self, evidence_id, **opts):
        return self.submit("video", evidence_id, **opts)

    def audio(self, evidence_id, **opts):
        return self.submit("audio", evidence_id, **opts)


class Jobs(Resource):
    def wait(self, id, timeout: float = 900):
        end = time.monotonic() + timeout
        while time.monotonic() < end:
            job = self.get(id)
            if job.status in ("Completed", "Failed", "Interrupted", "Cancelled"):
                return job
            time.sleep(0.5)
        raise TimeoutError(id)


class Reports(Resource):
    def generate(self, investigation_id, **opts):
        return self.c.request(
            "POST", "reports", json=dict(investigation_id=investigation_id, **opts)
        )

    def download(self, id, fmt="pdf"):
        response = self.c.http.get(f"reports/{id}/download", params={"format": fmt})
        return response.raise_for_status().content


class DeepTraceClient:
    def __init__(self, base_url="http://127.0.0.1:8000", api_key=None):
        self.http = httpx.Client(
            base_url=base_url.rstrip("/") + "/api/v1/",
            headers={"X-API-Key": api_key} if api_key else {},
            timeout=120,
        )
        self.investigations = Investigations(self, "investigations")
        self.evidence = Evidence(self, "evidence")
        self.analyze = Analysis(self, "analyses")
        self.jobs = Jobs(self, "jobs")
        self.reports = Reports(self, "reports")
        self.models = Resource(self, "models")

    def request(self, *args, **kw):
        r = self.http.request(*args, **kw).raise_for_status().json()
        return Record(r) if isinstance(r, dict) else [Record(i) for i in r]

    def __enter__(self):
        return self

    def __exit__(self, *args):
        self.http.close()
