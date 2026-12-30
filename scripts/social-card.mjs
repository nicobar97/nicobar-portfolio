import { chromium } from "playwright";
import assert from "node:assert/strict";
// Render the card with the site's own wallpaper, fonts and Command icon.
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  await page.clock.setFixedTime(new Date(2026, 0, 1, 18, 30));
  await page.route("**/api/github", (r) => r.abort());
  await page.goto("http://localhost:5187");
  await page.locator(".brand").waitFor();
  assert.equal(
    await page.locator('meta[property="og:image"]').getAttribute("content"),
    "https://nicobar.dev/social.png",
  );
  await page.evaluate(async () => {
    const root = document.querySelector("#root");
    const icon = document.querySelector(".brand svg").cloneNode(true);
    const wall = document.querySelector(".wallpaper").cloneNode(true);
    const card = document.createElement("section");
    card.innerHTML =
      "<div>nicobar.dev</div><code>// hello,</code><h1>Nicolò Bartelucci</h1><p>Full-stack software engineer</p>";
    card.firstChild.prepend(icon);
    root.replaceChildren(wall, card);
  });
  await page.addStyleTag({
    content: `
 #root{justify-content:center;padding:66px}
 section{position:relative;width:792px;padding:42px 50px 52px;border-radius:38px;background:#17112c99;backdrop-filter:blur(20px);border:1px solid #ffffff55;box-shadow:0 20px 70px #17133144}
 section div{display:flex;align-items:center;gap:12px;font-size:26px;font-weight:800;margin-bottom:62px}
 section svg{width:32px;height:32px}
 code,h1{font:500 36px "IBM Plex Mono";letter-spacing:-.05em}
 code{color:#d9bdff}
 h1{font-size:72px;margin:6px 0 15px}
 p{font-size:32px;color:#f8edff}
 `,
  });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "public/social.png" });
} finally {
  await browser.close();
}
