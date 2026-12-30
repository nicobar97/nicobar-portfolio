import { chromium } from "playwright";
import assert from "node:assert/strict";

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(5000);
  const start = Date.UTC(2026, 11, 31, 23, 30);
  await page.clock.install({ time: start });
  const day = 86400000;
  let end = start;
  const activity = new Map([
    [start, 14],
    [start + day, 3],
    [start + 365 * day, 24],
  ]);
  await page.route("**/api/github", (route) => {
    const days = Array.from({ length: 365 }, (_, i) => {
      const time = end - (364 - i) * day;
      const count = activity.get(time) ?? 0;
      return {
        date: new Date(time).toISOString().slice(0, 10),
        Personal: count,
        Professional: 0,
        Combined: count,
      };
    });
    const count = days.reduce((sum, item) => sum + item.Personal, 0);
    return route.fulfill({
      json: {
        days,
        personal: [0, 0, 0, count],
        work: [44, 14, 17, 25],
        languages: ["Swift"],
      },
    });
  });
  await page.goto("http://localhost:5187");
  await page.getByText("Personal", { exact: true }).click();
  await page.getByRole("img", { name: "14 Commits 100%" }).waitFor();
  end += day;
  await page.clock.fastForward(3600000);
  await page.getByRole("img", { name: "17 Commits 100%" }).waitFor();
  assert.match(await page.locator("#activity p").innerText(), /^17 /);
  const grid = page.locator(".grid");
  await grid.press("ArrowUp");
  assert.match(await grid.getAttribute("aria-valuetext"), /Dec 31, 2026, 14 contributions/);
  await grid.press("End");
  end += 364 * day;
  await page.clock.fastForward(364 * day);
  await page.getByRole("img", { name: "27 Commits 100%" }).waitFor();
  assert.match(await page.locator("#activity p").innerText(), /^27 /);
  assert.match(await page.locator(".grid").getAttribute("aria-valuetext"), /2027/);
  console.log("Rolling year updated without reloading");
} finally {
  await browser.close();
}
