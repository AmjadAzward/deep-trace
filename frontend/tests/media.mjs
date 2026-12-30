import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
const page = await browser.newPage({
  baseURL: process.env.WEB_URL || "http://127.0.0.1:3000",
});
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.setDefaultTimeout(20000);
try {
  for (const [name, selector] of [
    ["silence.wav", '[aria-label="Spectrum view"]'],
    ["pattern.mp4", '[title="Next frame"]'],
  ]) {
    await page.goto("/investigations");
    await page.getByPlaceholder("Investigation name").fill("Sample analysis");
    await page.getByText("Create case", { exact: true }).click();
    await page.waitForURL("**/investigations/*");
    const id = page.url().split("/").pop();
    try {
      await page
        .locator("input[type=file]")
        .setInputFiles("../artifacts/samples/" + name);
      await page.getByText("Run analysis", { exact: true }).click();
      await page.waitForURL("**/results/*");
      await page.locator(selector).waitFor();
      await page.locator(".scroll button").first().click();
      await page.waitForTimeout(800);
      console.log(name, errors);
    } finally {
      await page.request.delete("/api/v1/investigations/" + id);
    }
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
