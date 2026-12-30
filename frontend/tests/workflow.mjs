import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1510, height: 956 },
  baseURL: process.env.WEB_URL || "http://127.0.0.1:3000",
});
page.setDefaultTimeout(16000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("response", (r) => {
  if (r.status() >= 400) console.warn(r.status(), r.url());
});
let caseId;
try {
  await page.goto("/investigations");
  await page.getByPlaceholder("Investigation name").fill("Ridgeline study");
  await page.getByRole("button", { name: "Create case" }).click();
  await page.waitForURL("**/investigations/*");
  caseId = page.url().split("/").pop();
  await page.locator("input[type=file]").setInputFiles("public/range.png");
  await page.getByLabel("Occlusion maps").check();
  await page.getByText("Run analysis", { exact: true }).click();
  await page.waitForURL("**/results/*");
  await page.getByText("Export analysis").waitFor();
  await page.getByLabel("Analysis layer").selectOption("noise");
  await page.getByText("Opacity").locator("input").fill("0.35");
  await page.waitForTimeout(750);
  if (process.env.CAPTURE)
    await page.screenshot({ path: "public/preview.png" });
  await page.getByText("Generate report").click();
  await page.waitForURL("**/reports/*");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByText("PDF", { exact: true }).click(),
  ]);
  assert.match(download.suggestedFilename(), /\.pdf$/);
  assert.equal(await download.failure(), null);
  assert.deepEqual(errors, []);
  console.log(
    "Browser investigation, upload, analysis, overlay and PDF verified",
  );
} catch (e) {
  console.error(
    (await page.locator("body").innerText()).slice(0, 1500),
    errors,
  );
  throw e;
} finally {
  if (caseId) await page.request.delete("/api/v1/investigations/" + caseId);
  await browser.close();
}
