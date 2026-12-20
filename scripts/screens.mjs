// QA screenshots + checks with Playwright on the locally installed Chrome.
// Prereq: npm run build && node scripts/serve.mjs   (in another terminal)
// Usage:  node scripts/screens.mjs [baseUrl]
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const BASE = process.argv[2] ?? "http://localhost:4173";
const OUT = "docs/screens";
const LOOKS = ["noise", "pixel", "static", "signal"];
const SWEEP = [320, 360, 390, 430, 768, 1024, 1280, 1440, 1920];
const HEIGHT = { 320: 640, 360: 740, 390: 844, 430: 932, 768: 1024, 1024: 768, 1280: 800, 1440: 900, 1920: 1080 };

await mkdir(`${OUT}/sweep`, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
const problems = [];

async function open(width, height, look, { reduced = false, firstVisit = false } = {}) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    reducedMotion: reduced ? "reduce" : "no-preference",
    hasTouch: width < 1024,
    isMobile: width < 768,
  });
  if (!firstVisit) await ctx.addInitScript(() => sessionStorage.setItem("static:intro-seen", "1"));
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && !m.text().startsWith("Failed to load resource") && problems.push(`[console ${width}/${look}] ${m.text()}`));
  page.on("response", (r) => r.status() >= 400 && problems.push(`[${r.status()} ${width}/${look}] ${r.url().replace(BASE, "")}`));
  page.on("pageerror", (e) => problems.push(`[pageerror ${width}/${look}] ${e.message}`));
  await page.goto(`${BASE}/?look=${look}`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.documentElement.classList.contains("motion-ready"), null, { timeout: 8000 }).catch(() => problems.push(`[motion-ready timeout ${width}/${look}]`));
  await page.waitForTimeout(400);
  return { ctx, page };
}

async function checks(page, label) {
  const r = await page.evaluate(() => {
    const doc = document.documentElement;
    const over = doc.scrollWidth - window.innerWidth;
    const frame = document.querySelector(".hero__frame")?.getBoundingClientRect();
    const words = [...document.querySelectorAll(".word")].map((w) => {
      const b = w.getBoundingClientRect();
      return { left: Math.round(b.left), right: Math.round(b.right), top: Math.round(b.top), bottom: Math.round(b.bottom) };
    });
    const small = [...document.querySelectorAll("button, a")]
      .filter((el) => el.offsetParent !== null && getComputedStyle(el).visibility !== "hidden")
      .map((el) => ({ el, b: el.getBoundingClientRect() }))
      .filter(({ b }) => b.width > 0 && (b.width < 44 || b.height < 44))
      .map(({ el, b }) => `${el.className || el.tagName} ${Math.round(b.width)}×${Math.round(b.height)}`);
    return { over, frame: frame && { left: frame.left, right: frame.right }, words, small, vw: window.innerWidth };
  });
  if (r.over > 0) problems.push(`[overflow ${label}] ${r.over}px`);
  for (const w of r.words) {
    if (w.left < 0 || w.right > r.vw) problems.push(`[word clipped ${label}] ${JSON.stringify(w)}`);
  }
  if (r.vw < 768 && r.small.length) problems.push(`[touch <44px ${label}] ${r.small.join(", ")}`);
}

// 1 — every look at 1440 and 390
for (const look of LOOKS) {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const { ctx, page } = await open(w, h, look);
    await checks(page, `${w}/${look}`);
    await page.screenshot({ path: `${OUT}/hero-${look}-${w}.png` });
    await ctx.close();
  }
}

// 2 — responsive sweep (noise)
for (const w of SWEEP) {
  const { ctx, page } = await open(w, HEIGHT[w], "noise");
  await checks(page, `sweep ${w}`);
  await page.screenshot({ path: `${OUT}/sweep/hero-${w}.png` });
  await ctx.close();
}

// 3 — desktop inline menu open
{
  const { ctx, page } = await open(1440, 900, "noise");
  await page.click(".menu-toggle");
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${OUT}/menu-desktop-open.png`, clip: { x: 0, y: 0, width: 1440, height: 260 } });
  const focused = await page.evaluate(() => document.activeElement?.textContent?.trim());
  if (!focused?.toLowerCase().includes("new in")) problems.push(`[menu focus] first link not focused: ${focused}`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
  const expanded = await page.getAttribute(".menu-toggle", "aria-expanded");
  if (expanded !== "false") problems.push("[menu] Escape did not close");
  await ctx.close();
}

// 4 — mobile menu open
{
  const { ctx, page } = await open(390, 844, "pixel");
  await page.click(".menu-toggle");
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/menu-mobile-open.png` });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(600);
  if (await page.locator(".mobile-menu").count()) problems.push("[mobile menu] Escape did not close");
  await ctx.close();
}

