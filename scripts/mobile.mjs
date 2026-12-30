import { chromium, webkit } from "playwright";
import assert from "node:assert/strict";
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({
      isMobile: true,
      hasTouch: true,
      colorScheme: "dark",
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(5000);
    const click = (name) =>
      page.getByRole("button", { name, exact: true }).click();
    const data = await (
      await page.request.get("http://localhost:5187/api/github")
    ).json();
    await page.route("**/api/github", (r) => r.fulfill({ json: data }));
    async function overflow(sel) {
      return page
        .locator(sel + " .content")
        .evaluate((el) => [
          el.scrollHeight - el.clientHeight,
          el.scrollWidth - el.clientWidth,
        ]);
    }
    for (const [width, height] of [
      [440, 796],
      [430, 920],
      [390, 844],
      [375, 812],
      [430, 932],
      [390, 780],
      [320, 640],
      [375, 667],
      [360, 740],
      [414, 760],
      [440, 780],
      [390, 900],
    ]) {
      await page.setViewportSize({ width, height });
      await page.goto("http://localhost:5187");
      await page.locator(".social").waitFor();
      await page.evaluate(() => document.fonts.ready);
      const about = await overflow("article.about");
      const pair = height >= 780;
      assert.equal(
        await page.locator("article.activity").count(),
        Number(pair),
      );
      if (!pair) await click("Activity");
      await page.locator("#activity[aria-busy=false]").waitFor();
      assert.equal(await page.locator(".overview").isVisible(), !pair);
      assert.equal(await page.locator(".profiles").isVisible(), !pair);
      assert(await page.locator(".languageKey").isVisible());
      if (pair) {
        const frame = await page.locator("article.activity").boundingBox();
        assert(frame.height <= 352);
      }
      const regular = await overflow("article.activity");
      await click("Maximize Activity");
      assert(await page.locator(".overview").isVisible());
      assert(await page.locator(".profiles").isVisible());
      const full = await overflow("article.activity");
      assert.deepEqual(
        [...about, ...regular, ...full],
        [0, 0, 0, 0, 0, 0],
        engine.name() + " " + width + "x" + height,
      );
      await click("Experiences");
      await page.locator(".career").waitFor();
      const scroll = await page.locator("article.experiences .content").evaluate((el) => {
        el.scrollTop = 100;
        return [el.scrollWidth - el.clientWidth, el.scrollTop > 0, getComputedStyle(el).overflowX];
      });
      assert.deepEqual(scroll, [0, true, "hidden"], engine.name() + " " + width);
    }
  } finally {
    await browser.close();
  }
}
