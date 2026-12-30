import os
import tempfile
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

tmp = tempfile.TemporaryDirectory()
os.environ["DEEPTRACE_HOME"] = tmp.name
os.environ.setdefault("MODEL_DIR", str(Path("artifacts/models").resolve()))
for var in ["DATABASE_URL", "REDIS_URL", "HOSTED", "DEMO", "DEEPTRACE_KEYS"]:
    os.environ.pop(var, None)


@pytest.fixture(scope="session")
def samples(tmp_path_factory):
    from scripts.samples import fixtures

    p = tmp_path_factory.mktemp("samples")
    fixtures(p)
    return p


@pytest.fixture(scope="session")
def client():
    from backend.app.main import app

    with TestClient(app) as c:
        yield c
