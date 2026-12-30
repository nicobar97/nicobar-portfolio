import { chromium, webkit, devices } from "playwright";
import assert from "node:assert/strict";

const base = process.env.PORTFOLIO_URL || "http://localhost:5187";
const cases = {
  "/": "article.about.active",
  "/about": "article.about.active",
  "/files": ".finder .folders",
  "/files/developer": ".finder .folderArt, .finder .fileIcon",
  "/files/developer/inspector": ".devPanel",
  "/files/developer/toolbox": ".devPanel",
  "/projects": ".fileList",
  "/experiences": ".career",
  "/terminal": "#command",
  "/terminal/arcade": ".arcade",
  "/terminal/snake": '[aria-label="Snake board"]',
  "/terminal/dyno": '[aria-label="Jump"]',
  "/terminal/tictactoe": ".crosses",
  "/settings": ".settings:popover-open",
  "/contact": ".contacts",
};
for (const id of ["fuda", "atlas", "kotoba", "redline"])
  cases["/projects/" + id] = ".readme";
for (const [i, id] of ["satispay", "freelance", "bologna"].entries())
  cases["/experiences/" + id] =
    ".career details[open]:nth-of-type(" + (i + 1) + ")";
for (const mode of ["combined", "personal", "professional"])
  cases[mode === "combined" ? "/activity" : "/activity/" + mode] =
    '#activity[data-source="' + mode[0].toUpperCase() + mode.slice(1) + '"]';

for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({
      ...(engine === webkit ? devices["iPhone 13"] : {}),
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(4500);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("**/api/github", (r) =>
      r.fulfill({
        json: {
          days: Array.from({ length: 365 }, (_, i) => ({
            date: new Date(Date.now() - (364 - i) * 86400000)
              .toISOString()
              .slice(0, 10),
            Personal: 1,
            Professional: 2,
            Combined: 3,
          })),
          languages: ["Java"],
          personal: [0, 0, 0, 1],
          work: [10, 20, 30, 40],
        },
      }),
    );
    const verify = async (path) => {
      await page.waitForURL(base + path);
      await page.locator(cases[path]).first().waitFor();
      assert.equal(await page.title(), "Nicobar");
    };
    for (const path of Object.keys(cases)) {
      await page.goto(base + path);
      await verify(path);
    }
    const click = (name) =>
      page.getByRole("button", { name, exact: true }).click();
    await page.goto(base + "/");
    await page.locator(".projectShortcut").click();
    await verify("/projects");
    await click("Read about Redline");
    await verify("/projects/redline");
    await page.goBack();
    await verify("/projects");
    await page.goForward();
    await verify("/projects/redline");
    await page.reload();
    await verify("/projects/redline");
    await click("Terminal");
    await verify("/terminal");
    const input = page.locator("#command");
    await input.fill("echo preserved");
    await input.press("Enter");
    await input.fill("arcade");
    await input.press("Enter");
    await verify("/terminal/arcade");
    await click("Snake");
    await verify("/terminal/snake");
    await page.goBack();
    await verify("/terminal/arcade");
    await click("Exit game");
    await verify("/terminal");
    await click("Files");
    await verify("/projects/redline");
    await click("Terminal");
    await verify("/terminal");
    assert.match(await page.locator(".log").innerText(), /preserved/);
    await click("Activity");
    await click("Personal");
    await verify("/activity/personal");
    await click("Professional");
    await verify("/activity/professional");
    await page.goBack();
    await verify("/activity/personal");
    await click("Settings");
    await verify("/settings");
    await page.goBack();
    await verify("/activity/personal");
    await page.locator(".settings").waitFor({ state: "hidden" });
    await page.goto(base + "/#/Developer/Toolbox.app");
    await verify("/files/developer/toolbox");
    await page.goto(base + "/projects/unknown");
    await verify("/");
    assert.deepEqual(errors, []);
    console.log(
      engine.name(),
      Object.keys(cases).length,
      "routes and navigation passed",
    );
  } finally {
    await browser.close();
  }
}
