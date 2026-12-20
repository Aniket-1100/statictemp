import { chromium, expect } from "@playwright/test";
import { readdirSync } from "node:fs";
import "./serve.mjs";

const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || "chrome"});
const errors = [];
try {
  const page = await browser.newPage({baseURL:"http://localhost:"+(process.argv[2]||4173)});
  page.setDefaultTimeout(5000);
  page.on("pageerror",e=>errors.push(e.message));
  page.on("response",r=>{if(r.status()>=400) errors.push(r.url())});
  await page.addInitScript(()=>{
    window.vitals = {lcp:0,cls:0};
    new PerformanceObserver(list=>{
      for(const e of list.getEntries()) window.vitals.lcp = Math.round(e.startTime);
    }).observe({type:"largest-contentful-paint",buffered:true});
    new PerformanceObserver(list=>{
      for(const e of list.getEntries()) if(!e.hadRecentInput) window.vitals.cls += e.value;
    }).observe({type:"layout-shift",buffered:true});
  });
  const routes = readdirSync("out",{recursive:true}).filter(p=>p.endsWith("index.html")&&!p.startsWith("_")&&!p.startsWith("404")).map(p=>"/"+p.replaceAll("\\","/").slice(0,-10));
  for(const width of [320,768,1440]){
    await page.setViewportSize({width,height:900});
    await page.emulateMedia({reducedMotion:width===320?"reduce":"no-preference"});
    for(const path of routes){
      await page.goto(path);
      await page.evaluate(()=>document.fonts.ready);
      if(path==="/"){
        await page.waitForTimeout(2300);
        console.log(width,await page.evaluate(()=>window.vitals));
      }
      const bad = await page.evaluate(paths=>{
        const links = Array.from(document.links).filter(a=>a.origin===location.origin&&!paths.includes(a.pathname));
        return [document.documentElement.scrollWidth>innerWidth?"overflow":"", ...links.map(a=>a.href)].filter(Boolean);
      },routes);
      if(bad.length) errors.push([width,path,bad]);
      if(process.env.SHOTS && ["/","/shop/","/lookbook/","/product/noise-oversized-tee/","/help/shipping-returns/"].includes(path)){
        await page.waitForTimeout(850);
        await page.screenshot({path:".qa/store-"+width+"-"+path.split("/")[1]+".png"});
      }
    }
    console.log(width,routes.length,"pages",errors.slice(0,4));
  }
  await page.goto("/search/");
  await page.getByRole("searchbox").fill("noise");
  await expect(page.locator(".products li")).toHaveCount(1);
  await page.locator(".pcard__wish").click();
  await page.goto("/wishlist/");
  await expect(page.locator(".products li")).toHaveCount(1);
  await page.goto("/product/noise-oversized-tee/");
  const click = name=>page.getByRole("button",{name,exact:true}).click();
  await click("M");
  await click("Add to bag +");
  await click("Black");
  await click("Add to bag +");
  await page.goto("/bag/");
  await expect(page.locator(".bag-line")).toHaveCount(2);
  await page.locator('[aria-label^="Increase"]').first().click();
  await page.reload();
  await expect(page.locator(".bag-line .choices").first()).toContainText("2");
  await page.locator(".bag-line").first().getByText("Remove").click();
  await expect(page.locator(".bag-line")).toHaveCount(1);
  await expect(page.locator(".bag-line")).toContainText("Black");
  const touch = await browser.newPage({
    baseURL:"http://localhost:"+(process.argv[2]||4173),
    viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:"reduce",
  });
  touch.setDefaultTimeout(6000);
  touch.on("pageerror",e=>errors.push(e.message));
  touch.on("response",r=>{if(r.status()>=400) errors.push(r.url())});
  await touch.goto("/");
  await touch.getByRole("button",{name:/Look 02/i}).tap();
  await expect(touch.locator("html")).toHaveAttribute("data-look","pixel");
  await touch.locator(".menu-toggle").tap();
  await touch.locator(".mobile-menu__link[href='/shop/']").tap();
  await touch.locator(".pcard__plus").first().tap();
  await touch.getByRole("button",{name:"Add size M to bag",exact:true}).tap();
  await expect(touch.locator("dialog[open]")).toHaveCount(0);
  await touch.locator("header a[href='/bag/']").tap();
  await expect(touch.locator(".bag-line")).toHaveCount(1);
  console.log("Touch navigation and quick add passed");
  expect(errors).toEqual([]);
  console.log("Store interactions passed");
} catch(e) {
  console.error(e);
  process.exitCode=1;
} finally {
  await browser.close();
  process.exit(process.exitCode||0);
}
