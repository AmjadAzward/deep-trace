import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
const browser = await chromium.launch();
const p = await browser.newPage({
  baseURL: process.env.WEB_URL || "http://127.0.0.1:3000",
});
const errors = [];
p.setDefaultTimeout(14000);
p.on("pageerror", (e) => errors.push(e.message));
p.on("request", (r) => {
  if (r.method() !== "GET") errors.push(r.method() + " " + r.url());
});
async function report() {
  const [d] = await Promise.all([
    p.waitForEvent("download"),
    p.getByText("Export JSON").click(),
  ]);
  return JSON.parse(await readFile(await d.path(), "utf8"));
}
try {
  await p.goto("/browser");
  await p.getByText("Try sample image").click();
  await p.getByLabel("Analysis layer").selectOption("Edge strength");
  await p.getByText("Compare SHA-256", { exact: true }).click();
  const digest = createHash("sha256")
    .update(await readFile("public/range.png"))
    .digest("hex");
  await p.getByLabel("Expected SHA-256").fill("0".repeat(64));
  await p.getByText("Digest mismatch").waitFor();
  await p.getByLabel("Expected SHA-256").fill(digest);
  await p.getByText("Digest matches").waitFor();
  await p.getByLabel("Observation").fill("Review edge");
  await p.getByText("Add note").click();
  const first = await report();
  assert.equal(first.notes, undefined);
  assert.equal(first.view, "Edge strength");
  assert.equal(
    first.rgbHistogram[0].reduce((a, b) => a + b),
    880 * 560,
  );
  await p.getByLabel("Include notes").check();
  assert.equal((await report()).notes[0].text, "Review edge");
  await p
    .getByLabel("Select media")
    .setInputFiles("../artifacts/samples/silence.wav");
  await p.getByText("Zero crossings").waitFor();
  await p.locator("canvas").click();
  await p.getByLabel("Observation").fill("Midpoint");
  await p.getByText("Add note").click();
  await p.getByLabel("Include notes").check();
  const sound = await report();
  assert.equal(sound.firstChannel.rms, 0);
  assert.ok(Math.abs(sound.notes[0].seconds - 1.5) < 0.05);
  await p.locator("audio").evaluate((a) => (a.currentTime = 0));
  await p.getByText("1.50 s", { exact: true }).click();
  assert.ok(
    Math.abs((await p.locator("audio").evaluate((a) => a.currentTime)) - 1.5) <
      0.05,
  );
  assert.deepEqual(errors, []);
  console.log(
    "Browser-only layers, digest, note privacy, audio seeking and JSON verified",
  );
} finally {
  await browser.close();
}
