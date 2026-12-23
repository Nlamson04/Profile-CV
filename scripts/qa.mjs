import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { PDFDocument } from "pdf-lib";

const out = "local/reports/qa";
fs.mkdirSync(out, { recursive: true });
const executablePath =
  process.env.CHROME_PATH ||
  [
    chromium.executablePath(),
    ...(fs.existsSync(
      path.join(process.env.LOCALAPPDATA || ".", "ms-playwright"),
    )
      ? fs.readdirSync(
          path.join(process.env.LOCALAPPDATA || ".", "ms-playwright"),
        )
      : []
    )
      .filter((n) => n.startsWith("chromium_headless_shell-"))
      .sort()
      .reverse()
      .map((n) =>
        path.join(
          process.env.LOCALAPPDATA,
          "ms-playwright",
          n,
          "chrome-headless-shell-win64",
          "chrome-headless-shell.exe",
        ),
      ),
  ].find((f) => fs.existsSync(f));
const url = "http://127.0.0.1:36487";
const server = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "-H",
    "127.0.0.1",
    "-p",
    "36487",
  ],
  {
    windowsHide: true,
    stdio: "inherit",
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
  },
);
const errors = [],
  warnings = [],
  resources = new Set();
let browser;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const snap = (page, name, fullPage = false) =>
  page.screenshot({
    path: out + "/" + name + ".png",
    fullPage,
    timeout: 90000,
  });
