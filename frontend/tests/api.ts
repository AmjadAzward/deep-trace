import test from "node:test";
import assert from "node:assert/strict";
import { fileURL, artifacts, stamp } from "../lib/api.ts";
test("originals and derived layers use separate authenticated routes", () => {
  assert.equal(fileURL("a"), "/api/v1/evidence/a/original");
  assert.equal(artifacts("b"), "/api/v1/analyses/b/artifacts/");
});
test("ISO timestamps display a local year", () =>
  assert.match(stamp("2026-10-05T18:42:00Z"), /2026/));
