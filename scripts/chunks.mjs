import { preview } from "vite";
import { chromium, devices, webkit } from "playwright";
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
  assert(!chunks.has("Arcade") && !chunks.has("Experiences"));
  await page.waitForFunction(() => performance.getEntriesByType("resource")
    .some((entry) => entry.name.includes("/Files-")));
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await click("Terminal");
  const input = page.getByLabel("Terminal command");
  assert(await input.evaluate((el) => el === document.activeElement));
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
  const mobile = await webkit.launch();
  try {
    const phone = await mobile.newPage(devices["iPhone 13"]);
    phone.setDefaultTimeout(5000);
    const gate = Promise.withResolvers();
    await phone.route("**/Experiences-*.js", async (route) => {
      await gate.promise;
      await route.continue();
    });
    await phone.goto(server.resolvedUrls.local[0], { waitUntil: "domcontentloaded" });
    await phone.locator('nav [data-app-id="experiences"]').tap();
    const frame = phone.locator("article.experiences");
    const height = () => frame.evaluate((node) => node.offsetHeight);
    await frame.getByRole("status").waitFor();
    const loadingHeight = await height();
    gate.resolve();
    await frame.locator(".career").waitFor();
    assert.equal(await height(), loadingHeight);
    assert.ok(loadingHeight > 300);
    await phone.locator('nav [data-app-id="terminal"]').tap();
    const prompt = phone.getByLabel("Terminal command");
    await prompt.waitFor();
    assert(await prompt.evaluate((el) => el !== document.activeElement));
    await prompt.tap();
    assert(await prompt.evaluate((el) => el === document.activeElement));
  } finally {
    await mobile.close();
  }
  console.log("Deferred downloads and first launch passed");
} finally {
  await browser.close();
  server.httpServer.close();
}
