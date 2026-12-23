import { chromium, expect } from "@playwright/test";
import "./serve.mjs";

const browser = await chromium.launch({ channel: "chrome" });
const baseURL = "http://localhost:" + process.argv[2];
const failures = [];
try {
  for (const mobile of [false, true]) {
    const context = await browser.newContext({
      baseURL, isMobile: mobile, hasTouch: mobile,
      viewport: mobile ? {width:390,height:844} : {width:1280,height:800},
    });
    context.on("page", p => p.on("pageerror", e => failures.push(e.message)));
    context.on("response", r => { if (r.status() >= 400) failures.push(r.url()); });
    context.on("console", m => { if (m.type() === "error") failures.push(m.text()); });
    await context.addInitScript(() => {
      window.starts = 0;
      document.addEventListener("animationstart", event => {
        if (event.animationName === "film-gate") window.starts++;
      });
    });
    const entry = async (p, complete = false) => {
      await expect(p.locator("#brand-film[open]")).toHaveCount(1);
      await p.waitForFunction(() => window.starts === 1);
      if (!complete) await p.locator(".ident-skip").click();
      await expect(p.locator("#brand-film")).toHaveCount(0,{timeout:8500});
      await expect(p.locator(".shop-btn")).toBeVisible();
      expect(await p.evaluate(() => window.starts)).toBe(1);
    };
    const page = await context.newPage();
    await page.goto("/");
    await entry(page);
    await page.reload();
    await entry(page);
    for (const id of ["02","03","04","01","02"]) {
      await page.getByRole("button",{name:new RegExp("Look "+id)}).click();
    }
    await expect(page.locator("html")).toHaveAttribute("data-look","pixel");
    expect(await page.evaluate(() => window.starts)).toBe(1);

    const client = await context.newCDPSession(page);
    await Promise.all([page.waitForEvent("load"),client.send("Page.reload",{ignoreCache:true})]);
    await entry(page,true);
    await expect(page.locator("html")).toHaveAttribute("data-look","pixel");

    const tab = await context.newPage();
    await tab.goto("/");
    await entry(tab);
    await tab.close();
    await page.goto("/shop/");
    await page.getByLabel("Sort products").selectOption("low");
    await page.locator(".pcard__wish").first().click();
    await page.goto("/product/noise-oversized-tee/");
    await page.getByRole("button",{name:/02 \/ Detail/}).click();
    await page.getByRole("button",{name:"M",exact:true}).click();
    await page.getByRole("button",{name:"Add to bag +",exact:true}).click();
    const saved = () => [localStorage.getItem("static:bag"),localStorage.getItem("static:wishlist")];
    const data = await page.evaluate(saved);
    for (const value of data) expect(JSON.parse(value)).toHaveLength(1);
    await page.locator(".site-header__logo").click();
    await page.waitForURL("**/");
    await expect(page.locator(".shop-btn")).toBeVisible();
    expect(await page.evaluate(() => window.starts)).toBe(0);
    await page.goto("/?look=signal");
    await entry(page);
    await page.close();
    const reopened = await context.newPage();
    await reopened.goto("/");
    await entry(reopened,true);
    expect(await reopened.evaluate(saved)).toEqual(data);
    if (mobile) {
      // Reproduce main-thread contention before the first animation frame.
      await reopened.addInitScript(() => {
        const show = HTMLDialogElement.prototype.showModal;
        HTMLDialogElement.prototype.showModal = function () {
          show.call(this);
          queueMicrotask(() => {
            const until = performance.now() + 1600;
            while (performance.now() < until) { /* simulate a busy browser */ }
          });
        };
        document.addEventListener("animationend", e => {
          if (e.animationName === "film-gate") window.finished = e.elapsedTime;
        }, true);
      });
      await reopened.reload();
      await entry(reopened,true);
      expect(await reopened.evaluate(() => window.finished)).toBe(4.9);
    }
    await context.close();
    console.log(mobile ? "Mobile" : "Desktop", "reload after skip, hard refresh, campaigns, new tab, internal return, direct URL, reopen and storage passed");
  }
  expect(failures).toEqual([]);
} catch (error) {
  console.error(error, failures);
  process.exitCode = 1;
} finally {
  await browser.close();
  process.exit(process.exitCode || 0);
}
