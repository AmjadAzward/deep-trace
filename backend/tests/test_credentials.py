import os
from pathlib import Path

import pytest

from backend.app.media import credentials


@pytest.mark.parametrize(
    "filename,state,signature",
    [
        ("C", "Valid", "Valid"),
        ("CA", "Valid", "Valid"),
        ("E-sig-CA", "Invalid", "Invalid"),
        ("no_manifest", "Missing manifest", None),
    ],
)
def test_sdk_fixture(filename, state, signature):
    if not os.getenv("C2PA_FIXTURES"):
        pytest.skip("Optional official C2PA fixtures absent")
    result = credentials(Path(os.environ["C2PA_FIXTURES"]) / (filename + ".jpg"))
    assert result["status"] == state
    assert result.get("signature") == signature
    if filename in ("C", "CA"):
        assert result["trust"] == "Untrusted"
    if filename == "CA":
        assert result["ingredients"] == 1
