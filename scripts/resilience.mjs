import {chromium,expect} from "@playwright/test";
import "./serve.mjs";

const browser=await chromium.launch({channel:"chrome"});
const baseURL="http://localhost:"+process.argv[2];
try{
  const context=await browser.newContext({baseURL,viewport:{width:375,height:812},hasTouch:true,isMobile:true});
  const page=await context.newPage();
  const failures=[];
  page.on("pageerror",e=>failures.push(e.message));
  await page.addInitScript(()=>{
    window.interactions=[];
    new PerformanceObserver(list=>{
      for(const e of list.getEntries()) if(e.interactionId) window.interactions.push(e.duration);
    }).observe({type:"event",durationThreshold:16});
  });
  await page.route("**/look-02-pixel-*",r=>r.abort());
  await page.goto("/");
  await expect(page.locator(".ident[open]")).toBeVisible();
  await expect(page.locator(".ident")).toHaveCount(0,{timeout:8500});
  await expect(page.locator(".shop-btn")).toBeVisible();
  await page.unrouteAll();
  await page.reload();
  await page.locator(".ident-skip").tap();
  await page.locator(".ident").waitFor({state:"detached"});
  for(const id of ["02","03","04","01"]){
    await page.getByRole("button",{name:new RegExp("Look "+id)}).tap();
    await page.waitForTimeout(250);
  }
  await page.locator(".menu-toggle").tap();
  await page.keyboard.press("Escape");
  await page.waitForTimeout(650);
  console.log("Observed interaction durations (ms)",await page.evaluate(()=>window.interactions));
  await page.goto("/wishlist/");
  const other=await page.context().newPage();
  await other.goto(baseURL+"/bag/");
  await other.evaluate(()=>localStorage.setItem("static:wishlist",JSON.stringify(["unknown","sl-02-pixel-hoodie"])));
  await expect(page.locator(".products li")).toHaveCount(1);
  await other.evaluate(()=>localStorage.clear());
  await expect(page.locator(".products li")).toHaveCount(0);
  await page.addInitScript(()=>Object.defineProperty(window,"sessionStorage",{get(){throw Error("unavailable")}}));
  await page.goto("/");
  await expect(page.locator(".ident[open]")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator(".ident").waitFor({state:"detached"});
  await expect(page.locator(".shop-btn")).toBeVisible();
  expect(failures).toEqual([]);
  console.log("Image failure, cross-tab wishlist migration, clear and denied session storage passed");
}catch(e){console.error(e);process.exitCode=1}
finally{await browser.close();process.exit(process.exitCode||0)}
