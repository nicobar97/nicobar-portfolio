import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: "no-preference" });
  page.setDefaultTimeout(5000);
  await page.goto("http://localhost:5187");
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Settings");
  await click("Aurora");
  assert(
    await page
      .locator(".wallpaper")
      .evaluate((el) => el.getAnimations().length > 0),
  );
  await click("Close settings");
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("whoami");
  await page.keyboard.press("Enter");
  await page.locator(".entry").waitFor();
  await click("Minimize Terminal");
  await page.locator("article.terminal").waitFor({ state: "hidden" });
  await click("Show desktop");
  await page.waitForFunction(
    () => document.querySelectorAll("article:not([hidden])").length === 0,
  );
  await click("Restore windows");
  await page.locator("article.about.active").waitFor();
  assert.equal(await page.locator("article:not([hidden])").count(), 2);
  assert(await page.locator("article.terminal").isHidden());
  await page.locator("button.desktop").dblclick();
  await page.waitForTimeout(420);
  assert.equal(await page.locator("article:not([hidden])").count(), 2);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(500);
  assert.equal(
    await page.evaluate(
      () =>
        document.getAnimations().filter((a) => a.playState === "running")
          .length,
    ),
    0,
  );
  console.log("Motion and reduced motion passed");
} finally {
  await browser.close();
}
