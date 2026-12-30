import { preview } from "vite";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const server = await preview({
  configFile: false,
  preview: { host: "127.0.0.1", port: 4188 },
});
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(5000);
  const chunks = new Set();
  page.on("request", (r) => {
    const chunk = r
      .url()
      .match(/assets\/(Files|Experiences|Arcade)-.*\.js$/)?.[1];
    if (chunk) chunks.add(chunk);
  });
  await page.goto(server.resolvedUrls.local[0]);
  await page.locator("article.about").waitFor();
  assert.equal(chunks.size, 0);
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Terminal");
  const input = page.getByLabel("Terminal command");
  await input.fill("open Developer/Inspector.app");
  await input.press("Enter");
  await page.locator(".devPanel").waitFor();
  assert.deepEqual([...chunks], ["Files"]);
  await click("Close Files");
  await input.fill("snake");
  await input.press("Enter");
  await page.locator(".runner").waitFor();
  await click("Experiences");
  await page.locator(".career").waitFor();
  assert.deepEqual([...chunks], ["Files", "Arcade", "Experiences"]);
  console.log("Deferred downloads and first launch passed");
} finally {
  await browser.close();
  server.httpServer.close();
}
