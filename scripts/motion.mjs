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
  for (const selector of ["#settings svg", "#control-center"]) {
    assert(
      await page
        .locator(selector)
        .evaluate((el) => el.getAnimations().length > 0),
    );
  }
  const clouds = page.locator(".wallpaper .clouds");
  assert(await clouds.evaluate((el) => el.getAnimations().length > 0));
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
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await page.reload();
    await page.waitForTimeout(850);
    const survivor = page.locator("article.activity");
    const start = await survivor.boundingBox();
    await click("Close About me");
    await page.locator("article.about").waitFor({ state: "detached" });
    const middle = await survivor.boundingBox();
    await page.waitForTimeout(400);
    const end = await survivor.boundingBox();
    const axis = width > 900 ? "x" : "y";
    assert(start[axis] >= middle[axis] && middle[axis] > end[axis]);
    assert.equal(start.width, end.width);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await clouds.evaluate((el) => el.getAnimations().length), 0);
  await click("Settings");
  assert.equal(
    await page
      .locator("#control-center")
      .evaluate((el) => el.getAnimations({ subtree: true }).length),
    0,
  );
  await click("Close settings");
  await page.waitForTimeout(850);
  assert.equal(
    await page.evaluate(
      () =>
        document.getAnimations().filter((a) => a.playState === "running")
          .length,
    ),
    0,
  );
  const scene = await browser.newPage({
    timezoneId: "UTC",
    reducedMotion: "no-preference",
  });
  const atHour = (hour) => new Date(Date.UTC(2026, 0, 1, hour));
  await scene.clock.setFixedTime(atHour(4));
  await scene.goto("http://localhost:5187");
  for (const [hour, phase, animation] of [
    [5, "sunrise", "morning-mist"],
    [8, "day", "crossing"],
    [17, "sunset", "golden-hour"],
    [20, "night", "meteor-pass"],
  ]) {
    await scene.clock.setFixedTime(atHour(hour));
    await scene.evaluate(() =>
      document.dispatchEvent(new Event("visibilitychange")),
    );
    const wallpaper = scene.locator(`.wallpaper[data-phase="${phase}"]`);
    await wallpaper.waitFor({ timeout: 3000 });
    const names = await wallpaper.evaluate((el) =>
      el.getAnimations({ subtree: true }).map((a) => a.animationName),
    );
    assert(names.includes(animation), phase);
    await scene.emulateMedia({ reducedMotion: "reduce" });
    assert.equal(
      await wallpaper.evaluate(
        (el) => el.getAnimations({ subtree: true }).length,
      ),
      0,
    );
    await scene.emulateMedia({ reducedMotion: "no-preference" });
  }
  console.log("Motion and reduced motion passed");
} finally {
  await browser.close();
}
