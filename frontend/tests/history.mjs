import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const browser = await chromium.launch();
const p = await browser.newPage({
  baseURL: process.env.WEB_URL || "http://127.0.0.1:3000",
});
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("request", (r) => {
  if (r.method() !== "GET") errors.push(r.method() + " " + r.url());
});
try {
  await p.goto("/browser");
  await p.getByText("Try sample image").click();
  await p.getByLabel("Observation").fill("Edge review");
  await p.getByText("Add note").click();
  if (process.env.TEST_IMAGE_MODEL === "1") {
    await p.getByText("Run image detector").click();
    await p
      .getByText("Synthetic image score", { exact: true })
      .waitFor({ timeout: 200000 });
  }
  await p.getByText("Save locally").click();
  await p.getByText("1 saved").waitFor();
  await p.getByLabel("Include notes").check();
  await p.getByText("Save locally").click();
  await p.getByText("2 saved").waitFor();
  await p.reload();
  await p.getByLabel("Search local history").fill("Edge review");
  const row = p.locator("section details");
  assert.equal(await row.count(), 1);
  await row.locator("summary").click();
  if (process.env.TEST_IMAGE_MODEL === "1")
    await row.getByText(/Uncalibrated score/).waitFor();
  const [d] = await Promise.all([
    p.waitForEvent("download"),
    p.getByText("Download PDF").click(),
  ]);
  const pdf = await readFile(await d.path());
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  assert.ok(pdf.length > 2000);
  p.on("dialog", (d) => d.accept());
  await row.getByText("Delete snapshot").click();
  await p.getByText("1 saved").waitFor();
  await p.getByLabel("Search local history").fill("");
  await row.locator("summary").click();
  const [exported] = await Promise.all([
    p.waitForEvent("download"),
    row.getByText("Export JSON").click(),
  ]);
  const report = JSON.parse(await readFile(await exported.path(), "utf8"));
  assert.equal(report.notes, undefined);
  assert.equal(report.name, "range.png");
  if (process.env.TEST_IMAGE_MODEL === "1")
    assert.ok(report.prediction.score >= 0 && report.prediction.score <= 1);
  await row.getByText("Delete snapshot").click();
  await p.getByText("0 saved").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Saved, searched, reloaded, exported and deleted both snapshots",
    pdf.length,
    "PDF bytes",
    report.prediction?.inferenceMs,
  );
} finally {
  await browser.close();
}
