import { chromium, webkit } from "playwright";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { resolve } from "node:path";

const [directory, mode] = process.argv.slice(2);
assert(
  directory && ["capture", "compare"].includes(mode),
  "Usage: node scripts/visual.mjs DIRECTORY capture|compare",
);
await mkdir(directory, { recursive: true });
const failures = [];
for (const engine of [chromium, webkit]) {
  const browser = await engine.launch();
  try {
    for (const [width, height, colorScheme] of [
      [1440, 900, "light"],
      [390, 844, "dark"],
      [844, 390, "dark"],
    ]) {
      const page = await browser.newPage({
        viewport: { width, height },
        colorScheme,
        reducedMotion: "reduce",
        timezoneId: "UTC",
        locale: "en-US",
      });
      page.setDefaultTimeout(6000);
      await page.clock.setFixedTime(new Date("2026-12-30T18:30:00Z"));
      await page.route("**/api/github", (r) =>
        r.fulfill({
          json: {
            days: Array.from({ length: 368 }, (_, i) => ({
              date: new Date(Date.UTC(2025, 11, 28 + i))
                .toISOString()
                .slice(0, 10),
              Personal: i % 4,
              Professional: i % 9,
              Combined: (i % 4) + (i % 9),
            })),
            personal: [0, 0, 0, 307],
            work: [44, 14, 17, 25],
            languages: ["Java", "TypeScript", "Swift", "JavaScript"],
          },
        }),
      );
      await page.goto(process.env.PORTFOLIO_URL || "http://localhost:5187");
      await page.locator("#activity[aria-busy=false]").waitFor();
      const click = (name) =>
        page.getByRole("button", { name, exact: true }).click();
      async function shot(name) {
        await page.mouse.move(0, 0);
        await page.waitForTimeout(120);
        await page.evaluate(async () => {
          await document.fonts.ready;
          await new Promise((r) =>
            requestAnimationFrame(() => requestAnimationFrame(r)),
          );
        });
        const path = resolve(
          directory,
          [engine.name(), width, name].join("-") + ".png",
        );
        const image = await page.screenshot({
          animations: "disabled",
          caret: "hide",
        });
        if (mode === "capture") await writeFile(path, image);
        else if (!image.equals(await readFile(path))) {
          failures.push(path);
          await writeFile(path + ".actual.png", image);
        }
      }
      await shot("desktop");
      await click("Maximize Activity");
      await shot("activity");
      if (width > height && width < 900) {
        await page.close();
        continue;
      }
      await click("Restore Activity");
      await click("Settings");
      await shot("settings");
      await click("Close settings");
      await click("Spotlight");
      await page.getByRole("combobox").fill("fuda");
      await shot("spotlight");
      await page.keyboard.press("Escape");
      await click("Files");
      await page.locator(".folders").waitFor();
      await shot("files");
      await click("Projects");
      await shot("projects");
      await click("Read about Redline");
      await page.locator(".readme img").evaluate((img) => img.decode());
      await shot("redline");
      await click("Experiences");
      await page.locator(".career").waitFor();
      await shot("experiences");
      await click("Contact");
      await shot("contact");
      await click("Terminal");
      const input = page.getByLabel("Terminal command");
      await input.fill("help");
      await input.press("Enter");
      await shot("terminal");
      await input.fill("snake");
      await input.press("Enter");
      await page.locator(".runner").waitFor();
      await shot("snake");
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
assert.deepEqual(failures, []);
console.log("Visual " + mode + " passed");