// 5 — interaction: switch look + add to bag (desktop)
{
  const { ctx, page } = await open(1440, 900, "noise");
  await page.click('.switcher__thumb[aria-label*="SIGNAL"]');
  await page.waitForTimeout(1200);
  const url = page.url();
  if (!url.includes("look=signal")) problems.push(`[switch] URL not updated: ${url}`);
  await page.click(".shop-btn");
  const msg1 = await page.textContent(".purchase__msg");
  if (!msg1?.includes("Pick a size")) problems.push(`[shop] no size message: ${msg1}`);
  await page.click(".size:not([disabled])");
  await page.click(".shop-btn");
  await page.waitForTimeout(500);
  const count = await page.textContent(".bag-count__num").catch(() => null);
  if (count !== "1") problems.push(`[bag] count is ${count}`);
  await page.screenshot({ path: `${OUT}/switch-signal-added.png` });
  await ctx.close();
}

// 6 — first visit (loader) mid-sequence + reduced motion
{
  // capture the loader mid-way: stripes drawn, frame opening from the slit
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => !document.documentElement.classList.contains("intro"), null, { timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(380);
  await page.screenshot({ path: `${OUT}/intro-loader-1440.png` });
  await ctx.close();
  const r = await open(1440, 900, "static", { reduced: true });
  await r.page.screenshot({ path: `${OUT}/hero-reduced-static-1440.png` });
  await r.ctx.close();
}

// 7 — scrolled: frame full-bleed + solid header
{
  const { ctx, page } = await open(1440, 900, "noise");
  await page.mouse.wheel(0, 260);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/scroll-bleed-1440.png` });
  await page.mouse.wheel(0, 840);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${OUT}/scrolled-1440.png` });
  const solid = await page.getAttribute(".site-header", "data-solid");
  if (solid === null) problems.push("[header] not solid after scrolling past hero");
  await ctx.close();
}

// 8 — keyboard: tab order, visible focus, switcher arrows, mobile trap
{
  const { ctx, page } = await open(1440, 900, "noise");
  const stops = [];
  for (let i = 0; i < 24; i++) {
    await page.keyboard.press("Tab");
    stops.push(
      await page.evaluate(() => {
        const el = document.activeElement;
        const cs = getComputedStyle(el);
        const name = el.getAttribute("aria-label") || el.textContent.trim().replace(/\s+/g, " ").slice(0, 28);
        return `${el.tagName.toLowerCase()}:${name} [outline ${cs.outlineStyle} ${cs.outlineWidth}]`;
      }),
    );
  }
  console.log("Tab order (desktop):\n  " + stops.join("\n  "));
  if (stops.some((t) => !t.startsWith("body:") && t.includes("outline none"))) problems.push("[focus] an element shows no focus outline");
  // arrow keys in the switcher
  await page.focus(".switcher__thumb[aria-pressed='true']");
  await page.keyboard.press("ArrowRight");
  const f = await page.evaluate(() => document.activeElement.getAttribute("aria-label"));
  if (!f?.includes("PIXEL")) problems.push(`[switcher] ArrowRight focus → ${f}`);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(300);
  const look = await page.evaluate(() => document.documentElement.dataset.look);
  if (look !== "pixel") problems.push(`[switcher] Enter did not select (look=${look})`);
  await ctx.close();

  const m = await open(390, 844, "noise");
  await m.page.click(".menu-toggle");
  await m.page.waitForTimeout(800);
  const inside = [];
  for (let i = 0; i < 14; i++) {
    await m.page.keyboard.press("Tab");
    inside.push(await m.page.evaluate(() => !!document.activeElement.closest(".mobile-menu")));
  }
  if (inside.includes(false)) problems.push("[mobile menu] focus escaped the dialog");
  const locked = await m.page.evaluate(() => document.documentElement.style.overflow);
  if (locked !== "hidden") problems.push("[mobile menu] scroll not locked");
  await m.ctx.close();
}

await browser.close();
console.log(problems.length ? `\n${problems.length} problem(s):\n` + problems.join("\n") : "\nNo problems found.");