async function open(width, height, options = {}) {
  const context = await browser.newContext({
    viewport: { width, height },
    hasTouch: width < 900,
    isMobile: width < 900,
    permissions: ["clipboard-read", "clipboard-write"],
    ...options,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  page.on("pageerror", (e) => {
    console.error(e.message);
    errors.push(e.message);
  });
  page.on("console", (msg) => {
    if (["warning", "error"].includes(msg.type())) {
      console.log(msg.type(), msg.text().slice(0, 300));
      (msg.type() === "error" ? errors : warnings).push(msg.text());
    }
  });
  page.on("response", (res) => {
    const u = res.url();
    if (res.status() >= 400) errors.push(u + " " + res.status());
    if (u.includes("draco/") || u.includes(".glb")) resources.add(u);
  });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  return page;
}
try {
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw Error("Server stopped");
    if (await fetch(url).catch(() => false)) break;
    await wait(150);
  }
  browser = await chromium.launch({
    executablePath,
    headless: true,
    args: [
      "--enable-unsafe-swiftshader",
      "--use-angle=swiftshader",
      "--disable-gpu-sandbox",
    ],
  });
  console.log("Chromium", browser.version());

  const textLang = async (page, l) => {
    await page
      .locator(l === "en" ? "button[lang=en]" : "button[lang=vi]")
      .first()
      .click();
    await page.waitForFunction((l) => document.documentElement.lang === l, l);
    await page.evaluate(() => document.fonts.ready);
  };
  async function checkCvDownload(page, selector, touch = false) {
    const current = page.url();
    for (const lang of ["vi", "en"]) {
      await textLang(page, lang);
      const button = page.locator(selector);
      const [file] = await Promise.all([
        page.waitForEvent("download"),
        touch ? button.tap() : button.click(),
      ]);
      const name = `Nguyen-Lam-Son-${lang}.pdf`;
      assert.equal(file.suggestedFilename(), name);
      assert.deepEqual(
        fs.readFileSync(await file.path()),
        fs.readFileSync(path.join("public/downloads", name)),
      );
      assert.equal(page.url(), current);
    }
  }
  const jump = async (page, id) => {
    await page.evaluate(
      (id) =>
        document
          .getElementById(id)
          .scrollIntoView({ block: "start", behavior: "instant" }),
      id,
    );
    await wait(350);
  };
  const preventOverflow = async (page) =>
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1,
      ),
      true,
      "viewport overflow",
    );
  const lose = (locator) =>
    locator.evaluate((c) =>
      c.getContext("webgl2").getExtension("WEBGL_lose_context").loseContext(),
    );

  async function checkHome() {
    const page = await open(1440, 900);
    const portrait = page.locator(".portrait");
    const canvas = portrait.locator("canvas");
    await canvas.waitFor();
    await page.waitForFunction(
      () => document.querySelector(".underlay").style.visibility === "hidden",
    );
    await wait(4200);
    await snap(page, "desktop");
    assert.equal(await portrait.getAttribute("data-scan"), null);
    console.log("Portrait ready");
    assert.equal(await page.locator(".timeline-event").count(), 3);
    assert.equal(await page.locator(".workflow li").count(), 4);
    assert.ok(await page.locator(".spider-intro").isHidden());
    assert.match(await page.locator("#practice").innerText(), /christmas-web/);
    assert.equal(await page.locator(".event-body li").count(), 9);
    await preventOverflow(page);
    assert.equal(await page.locator(".competencies li").count(), 24);
    assert.equal(await page.locator(".mast nav a").count(), 3);
    assert.equal(await page.locator(".hero-foot,.reveal-tools").count(), 0);

    const b = await portrait.boundingBox();
    const paint = (x, y) =>
      page.mouse.move(b.x + b.width * x, b.y + b.height * y);
    await paint(0.35, 0.41);
    for (let i = 0; i <= 10; i++) {
      await paint(0.35 + i * 0.029, 0.41 - i * 0.016);
      await wait(16);
    }
    await wait(70);
    await snap(page, "trail");
    await page.mouse.click(b.x + b.width * 0.64, b.y + b.height * 0.25);
    await page.waitForFunction(
      () =>
        document
          .querySelector(".hero-art")
          .style.getPropertyValue("--reveal") === "1",
    );
    await wait(360);
    await snap(page, "spider-man");
    assert.equal(await portrait.getAttribute("aria-pressed"), "true");
    await page.mouse.move(25, 25);
    await portrait.press("Enter");
    await wait(1100);
    await page.mouse.click(28, 260);
    await page.evaluate(() => scrollTo(0, 145));
    await wait(900);
    await snap(page, "wave");
    await page.evaluate(() => scrollTo(0, 0));
    await wait(900);
    await snap(page, "full", true);
    await jump(page, "practice");
    await snap(page, "timeline");
    await page.evaluate(() => scrollTo(0, 0));
    await wait(1100);
    await textLang(page, "en");
    await preventOverflow(page);
    await snap(page, "english");
    await textLang(page, "vi");
    await lose(canvas);
    await canvas.waitFor({ state: "detached" });
    await portrait.locator("img").waitFor();
    await portrait.click();
    assert.match(
      await portrait.locator("img").getAttribute("src"),
      /portrait-reveal/,
    );
    await page.locator(".actions a").first().click();
    await page.waitForURL("**/projects");
    await page.waitForSelector(".project");
    await wait(850);
    assert.equal(
      await page.locator("#future-head").innerText(),
      "Dự án tương lai",
    );
    assert.equal(
      (await page.locator(".work-jumps [href='#future']").innerText()).trim(),
      "Dự án tương lai",
    );
    await snap(page, "projects");
    await preventOverflow(page);
    await checkProjects(page);
    await page.locator("nav a[href='/contact']").click();
    await page.waitForURL("**/contact");
    await page.waitForSelector(".contact-line");
    await wait(660);
    assert.ok(
      (await page.locator("main").innerText()).includes(
        "chọn một ý tưởng bên dưới",
      ),
    );
    await snap(page, "contact", true);
    await preventOverflow(page);
    await page.locator(".contact-line button").first().click();
    await page.locator(".toast:not(:empty)").waitFor();
    assert.match(await page.locator(".toast").innerText(), /Đã sao chép/);
    const allowed = [
      "boardlens",
      "forest-echo",
      "manual-ai",
      "pulseops",
      "stockflow",
      "motorsense",
    ];
    assert.deepEqual(
      await page
        .locator(".chooser option")
        .evaluateAll((opts) => opts.map((o) => o.value)),
      allowed,
    );
    for (const slug of allowed) {
      await page.locator(".chooser select").selectOption(slug);
      const mail = new URL(
        await page.locator(".chooser .btn").getAttribute("href"),
      );
      assert.equal(mail.protocol, "mailto:");
      const name = (
        await page.locator(".chooser option:checked").textContent()
      ).split(" · ")[0];
      for (const key of ["subject", "body"])
        assert.ok(mail.searchParams.get(key).includes(name));
    }
    await page.locator(".chooser select").selectOption("stockflow");
    assert.match(
      decodeURIComponent(
        await page.locator(".chooser .btn").getAttribute("href"),
      ),
      /^mailto:.*subject=.*StockFlow/,
    );
    await textLang(page, "en");
    await page.locator(".chooser a").first().click();
    await page.waitForURL("**/projects?project=stockflow#future");
    await page.waitForSelector("#future .lab-4");
    await wait(700);
    assert.equal(await page.locator("html").getAttribute("lang"), "en");
    await preventOverflow(page);
    assert.ok(
      await page
        .locator("#future")
        .evaluate(
          (el) =>
            el.getBoundingClientRect().top >= 0 &&
            el.getBoundingClientRect().top < innerHeight,
        ),
    );
    await page.locator(".discuss-link").click();
    await page.waitForSelector("#discuss");
    await page.waitForFunction(
      () => document.querySelector(".chooser select")?.value === "stockflow",
    );
    await checkCvDownload(page, ".head-cv");
    await page.goto(url + "/cv");
    await page.waitForSelector(".paper");
    assert.equal(await page.locator(".paper").count(), 2);
    for (const lang of ["vi", "en"]) {
      await textLang(page, lang);
      await page.waitForFunction(
        () => document.querySelector(".paper img").naturalWidth > 0,
      );
      await page.waitForFunction(
        () =>
          getComputedStyle(document.querySelector(".resume")).opacity === "1",
      );
      await snap(page, "cv-" + lang, true);
      const pdf = await page.pdf({
        path: out + "/Nguyen-Lam-Son-" + lang + ".pdf",
        printBackground: true,
        preferCSSPageSize: true,
      });
      const doc = await PDFDocument.load(pdf);
      assert.equal(doc.getPageCount(), 2);
      console.log(lang, "two-page PDF", pdf.length);
    }
    await page.context().close();
  }
  async function checkProjects(page) {
    const cards = page.locator(".project,.project-row");
    const data = JSON.parse(fs.readFileSync("src/data/movies.json", "utf8"));
    for (let i = 0; i < data.length; i++) {
      await page.locator("#sample-film").selectOption(String(i));
      for (let m = 0; m < 3; m++) {
        await page.locator(".mode-options button").nth(m).click();
        assert.equal(await page.locator(".results li").count(), 5);
        const titles = await page.locator(".results li span").allTextContents();
        assert.deepEqual(
          titles,
          data[i].lists[m].map((r) => r.title + " " + r.year),
        );
      }
    }
    await page.locator("#sample-film").selectOption("0");
    await page.locator(".pipeline summary").click();
    await page.locator(".pipeline article").first().waitFor();
    await page.locator(".pipeline summary").click();
    await page.locator(".mode-options button").first().click();
    assert.equal(await page.locator(".future-picker button").count(), 6);
    for (let i = 0; i < 6; i++) {
      await page.locator(".future-picker button").nth(i).click();
      await page.locator(".lab-" + i).waitFor();
      const output = page.locator(".calculation output");
      const before = await output.innerText();
      await page.locator("#idea-input").press("ArrowRight");
      assert.notEqual(await output.innerText(), before);
      assert.ok((await page.locator(".lab-copy").innerText()).length > 460);
      await jump(page, "future");
      await wait(240);
      await snap(page, "future-" + i);
    }
    console.log("24 rankings and 6 project ideas tested");
    assert.equal(await cards.count(), 8);
    assert.equal(await page.locator(".project-row").count(), 3);
    let total = 0;
    for (let i = 0; i < 8; i++) {
      const card = cards.nth(i);
      await card.scrollIntoViewIfNeeded();
      await card.click();
      await page.locator("dialog[open]").waitFor();
      const count = [5, 7, 4, 8, 5, 1, 1, 1][i];
      for (let j = 0; j < count; j++) {
        if (j > 0) await page.keyboard.press("ArrowRight");
        await page.waitForFunction((k) => {
          const im = document.querySelector("dialog img");
          return (
            im?.complete &&
            im.naturalWidth > 0 &&
            (k === 1 || im.src.endsWith("-0" + k + ".webp"))
          );
        }, j + 1);
        total++;
      }
      if (!i) {
        await wait(400);
        await snap(page, "dialog");
      }
      await page.keyboard.press("Escape");
      await page.locator("dialog").waitFor({ state: "detached" });
    }
    console.log(total, "gallery images");
    await jump(page, "system-title");
    const slider = page.locator("#dive-position");
    await slider.waitFor();
    await wait(700);
    await snap(page, "system");

    for (let i = 0; i < 5; i++) {
      await page.locator(".chapters button").nth(i).click();
      assert.equal(
        await slider.inputValue(),
        ["0", "300", "510", "745", "1000"][i],
      );
    }
    await slider.focus();
    await slider.press("Home");
    for (const [position, meters] of [
      [0, 0],
      [179, 25],
      [180, 25],
      [310, 870],
      [400, 2530],
      [490, 3840],
      [800, 3840],
      [890, 1480],
      [950, 0],
      [1000, 0],
    ]) {
      await slider.evaluate((el, n) => {
        Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          "value",
        ).set.call(el, n);
        el.dispatchEvent(new Event("input", { bubbles: true }));
      }, position);
      assert.equal(
        +(await page.locator(".ocean output").innerText()).replace(
          /[^0-9]/g,
          "",
        ),
        meters,
      );
    }
    await page.waitForFunction(() =>
      Array.from(document.querySelectorAll(".ocean img")).every(
        (im) => im.naturalWidth,
      ),
    );
    await page.locator(".chapters button").nth(2).click();
    await page.evaluate(() => scrollTo(0, 0));
    await wait(1500);
    await snap(page, "all-projects", true);
  }
  async function mobile(w, h) {
    const page = await open(w, h, {
      reducedMotion: w === 768 ? "reduce" : "no-preference",
      deviceScaleFactor: 1,
    });
    await wait(w === 768 ? 1000 : 4050);
    assert.ok(await page.locator(".head-cv").isVisible());
    if (w < 730) {
      assert.equal(await page.locator(".head-cv span").isVisible(), false);
      assert.ok((await page.locator(".head-cv").boundingBox()).height < 45);
    }
    await snap(page, "mobile-" + w);
    await preventOverflow(page);
    assert.equal(
      await page.locator(".portrait").getAttribute("aria-pressed"),
      "false",
    );
    assert.equal(await page.locator(".portrait-switch").count(), 0);
    if (w === 768)
      assert.equal(await page.locator(".portrait[data-scan]").count(), 0);
    if (w === 390) {
      await page.waitForSelector(".portrait[data-scan] canvas");
      assert.equal(await page.locator(".scan-suit").count(), 0);
      const scrollSession = await page.context().newCDPSession(page);
      const vertical = (type, y) =>
        scrollSession.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: y ? [{ x: 187, y }] : [],
        });
      await vertical("touchStart", 666);
      for (let i = 1; i <= 9; i++) {
        await wait(33);
        await vertical("touchMove", 666 - i * 19);
      }
      await vertical("touchEnd");
      await scrollSession.detach();
      await wait(900);
      assert.ok(await page.evaluate(() => scrollY > 50));
      assert.equal(
        await page.locator(".portrait").getAttribute("aria-pressed"),
        "false",
      );
      assert.equal(
        await page
          .locator(".hero-art")
          .evaluate((e) => +e.style.getPropertyValue("--reveal")),
        0,
      );
      await snap(page, "phone-scroll");
      await page.evaluate(() => scrollTo(0, 0));
      await wait(300);
      await page.locator(".portrait").tap();
      await wait(1200);
      assert.equal(
        await page.locator(".portrait").getAttribute("aria-pressed"),
        "true",
      );
      await snap(page, "phone-mask");
      assert.equal(await page.locator(".portrait[data-scan]").count(), 0);
      await page.locator(".portrait").tap();
      await page.waitForSelector(".portrait[data-scan] canvas");
      await wait(1200);
      const cd = await page.context().newCDPSession(page);
      const touch = (type, x = 0) =>
        cd.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: x ? [{ x, y: 575 }] : [],
        });
      await touch("touchStart", 85);
      for (let x = 96; x < 248; x += 18) {
        await wait(25);
        await touch("touchMove", x);
      }
      await wait(140);
      await touch("touchEnd");
      await cd.detach();
      await snap(page, "swipe");
      assert.equal(
        await page.locator(".portrait").getAttribute("aria-pressed"),
        "false",
      );
      await wait(700); // Allow the emulated swipe to finish before sending a distinct tap.
    }

    await snap(page, "full-" + w, true);
    if (w === 768) {
      await page.locator(".portrait").tap();
      await wait(400);
      await snap(page, "reduced");
    }
    const nav = async (id) => {
      await page.locator(".menu").tap();
      await page.locator(".mast nav.open").waitFor();
      await page.locator('.mast nav a[href="/' + id + '"]').tap();
      await page.waitForURL("**/" + id);
      await wait(620);
    };
    await nav("projects");
    if (w === 390) await snap(page, "project-phone");
    await preventOverflow(page);
    await page.locator(".project").first().tap();
    await page.locator("dialog").waitFor();
    await page.locator("dialog button").first().tap();
    await page.locator("dialog").waitFor({ state: "detached" });
    await jump(page, "system");
    await wait(650);
    if (w === 390) {
      await snap(page, "system-mobile");
      await jump(page, "dive-position");
      await page
        .locator(".dive")
        .screenshot({ path: out + "/dive-mobile.png" });
    }
    await page.locator(".chapters button").nth(1).tap();
    await preventOverflow(page);
    await jump(page, "future");
    await page.locator(".future-picker button").last().tap();
    await page.locator(".lab-5").waitFor();
    await preventOverflow(page);
    if (w === 390) await snap(page, "future-phone");
    await nav("contact");
    await preventOverflow(page);
    if (w === 390) await snap(page, "contact-mobile", true);
    await textLang(page, "en");
    await preventOverflow(page);
    await nav("");
    await preventOverflow(page);
    await wait(1050);
    await snap(page, "mobile-en-" + w);
    await checkCvDownload(page, ".head-cv", true);
    await page.goto(url + "/cv");
    await page.locator(".resume-photo img").waitFor();
    await preventOverflow(page);
    if (w === 320) {
      await page.waitForFunction(
        () =>
          getComputedStyle(document.querySelector(".resume")).opacity === "1",
      );
      await snap(page, "cv-320");
    }
    await page.context().close();
    console.log("Mobile", w, "ok");
  }
  async function fallback() {
    const context = await browser.newContext({
      viewport: { width: 1366, height: 768 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type.includes("webgl") ? null : get.call(this, type, ...args);
      };
    });
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.goto(url, { waitUntil: "networkidle" });
    await preventOverflow(page);
    await snap(page, "no-webgl");

    await page.locator(".portrait").click();
    assert.match(
      await page.locator(".portrait img").getAttribute("src"),
      /portrait-reveal/,
    );
    await page.goto(url + "/3d");
    await page.locator(".desk-fallback").waitFor();
    await page.locator("#nav-3").click();
    await page.locator(".studio-panel .room-work-image").waitFor();
    await page.locator("#nav-0").click();
    await page.locator(".room-related").click();
    await page.locator('.studio[data-active="8"] .studio-panel').waitFor();
    await context.close();
  }
  for (const [w, h] of [
    [390, 844],
    [768, 1024],
    [320, 700],
  ])
    await mobile(w, h);
  const waitForStop = async (page, id) => {
    const stage = page.locator('.studio[data-landed="' + id + '"]');
    await stage.waitFor({ timeout: 45000 });
    if (id >= 0) await stage.locator(".studio-panel h1").waitFor();
  };
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 700],
  ]) {
    const page = await open(width, height, { reducedMotion: "reduce" });
    await page.locator(".studio-link").click();
    await page.waitForURL("**/3d");
    await checkCvDownload(page, ".studio-pdf", width < 900);
    await textLang(page, "vi");
    await waitForStop(page, -1);
    assert.equal(await page.locator(".desk-fallback").count(), 0);
    const pins = page.locator(".room-point:visible");
    assert.equal(await pins.count(), width >= 900 ? 10 : 6);
    assert.equal(await page.locator("#nav-4").innerText(), "Dự án tương lai");
    await snap(page, "studio-" + width);
    await preventOverflow(page);
    for (const [i, n] of [1, 6, 3, 9, 6, 1].entries()) {
      const pin = page.locator("#point-" + i);
      if (width < 900) await pin.tap();
      else await pin.click();
      await waitForStop(page, i);
      if (i === 5 && width === 390) {
        const text = page.locator(".panel-scroll");
        assert.ok((await text.boundingBox()).height >= 310);
        assert.equal(
          await text
            .locator("p")
            .first()
            .evaluate((el) => getComputedStyle(el).fontSize),
          "16px",
        );
      }
      if (i === 3 || width === 1440)
        await snap(page, i === 3 ? "inspect-" + width : "stop-" + i);
      if (i === 2)
        assert.equal(await page.locator(".room-experience").count(), 4);
      if (i === 4) {
        await page.locator(".room-expand").click();
        const slider = page.locator(".studio-sample input");
        const before = await page
          .locator(".studio-sample output")
          .textContent();
        await slider.press("ArrowRight");
        assert.notEqual(
          await page.locator(".studio-sample output").textContent(),
          before,
        );
        await page.locator(".room-expand").click();
      }
      for (let j = 0; j < (width === 1440 ? 1 : n); j++) {
        await preventOverflow(page);
        assert.ok(
          await page
            .locator(".panel-scroll")
            .evaluate(
              (el) =>
                el.clientHeight >= 70 && el.scrollWidth <= el.clientWidth + 1,
            ),
          "panel overflow at " + width + " / " + i + " / " + j,
        );
        if (n > 1)
          assert.equal(
            await page.locator(".studio-pages output").innerText(),
            j + 1 + " / " + n,
          );
        if (width !== 1440 && j + 1 < n)
          await page.locator(".studio-pages button").last().click();
      }
      if (i === 3) {
        if (width !== 1440)
          await page.locator(".studio-pages button").last().click();
        await page.locator(".room-related").click();
        await waitForStop(page, 9);
        const movie = page.locator(".studio-movie select");
        assert.equal(await movie.locator("option").count(), 8);
        assert.equal(await page.locator(".studio-results li").count(), 5);
        if (width === 1440 || width === 390)
          await snap(page, "ranking-" + width);
        await movie.selectOption("4");
        await page.locator(".studio-pages button").last().click();
        assert.equal(await movie.inputValue(), "4");
        await page.locator(".room-expand").click();
        await preventOverflow(page);
        if (width === 390) await snap(page, "reading-390");
      }
      if (i < 3) {
        await page.locator(".room-related").click();
        await waitForStop(page, 8 - i);
        await preventOverflow(page);
        await page.locator(".studio-pages button").last().click();
        if (width === 1440) await snap(page, "stop-" + (8 - i));
      }
      if (width < 900) await page.locator(".room-close").tap();
      else await page.keyboard.press("Escape");
      await waitForStop(page, -1);
    }
    if (width === 390) {
      const touch = await page.context().newCDPSession(page);
      const swipe = async (type, pts) =>
        touch.send("Input.dispatchTouchEvent", { type, touchPoints: pts });
      await swipe("touchStart", [{ x: 88, y: 578 }]);
      await swipe("touchMove", [{ x: 89, y: 453 }]);
      await swipe("touchEnd", []);
      await waitForStop(page, 0);
      await touch.detach();
    }
    await textLang(page, "en");
    await page.locator("#nav-4").click();
    await waitForStop(page, 4);
    assert.equal(
      await page.locator(".panel-top span").innerText(),
      "Future projects",
    );
    await preventOverflow(page);
    assert.match(
      await page.locator(".studio-cta a").last().getAttribute("href"),
      /^\/contact\?project=.+#discuss$/,
    );
    await page.keyboard.press("Escape");
    await waitForStop(page, -1);
    await page.locator(".studio-back").click();
    await page.waitForSelector(".portrait");
    await page.context().close();
    console.log("3D room", width, "ok");
  }
  // Test the actual mesh under each marker, including interruption of an animated move.
  {
    const page = await open(1024, 640);
    await page.goto(url + "/3d");
    await waitForStop(page, -1);
    const centers = await page.locator(".room-point").evaluateAll((list) =>
      list.map((el) => {
        const r = el.getBoundingClientRect();
        return [r.x + r.width / 2, r.y + r.height / 2];
      }),
    );
    await page.locator(".studio-visibility").click();
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const [id, [x, y]] of centers.entries()) {
      await page.mouse.click(x, y);
      await waitForStop(page, id);
      await page.keyboard.press("Escape");
      await waitForStop(page, -1);
    }
    // A real wheel gesture can go forward and back, even with markers off.
    await page.mouse.move(210, 210);
    await page.mouse.wheel(0, 120);
    await waitForStop(page, 0);
    const scroll = page.locator(".panel-scroll");
    assert.ok(await scroll.evaluate((el) => el.scrollHeight > el.clientHeight));
    await scroll.hover();
    await page.mouse.wheel(0, 110);
    await page.waitForFunction(
      () => document.querySelector(".panel-scroll")?.scrollTop > 0,
    );
    assert.equal(
      await page.locator(".studio").getAttribute("data-active"),
      "0",
    );
    await page.mouse.move(210, 210);
    await wait(230);
    await page.mouse.wheel(0, 120);
    await waitForStop(page, 8);
    await page.mouse.wheel(0, -120);
    await waitForStop(page, 0);
    await page.keyboard.press("PageUp");
    await waitForStop(page, -1);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.locator("#nav-5").click();
    await page.locator("#nav-2").click();
    await waitForStop(page, 2);
    await page.mouse.move(105, 196);
    await page.mouse.wheel(0, 120);
    await waitForStop(page, 6);
    await page.locator(".model-input").press("ArrowRight");
    await page.keyboard.press("Escape");
    await waitForStop(page, -1);
    await page.mouse.move(275, 241);
    await page.mouse.down();
    await page.mouse.move(352, 224, { steps: 4 });
    await page.mouse.up();
    assert.equal(
      await page.locator(".studio").getAttribute("data-active"),
      "-1",
    );
    await page.locator(".room-home").click();
    await page.context().close();
    console.log("3D object picking and camera ok");
  }
  await fallback();
  await checkHome();
  assert.equal(resources.size, 0);
  console.log(
    "Errors",
    errors.length,
    "warnings",
    warnings.length,
    Array.from(resources),
  );
  assert.equal(errors.length, 0);
  fs.writeFileSync(
    out + "/summary.json",
    JSON.stringify(
      {
        browser: browser.version(),
        viewports: [320, 390, 768, 1366, 1440],
        routes: ["/", "/projects", "/contact", "/cv", "/3d"],
        languages: ["vi", "en"],
        roomStops: 10,
        testedSkillItems: 24,
        projects: 9,
        concepts: 6,
        filmRankingCases: 24,
        timelineRoles: 3,
        galleryImages: 32,
        simulatedDepthChecks: 10,
        pdfPages: { vi: 2, en: 2 },
        requestsToOldModel: Array.from(resources),
        errors,
        warnings,
      },
      null,
      2,
    ),
  );
} finally {
  if (browser) await browser.close();
  server.kill();
}
