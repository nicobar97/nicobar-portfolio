import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(5000);
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.goto("http://localhost:5187");
  await page.locator("#activity[aria-busy=false]").waitFor({ timeout: 11000 });
  for (const [width, height] of [
    [844, 390],
    [667, 375],
    [568, 320],
  ]) {
    await page.setViewportSize({ width, height });
    for (const name of ["about", "activity"]) {
      const frame = page.locator("article." + name);
      if (!(await frame.isVisible()))
        await click(name === "activity" ? "Activity" : "About me");
      const box = await frame.boundingBox();
      const dock = await page.locator("nav").boundingBox();
      assert(
        box && box.y + box.height <= dock.y + 1 && box.y >= 35,
        JSON.stringify({ name, width, box, dock }),
      );
      assert(
        await frame
          .locator(".content")
          .evaluate(
            (el) =>
              el.clientHeight >= 135 && el.scrollWidth <= el.clientWidth + 1,
          ),
        name + width,
      );
    }
  }
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    const buttons = page.locator("article.active .controls button");
    for (const button of await buttons.all()) {
      const box = await button.boundingBox();
      assert(box.width >= 24 && box.height >= 24);
    }
  }
  await page.setViewportSize({ width: 1280, height: 840 });
  await page.getByRole("button", { name: "Files", exact: true }).focus();
  await page.keyboard.press("Enter");
  await page.locator("article.files:focus").waitFor();
  await page.keyboard.press("Tab");
  await page.locator("article.files .controls button:focus").waitFor();
  await page.keyboard.press("Enter");
  await page.locator("nav button[data-app-id=files]:focus").waitFor();
  await page.locator(".projectShortcut").focus();
  await page.keyboard.press("Enter");
  await page.locator("article.files:focus").waitFor();
  await page.locator("article.files.active .fileList").waitFor();
  assert.equal(await page.locator(".fileRow").count(), 4);
  await click("Close Files");
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  for (const [path, title] of [
    ["projects/fuda", "Fuda Cards"],
    ["projects/redline", "Redline"],
    ["projects/atlas", "Straw Hat Atlas"],
    ["projects/kotoba", "Kotoba"],
    ["experiences/bologna", "University of Bologna"],
    ["experiences/freelance", "Freelance"],
    ["experiences/satispay", "Satispay"],
  ]) {
    const url = "http://localhost:5187/#/" + path;
    await page.goto(url);
    const panel = page
      .locator("article.active")
      .locator(path.startsWith("projects") ? ".readme" : "details[open]");
    await panel.getByRole("heading", { name: title, exact: true }).waitFor();
    await panel.getByRole("button", { name: "Copy link" }).click();
    assert.equal(
      await page.evaluate(() => navigator.clipboard.readText()),
      url.replace("/#/", "/"),
    );
  }
  await page.reload();
  await page
    .locator("article.experiences.active details[open]")
    .getByText("Satispay")
    .waitFor();
} finally {
  await browser.close();
}
