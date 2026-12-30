import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(5000);
  let release;
  const wait = new Promise((resolve) => (release = resolve));
  await page.route("**/api/github", async (route) => {
    await wait;
    await route.fulfill({
      json: {
        days: Array.from({ length: 368 }, (_, i) => ({
          date: new Date(Date.UTC(2025, 11, 28 + i)).toISOString().slice(0, 10),
          Personal: 2,
          Professional: 4,
          Combined: 6,
        })),
        personal: [0, 0, 0, 300],
        work: [44, 14, 17, 25],
        languages: ["Java", "TypeScript", "Jupyter Notebook", "JavaScript"],
      },
    });
  });
  await page.goto("http://localhost:5187");
  await page.locator(".loadingCalendar").waitFor();
  await page.evaluate(() => document.fonts.ready);
  const sizes = [
    [1440, 900],
    [1024, 768],
    [390, 844],
    [320, 640],
  ];
  async function measure() {
    const result = [];
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      result.push(
        await page.evaluate(() =>
          [
            "article.activity",
            "#activity .grid",
            "#activity .profiles",
          ].flatMap((selector) => {
            const { y, height } = document
              .querySelector(selector)
              .getBoundingClientRect();
            return [Math.round(y), Math.round(height)];
          }),
        ),
      );
    }
    return result;
  }
  const before = await measure();
  release();
  await page.locator("#activity[aria-busy=false] .grid").waitFor();
  const after = await measure();
  console.log({ before, after });
  assert.deepEqual(after, before);
} finally {
  await browser.close();
}
