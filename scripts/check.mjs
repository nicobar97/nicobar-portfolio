import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(4500);
  page.on("pageerror", console.error);
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await page.route("**/api/github", (route) =>
    route.fulfill({
      json: {
        days: Array.from({ length: 365 }, (_, i) => {
          const count = ((i * 17) % 23) % 7;
          return {
            date: new Date(Date.now() - (364 - i) * 86400000).toISOString().slice(0, 10),
            Personal: count,
            Professional: count,
            Combined: count * 2,
          };
        }),
        languages: ["Swift", "Swift", "Java"],
        work: [44, 14, 17, 25],
        personal: [0, 0, 0, 307],
      },
    }),
  );
  await page.goto("http://localhost:5187");
  await page.locator(".meter [aria-label=Swift]").waitFor();
  assert.equal(await page.locator(".meter [aria-label=Python]").count(), 0);
  await click("Wallpaper time");
  const slider = page.getByRole("slider", { name: "Wallpaper time" });
  await slider.press("Home");
  await page.waitForSelector(
    '.wallpaper[data-phase="night"][data-preview="true"]',
  );
  assert(await page.locator("article.about").isHidden());
  await slider.fill("720");
  await page.waitForSelector('.wallpaper[data-phase="day"]');
  await click("Back to local time");
  await page.waitForSelector('.wallpaper[data-preview="false"]');
  assert(await page.locator("article.about").isVisible());
  await click("Settings");
  const transparency = page.getByRole("slider", { name: "Window transparency" });
  const displayed = () => transparency.getAttribute("aria-valuetext");
  assert.equal(await displayed(), "50%");
  await transparency.press("Home");
  for (let i = 0; i <= 10; i++) {
    if (i) await transparency.press("ArrowRight");
    const label = Math.max(1, i * 10) + "%";
    assert.equal(await displayed(), label);
    assert.equal(await page.locator(".transparency span").innerText(), label);
    assert.equal(await page.evaluate(() =>
      document.documentElement.style.getPropertyValue("--transparency"),
    ), (30 + i * 6) + "%");
  }
  await click("Reset defaults");
  await transparency.press("ArrowRight");
  assert.equal(await displayed(), "60%");
  const appearance = () =>
    page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
  await page.emulateMedia({ colorScheme: "dark" });
  await click("Light");
  assert.equal(await appearance(), "light");
  await page.emulateMedia({ colorScheme: "light" });
  await click("Dark");
  assert.equal(await appearance(), "dark");
  const glass = () =>
    page
      .locator("article.about")
      .evaluate((el) => getComputedStyle(el).getPropertyValue("--glass"));
  const dark = await glass();
  await page.setViewportSize({ width: 320, height: 640 });
  await click("Dim");
  assert(await page.locator(".wallpaper .fuji").isVisible());
  assert(await page.locator(".wallpaper .pagoda").isVisible());
  assert.equal(await page.locator(".pagoda use").count(), 5);
  await click("Midnight");
  assert.equal(
    await page.locator("html").getAttribute("data-wall"),
    "Midnight",
  );
  assert.notEqual(await glass(), dark);
  assert(
    await page
      .locator(".settings")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  );
  await page.setViewportSize({ width: 1280, height: 720 });
  for (const option of ["Aurora", "Rose", "Amber"]) await click(option);
  await page.reload();
  await page.waitForSelector(
    "html[data-appearance=Dim][data-wall=Aurora][data-accent=Rose][data-term=Amber]",
  );
  await page.locator(".settings").waitFor();
  assert.equal(await displayed(), "60%");
  await transparency.press("ArrowLeft");
  const profile = page.locator("article.about .content");
  const original = await profile.innerText();
  await click("Italiano");
  await page.waitForSelector('html[lang="it"] article[aria-label="Chi sono"]');
  assert.equal(
    await profile.innerText(),
    original.replace("Projects", "Progetti"),
  );
  await page.keyboard.press("Escape");
  await click("Lavoro");
  await click("Lingua · Italiano");
  await page.waitForSelector("#language-list button:focus");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await page.waitForSelector(
    'html[lang="ja"] .segments button[aria-pressed="true"]',
  );
  assert.equal(
    await page.locator('.segments button[aria-pressed="true"]').innerText(),
    "仕事",
  );
  assert.match(await page.locator(".overview").innerText(), /活動の概要/);
  assert.match(
    await page.locator(".grid").getAttribute("aria-valuetext"),
    /件のコントリビューション/,
  );
  await page.keyboard.press("Control+k");
  await page.getByRole("combobox").fill("ターミナル");
  await page.keyboard.press("Enter");
  await page.getByLabel("Terminal command").waitFor();
  await page.reload();
  await page.waitForSelector(
    'html[lang="ja"] nav[aria-label="アプリケーション"]',
  );
  await click("設定");
  await click("デフォルトに戻す");
  await click("Close settings");
  await page.waitForSelector(
    "html[data-appearance=System][data-wall=Twilight][data-accent=Violet][data-term=Dusk]",
  );
  await page.locator("article.terminal.active").waitFor();
  await click("Close Terminal");
  await page.locator("article.terminal").waitFor({ state: "detached" });
  const languages = ["TypeScript", "Java", "Python", "Swift"];
  assert.deepEqual(
    await page.locator(".technology small").allTextContents(),
    languages,
  );
  assert.equal(await page.locator(".intro details").count(), 0);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await click("Experiences");
  await page.locator(".career").waitFor();
  assert.equal(await page.locator(".career details").count(), 3);
  await page.locator(".career summary").nth(1).click();
  assert.match(await page.locator(".career").innerText(), /500 monthly/);
  await click("Close Experiences");
  const pitch = await page.locator(".intro p").innerText();
  assert(pitch.includes("full-stack products"));
  for (const width of [1440, 430, 390, 320]) {
    assert.equal(await page.locator(".brand").innerText(), "nicobar.dev");
    await page.setViewportSize({ width, height: width === 320 ? 812 : 900 });
    assert(
      await page
        .locator("header")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    );
    await page.emulateMedia({
      colorScheme: width === 390 ? "light" : "dark",
      reducedMotion: "reduce",
    });
    await page.locator(".grid").waitFor({ timeout: 10000 });
    const a = await page.locator("article.about").boundingBox(),
      b = await page.locator("article.activity").boundingBox();
    assert(a && b);
    if (width <= 430) {
      assert.equal(await page.locator(".overview").isVisible(), false);
      assert(await page.locator(".languageKey").isVisible());
    }
    assert(a.x + a.width <= b.x || a.y + a.height <= b.y);
    assert(
      await page
        .locator(".grid")
        .evaluate(
          (el) =>
            el.getBoundingClientRect().bottom <=
            el.closest("article").getBoundingClientRect().bottom + 1,
        ),
    );
    assert(
      await page
        .locator(".nameLine")
        .evaluate(
          (el) =>
            el.scrollWidth <= el.parentElement.parentElement.clientWidth + 1 &&
            getComputedStyle(el).animationName === "none",
        ),
    );
    assert(
      await page.locator("#activity .row").evaluate((row) => {
        const [title, control] = row.children;
        return (
          Math.abs(
            title.getBoundingClientRect().y +
              title.clientHeight / 2 -
              control.getBoundingClientRect().y -
              control.clientHeight / 2,
          ) < 2 &&
          [...control.children].every((b) => b.scrollWidth <= b.clientWidth + 1)
        );
      }),
    );
    assert(
      await page
        .locator(".hello")
        .evaluate(
          (el) =>
            parseFloat(getComputedStyle(el).fontSize) <
            parseFloat(getComputedStyle(el.nextElementSibling).fontSize),
        ),
    );
    const tech = page.locator(".technology span").first();
    await tech.hover();
    assert(
      await tech
        .locator("small")
        .evaluate(
          (el) => el.clientWidth >= el.scrollWidth && el.clientHeight < 30,
        ),
    );
    await page.screenshot({ path: "/tmp/site" + width + ".png" });
    assert.equal(await page.locator("nav button").count(), 6);
    await click("Contact");
    await click("Contact");
    const contact = page.locator('article[data-app="contact"]');
    assert.equal(await contact.getAttribute("hidden"), "");
    await click("Contact");
    assert(await contact.isVisible());
    await click("Minimize Contact");
    await click("About me");
    assert(await page.locator("article.about").isHidden());
    await click("About me");
    assert(
      await page
        .locator("nav")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    );
  }
  await click("Maximize Activity");
  assert(
    await page
      .locator("article.activity")
      .evaluate((el) => el.clientHeight === el.parentElement.clientHeight),
  );
  await click("Restore Activity");
  await click("About me");
  await click("Files");
  assert.equal(await page.locator(".folders img").count(), 0);
  await click("Projects");
  assert.equal(await page.locator(".fileRow").count(), 4);
  for (const name of ["Fuda Cards", "Redline", "Kotoba", "Straw Hat Atlas"]) {
    const file = page.getByRole("link", { name: name + ".url" });
    assert.match(await file.getAttribute("href"), /^https:\/\//);
    assert.equal(await file.getAttribute("target"), "_blank");
    await click("Read about " + name);
    await page.locator(".readme img").evaluate((img) => img.decode());
    assert.match(
      await page.locator(".readme").innerText(),
      /Architecture[\s\S]*Tradeoff/,
    );
    await click("Projects");
  }
  await click("Home");
  await page.locator(".folders").waitFor();
  assert.equal(await page.locator(".folders").getByText("Personal").count(), 0);
  await click("Developer");
  await click("Inspector.app");
  await click("calendar.ts");
  await page.getByText(/Two GitHub calendars/).waitFor();
  await click("Developer");
  await click("Toolbox.app");
  const field = page.getByLabel("Tool input");
  const output = page.locator(".devPanel output");
  await click("Run");
  assert.equal(JSON.parse(await output.innerText()).hello, "world");
  await field.fill("日本語");
  await click("Run");
  await page.getByText(/Invalid JSON/).waitFor();
  await click("Encode Base64");
  await click("Run");
  await field.fill(await output.innerText());
  await click("Decode Base64");
  await click("Run");
  assert.equal(await output.innerText(), "日本語");
  await click("UUID");
  await click("Run");
  assert.match(await output.innerText(), /^[a-f0-9-]{36}$/);
  await click("SHA-256");
  await field.fill("abc");
  await click("Run");
  await page.getByText(/^ba7816bf/).waitFor();
  await click("Home");
  await click(".secrets");
  await page.getByLabel("Puzzle answer").fill("espresso");
  await click("Unlock");
  await page.getByText(/Access granted/).waitFor();
  await click("Close Files");
  await page.keyboard.press("Meta+k");
  const box = page.getByRole("combobox");
  await box.fill("redline");
  assert.match(await page.getByRole("option").innerText(), /Project/);
  await box.press("Escape");
  await click("Spotlight");
  await box.fill("pwd");
  await box.press("Enter");
  await page.getByText("/home/nicobar", { exact: false }).first().waitFor();
  await page.keyboard.press("Control+k");
  await box.fill("Contact");
  await box.press("Enter");
  await page.locator("article.contact.active").waitFor();
  await click("Terminal");
  const input = page.getByLabel("Terminal command");
  await page.keyboard.type("help");
  assert.equal(await input.inputValue(), "help");
  await input.clear();
  for (const colorScheme of ["dark", "light"]) {
    await page.emulateMedia({ colorScheme });
    const headerStyles = await page
      .locator("article.about,article.terminal")
      .evaluateAll((nodes) =>
        nodes.map((node) => {
          const title = getComputedStyle(node.querySelector(".title"));
          const button = getComputedStyle(
            node.querySelector(".controls button"),
          );
          return [
            getComputedStyle(node).backgroundColor,
            title.color,
            title.font,
            title.height,
            button.backgroundColor,
            button.width,
            button.height,
          ];
        }),
      );
    assert.equal(headerStyles.length, 2);
    assert.deepEqual(headerStyles[0], headerStyles[1]);
  }
  async function run(cmd, expected) {
    await input.fill(cmd);
    await input.press("Enter");
    assert(
      (await page.locator(".entry").last().innerText()).includes(expected),
      cmd,
    );
  }
  await run("cat Developer/bugs.log", "espresso");
  await run("open Developer/Inspector.app", "Opening Inspector.app");
  await page.locator(".devPanel").waitFor();
  await click("Close Files");
  await page.locator("article.files").waitFor({ state: "detached" });
  await run("cat Personal/Japanese.md", "No such file or directory");
  await run("pwd", "/home/nicobar");
  await run("ls projects/", "fuda-cards.md");
  await run("cat fuda-cards.md", "Trading card scanner");
  await run("open fuda-cards.md", "Architecture");
  assert.equal(
    await page.locator(".entry").last().locator("a").getAttribute("href"),
    "https://fudacards.com",
  );
  await run("cat ./fuda-cards.md", "No such file");
  await run("open projects/redline.md", "OpenAPI");
  await run("open missing.md", "No such file");
  await input.fill("open fud");
  await input.press("Tab");
  assert.equal(await input.inputValue(), "open fuda-cards.md");
  await run("about", pitch);
  await run("cat about.txt", pitch);
  for (const cmd of ["skills", "stack", "cat skills.txt", "cat stack.txt"]) {
    await run(cmd, languages.join(" · "));
    assert.doesNotMatch(
      await page.locator(".entry").last().innerText(),
      /React|SwiftUI|Three\.js/,
    );
  }
  await run("education", "University of Bologna");
  await run("cat education.txt", "2019");
  await run("ls", "skills.txt");
  assert(
    !(await page.locator(".entry").last().innerText()).includes("now.txt"),
  );
  await run("stack", "Java · Python");
  await run("cat stack.txt", "Java · Python");
  const guestbook =
    "https://github.com/nicobar97/nicobar-portfolio/discussions/1";
  await run("guestbook", "public reply");
  assert.equal(
    await page.locator(".entry").last().locator("a").getAttribute("href"),
    guestbook,
  );
  assert.equal(
    await page.locator(".guestLink:not([download])").getAttribute("href"),
    guestbook,
  );
  for (const [slug, file, story] of [
    ["kotoba", "kotoba", "Preply"],
    ["atlas", "straw-hat-atlas", "huge One Piece fan"],
  ]) {
    await run("projects " + slug, story);
    await run("cat " + file + ".md", story);
    await run("open " + file + ".md", story);
  }
  for (const slug of ["redline", "atlas", "kotoba", "fuda"]) {
    await run("projects " + slug, "Tradeoff");
    assert.match(
      await page.locator(".entry").last().innerText(),
      /Architecture/,
    );
  }
  await run("projects unknown", "projects [redline");
  await run("ls -a", ".lights");
  await run("cd projects", "cd projects");
  await run("pwd", "/home/nicobar/projects");
  await run("ls", "redline.md");
  await input.fill("cat red");
  await input.press("Tab");
  assert.equal(await input.inputValue(), "cat redline.md");
  await run("grep -i swift ../stack.txt", "Swift");
  await run("cat redline.md", "Native macOS");
  await run("sudo ls", "espresso");
  await run("cd ..", "cd ..");
  await run("history", "sudo ls");
  await click("Clear terminal");
  for (const cmd of ["help", "projects", "ls -a", "play"]) {
    await input.fill(cmd);
    await input.press("Enter");
    if (cmd === "projects")
      assert.equal(await page.locator(".log a").count(), 5);
  }
  await page.locator(".tiles button").first().click();
  await click("Exit game");
  await run("help", "tictactoe");
  await run("dino", "Command not found");
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 });
    async function launch(cmd) {
      await input.fill(cmd);
      await input.press("Enter");
      await page.locator(".arcade").waitFor();
      if (cmd === "snake" || cmd === "dyno")
        await page.locator(".runner:focus").waitFor();
    }
    await launch("snake");
    if (width === 390) await click("ArrowRight");
    else await page.keyboard.press("ArrowRight");
    await page.getByText("Snake · Score 1").waitFor();
    await click("Pause");
    await click("New round");
    await click("ArrowUp");
    await page.getByText("Game over").waitFor();
    await click("Exit game");
    await launch("dyno");
    if (width === 390) await click("Jump");
    else await page.keyboard.press("Space");
    await page.getByRole("button", { name: "Pause", exact: true }).waitFor();
    await page.getByText("Game over").waitFor();
    await click("Exit game");
    await launch("tictactoe");
    await click("Square 1");
    await page.getByText("O", { exact: true }).waitFor();
    await click("Square 2");
    await click("Square 4");
    await page.getByText("Computer wins").waitFor();
    await click("New round");
    assert.equal(await page.locator(".crosses button:enabled").count(), 9);
    await click("Exit game");
  }
  await page.setViewportSize({ width: 1280, height: 900 });
  await run("cat ~/.arcade", "six games");
  await input.fill("arcade");
  await input.press("Enter");
  await click("Sky pairs");
  const cards = page.locator(".pairs button");
  assert.equal(await cards.count(), 12);
  const known = new Map();
  for (let i = 0; i < 12; i++) {
    await cards.nth(i).click();
    const symbol = await cards.nth(i).innerText();
    known.set(symbol, [...(known.get(symbol) ?? []), i]);
  }
  for (const [a, b] of known.values()) {
    if (await cards.nth(a).isDisabled()) continue;
    await cards.nth(a).click();
    await cards.nth(b).click();
  }
  await page.getByText("All pairs found!").waitFor();
  await click("Arcade menu");
  await click("Signal relay");
  const goal = Number(
    (await page.locator(".arcade strong").innerText()).split(" ").at(-1),
  );
  function solve(n, depth) {
    if (n === goal) return [];
    if (depth === 5 || n > goal) return null;
    for (const [action, next] of [
      ["Double", n * 2],
      ["Add 3", n + 3],
    ]) {
      const steps = solve(next, depth + 1);
      if (steps) return [action, ...steps];
    }
    return null;
  }
  await click("Double");
  await click("Undo");
  for (const action of solve(1, 0)) await click(action);
  await page.getByText("Signal received!").waitFor();
  await click("New round");
  assert.equal(await page.locator(".signal").innerText(), "1");
  await click("Exit game");
  await click("Clear terminal");
  await page.setViewportSize({ width: 1280, height: 850 });
  await click("Terminal");
  const title = page.locator(".window.terminal .title");
  assert(await title.isHidden());
  await click("Terminal");
  assert(await input.evaluate((el) => el === document.activeElement));
  const rect = await title.boundingBox();
  await page.mouse.move(rect.x + 240, rect.y + 20);
  await page.mouse.down();
  await page.mouse.move(rect.x + 310, rect.y + 60);
  await page.mouse.up();
  assert(Math.abs((await title.boundingBox()).x - rect.x - 70) < 2);
  const win = page.locator("article.terminal");
  assert.equal(rect.height, 32);
  for (const edge of ["n", "ne", "e", "se", "s", "sw", "w", "nw"]) {
    const before = await win.boundingBox();
    const handle = await win.locator(".handle." + edge).boundingBox();
    const x = handle.x + handle.width / 2,
      y = handle.y + handle.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(
      x + (edge.includes("e") ? 10 : -10),
      y + (edge.includes("s") ? 10 : -10),
    );
    await page.mouse.up();
    const after = await win.boundingBox();
    assert(
      Math.abs(after.width - before.width - (/[ew]/.test(edge) ? 10 : 0)) < 1,
      edge + " width",
    );
    assert(
      Math.abs(after.height - before.height - (/[ns]/.test(edge) ? 10 : 0)) < 1,
      edge + " height",
    );
  }
  const resized = await win.boundingBox();
  await click("Maximize Terminal");
  await click("Restore Terminal");
  assert.deepEqual(await win.boundingBox(), resized);
  await click("Close Terminal");
  await click("Contact");
  assert.equal(
    await page.locator(".contact [download]").getAttribute("download"),
    "Contact.vcf",
  );
  assert.equal(await page.locator(".contact a").count(), 7);
  await click("Activity");
  await page.locator(".grid").waitFor({ timeout: 10000 });
  await page.setViewportSize({ width: 320, height: 640 });
  const grid = page.getByRole("slider", { name: "Daily contributions" });
  const tip = page.locator(".contributionTip");
  await grid.locator("b").first().hover();
  assert.match(await tip.innerText(), /0 contributions/);
  await grid.locator("b").nth(1).click();
  assert.match(await tip.innerText(), /3 professional · 3 personal/);
  await grid.press("End");
  assert.equal(
    await tip.locator("time").getAttribute("datetime"),
    new Date().toISOString().slice(0, 10),
  );
  const bounds = await tip.boundingBox();
  assert(bounds.x >= 0 && bounds.x + bounds.width <= 320);
  await grid.press("ArrowLeft");
  assert.equal(
    await tip.locator("time").getAttribute("datetime"),
    new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10),
  );
  await grid.press("Escape");
  assert.equal(await tip.count(), 0);
  const control = page.getByRole("group", { name: "Contribution source" });
  assert.deepEqual(await control.getByRole("button").allTextContents(), [
    "Professional",
    "Combined",
    "Personal",
  ]);
  assert.equal(
    await control.locator("[aria-pressed=true]").innerText(),
    "Combined",
  );
  await control.getByRole("button", { name: "Combined" }).press("ArrowRight");
  assert.equal(
    await control.locator("[aria-pressed=true]").innerText(),
    "Personal",
  );
  assert(
    await control.evaluate(
      (el) =>
        getComputedStyle(el, "::before").content !== "none" &&
        el.scrollWidth <= el.clientWidth,
    ),
  );
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 900 });
    const frame = page.locator("article.activity");
    await click("Combined");
    const before = await frame.boundingBox();
    for (const name of ["Professional", "Personal", "Combined"]) {
      await click(name);
      assert.deepEqual(await frame.boundingBox(), before);
    }
  }
  await click("Maximize Activity");
  const charts = new Set();
  await page.locator(".overview polygon").waitFor();
  const colors = new Set();
  const totals = [];
  for (const mode of ["Professional", "Personal", "Combined"]) {
    await click(mode);
    assert.match(await page.locator(".languageKey").innerText(), /Java/);
    const java = await page
      .locator(".meter [aria-label=Java]")
      .evaluate((el) => Number(el.style.flexGrow));
    assert(
      Math.abs(
        java -
          { Professional: 0.95, Personal: 1 / 3, Combined: (0.95 + 1 / 3) / 2 }[
            mode
          ],
      ) < 0.001,
    );
    assert.doesNotMatch(await page.locator(".languages").innerText(), /[0-9%]/);
    const label = await page.locator("#activity p").innerText();
    assert.deepEqual(await page.locator(".overview dd").allTextContents(), [
      "301",
      "7 days",
      mode === "Combined" ? "12" : "6",
    ]);
    const chart = page.locator(".overview svg");
    if (mode === "Personal") {
      assert.equal(await chart.getAttribute("aria-label"), "307 Commits 100%");
    } else assert.equal(await chart.locator("circle").count(), 4);
    charts.add(await chart.getAttribute("aria-label"));
    await page.waitForTimeout(460);
    assert.match(await chart.textContent(), /Commits/);
    const color = await page.locator(".grid b").first().evaluate(
      (el) => getComputedStyle(el).backgroundColor,
    );
    assert.equal(await chart.locator("g").first().evaluate(
      (el) => getComputedStyle(el).stroke,
    ), color);
    if (mode === "Combined") {
      const mixed = await page.locator(".grid b").nth(1).evaluate((el) => {
        const overlay = getComputedStyle(el, "::after");
        return [overlay.opacity, overlay.backgroundImage];
      });
      const [ocean, rose] = colors;
      assert.deepEqual(mixed, ["1", `linear-gradient(135deg, ${ocean} 25%, ${rose} 75%)`]);
    }
    colors.add(color);

    totals.push(Number(label.split(" ")[0].replaceAll(",", "")));
    assert(
      await page
        .locator(".activity .content")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    );
  }
  assert.equal(colors.size, 3);
  assert.equal(charts.size, 3);
  assert.equal(totals[0] + totals[1], totals[2]);
  await page.route("**/api/github", (route) => route.fulfill({ status: 503 }));
  await page.reload();
  await page.locator(".grid").waitFor();
  await page.evaluate(() => localStorage.removeItem("nicobar.activity.v1"));
  await page.reload();
  await page.getByText("Activity is temporarily unavailable.").waitFor();
  await click("Terminal");
  await page.getByLabel("Terminal command").waitFor();
  console.log(totals);
} finally {
  await browser.close();
}
