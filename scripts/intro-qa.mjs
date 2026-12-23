import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";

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
let browser;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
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
      "--disable-gpu",
      "--disable-gpu-sandbox",
    ],
  });
  console.log("Chromium", browser.version());

  const stats = [];
  for (const w of [1440, 390]) {
    const context = await browser.newContext({
      viewport: { width: w, height: w === 390 ? 844 : 900 },
      isMobile: w < 600,
      hasTouch: w < 600,
    });
    const p = await context.newPage();
    await p.addInitScript(() => {
      window.block = [];
      new PerformanceObserver((list) =>
        window.block.push(
          ...list
            .getEntries()
            .map((e) => [Math.round(e.startTime), Math.round(e.duration)]),
        ),
      ).observe({ entryTypes: ["longtask"] });
      const init = performance.now();
      let last = 0;
      const intervals = [];
      window.introStats = {
        intervals,
        complete: false,
        started: 0,
        finished: 0,
        canvas: false,
      };
      document.addEventListener("animationstart", (e) => {
        if (e.animationName !== "lift-curtain") return;
        window.introStats.started = performance.now() - init;
        const sample = (t) => {
          if (window.introStats.complete) return;
          if (last) intervals.push(t - last);
          last = t;
          requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      });
      document.addEventListener("animationend", (e) => {
        if (e.animationName === "lift-curtain") {
          window.introStats.complete = true;
          window.introStats.finished = performance.now() - init;
          window.introStats.canvas =
            !!document.querySelector(".portrait canvas");
        }
      });
    });
    for (let i = 0; i < 2; i++) {
      await p.goto("http://127.0.0.1:36487/", {
        waitUntil: "domcontentloaded",
      });
      await p.waitForFunction(() => window.introStats.complete, null, {
        timeout: 10000,
      });
      console.log(
        await p.evaluate(() => [
          window.block,
          window.introStats.started,
          window.introStats.finished,
        ]),
      );
      stats.push(
        await p.evaluate(
          ({ w, i }) => {
            const a = window.introStats,
              dt = a.intervals.sort((a, b) => a - b);
            return {
              width: w,
              warm: !!i,
              duration: Math.round(a.finished - a.started),
              frames: dt.length,
              p95ms: +dt[Math.floor(dt.length * 0.95)]?.toFixed(1),
              maxMs: +dt.at(-1)?.toFixed(1),
              withCanvas: a.canvas,
            };
          },
          { w, i },
        ),
      );
      await wait(330);
    }
    await context.close();
  }
  console.log(stats);
  fs.writeFileSync(
    out + "/intro-timing.json",
    JSON.stringify(
      {
        browser: browser.version(),
        compositor: "Headless, --disable-gpu, animation event and RAF sampling",
        stats,
      },
      null,
      2,
    ),
  );
} finally {
  if (browser) await browser.close();
  server.kill();
}
