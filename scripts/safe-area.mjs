import { webkit } from "playwright";
import assert from "node:assert/strict";

const browser = await webkit.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 440, height: 956 },
    hasTouch: true, isMobile: true, reducedMotion: "reduce",
  });
  page.setDefaultTimeout(5000);
  await page.goto("http://localhost:5187");
  await page.locator(".wallpaper").waitFor();
  await page.addStyleTag({ content: `
    :root { --safe-top: 62px; --safe-bottom: 34px }
    @media (orientation: landscape) {
      :root { --safe-top: 0px; --safe-left: 62px; --safe-right: 62px; --safe-bottom: 21px }
    }` });
  const click = (name) => page.getByRole("button", {name, exact:true}).tap();
  await click("Wallpaper time");
  const time = page.getByRole("slider", { name: "Wallpaper time" });
  const theme = page.locator('meta[name="theme-color"]');
  await time.press("Home");
  await page.locator('.wallpaper[data-phase="night"]').waitFor();
  const night = await theme.getAttribute("content");
  await time.fill("720");
  await page.locator('.wallpaper[data-phase="day"]').waitFor();
  assert.notEqual(await theme.getAttribute("content"), night);
  await click("Back to local time");
  await click("Settings");
  for (const wall of ["Twilight", "Aurora", "Midnight"]) {
    await click(wall);
    for (const accent of ["Ocean", "Rose", "Violet"]) {
      await click(accent);
      const colors = await page.evaluate(() => {
        const svg = document.querySelector(".wallpaper");
        return {
          sky: getComputedStyle(svg.querySelector("#sky stop")).stopColor,
          ground: getComputedStyle(svg.lastElementChild).fill,
          theme: document.querySelector('meta[name="theme-color"]').content,
          canvas: getComputedStyle(document.documentElement).backgroundColor,
          body: getComputedStyle(document.body).backgroundColor,
          header: getComputedStyle(document.querySelector("header")).backgroundColor,
        };
      });
      assert.equal(colors.theme, colors.sky);
      assert.equal(colors.header, colors.sky);
      assert.equal(colors.canvas, colors.ground);
      assert.equal(colors.body, colors.ground);
    }
  }
  await click("Close settings");
  assert((await page.locator(".brand").boundingBox()).y >= 62);
  const dock = await page.locator("nav").boundingBox();
  assert(dock.y + dock.height <= 956 - 34);
  await page.setViewportSize({width:956,height:440});
  assert((await page.locator(".brand").boundingBox()).x >= 62);
  await click("Settings");
  const panel = await page.locator(".settings").boundingBox();
  assert(panel.x + panel.width <= 956 - 62 && panel.y + panel.height <= 440 - 21, JSON.stringify(panel));
  console.log("WebKit wallpaper edges and simulated safe areas passed");
} finally {
  await browser.close();
}
