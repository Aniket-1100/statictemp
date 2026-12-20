import {chromium,expect} from "@playwright/test";
import {writeFileSync} from "node:fs";
import "./serve.mjs";

const browser=await chromium.launch({channel:"chrome"});
const page=await browser.newPage({baseURL:"http://localhost:"+process.argv[2],viewport:{width:1280,height:860}});
page.setDefaultTimeout(5000);
const shots="docs/screens/intro/";
const errors=[];
page.on("pageerror",e=>errors.push(e.message));
try{
 const session=await browser.newBrowserCDPSession();
 const {gpu}=await session.send("SystemInfo.getInfo");
 const renderer=gpu.auxAttributes.glRenderer;
 await page.goto("/");
 await page.locator(".ident[open]").waitFor({state:"detached"});
 await page.waitForTimeout(300);
 const first=await page.evaluate(()=>[...document.querySelectorAll("[data-model-layer]")].map(e=>e.style.getPropertyValue("--fit-h")));
 for(const name of ["PIXEL","STATIC","SIGNAL","NOISE"]){
   await page.getByRole("button",{name:new RegExp("Look .+ "+name,"i")}).click();
   await page.waitForTimeout(220);
   if(name==="PIXEL")await page.screenshot({path:shots+"switch.png"});
 }
 await page.waitForTimeout(900);
 expect(await page.evaluate(()=>[...document.querySelectorAll("[data-model-layer]")].map(e=>e.style.getPropertyValue("--fit-h")))).toEqual(first);
 const stats=await page.evaluate(async()=>{
  const long=[];
  const observer=new PerformanceObserver(list=>long.push(...list.getEntries().map(e=>Math.round(e.duration))));
  observer.observe({entryTypes:["longtask"]});
  const intervals=[];
  const end=document.documentElement.scrollHeight-innerHeight;
  const start=performance.now();
  let last=start;
  await new Promise(resolve=>requestAnimationFrame(function frame(now){
    const t=Math.max(0,(now-start)/5000);
    if(now>last)intervals.push(now-last);
    last=now;
    scrollTo(0,end*(1-Math.abs(Math.min(2,t)-1)));
    if(t<2)requestAnimationFrame(frame);else resolve();
  }));
  observer.disconnect();
  intervals.sort((a,b)=>a-b);
  return {fps:intervals.length*1000/(last-start),p95:intervals[Math.floor(intervals.length*.95)],long,images:performance.getEntriesByType("resource").filter(e=>e.initiatorType==="img").length};
 });
 await page.locator(".exposure").scrollIntoViewIfNeeded();
 await page.waitForTimeout(850);
 const orbit=page.locator('[data-orbit-dot="front"]');
 const stationary=await orbit.getAttribute("style");
 await page.waitForTimeout(300);
 expect(await orbit.getAttribute("style")).toBe(stationary);
 const range=page.getByRole("slider",{name:"Reveal full look or close-up"});
 await range.focus();
 await page.keyboard.press("ArrowLeft");
 await expect(range).toHaveValue("63");
 const box=await range.boundingBox();
 await page.mouse.move(box.x+box.width*.63,box.y+box.height*.5);
 await page.mouse.down();
 await page.mouse.move(box.x+box.width*.36,box.y+box.height*.5,{steps:15});
 await page.mouse.up();
 expect(Number(await range.inputValue())).toBeLessThan(40);
 await page.getByRole("button",{name:"Preview PIXEL"}).click();
 await expect(page.locator(".exposure")).toHaveAttribute("data-look","pixel");
 await page.waitForTimeout(180);
 await page.screenshot({path:shots+"splice.png"});
 const start=Date.now();
 await page.locator(".film-tools a").last().click();
 await page.waitForURL("**/lookbook/?look=pixel");
 await page.locator(".store .exposure").waitFor();
 const transitionMs=Date.now()-start;
 await page.goto("/shop/");
 await page.locator(".refine summary").click();
 await page.getByLabel("Colour",{exact:true}).selectOption("Washed Olive");
 await expect(page.locator(".products li")).toHaveCount(1);
 await page.getByLabel("Maximum price").selectOption("2000");
 await expect(page.locator(".products li")).toHaveCount(0);
 await page.getByText(/Reset filters/).click();
 await expect(page.locator(".products li")).toHaveCount(12);
 await page.locator(".contact-strip a").nth(2).click();
 await expect(page.locator(".exposure")).toHaveAttribute("data-look","static");
 await page.locator(".film-tools a").first().click();
 await page.getByRole("button",{name:"Zoom product image"}).click();
 await expect(page.locator(".photo")).toHaveAttribute("aria-pressed","true");
 expect(errors).toEqual([]);
 const result={renderer,...stats,transitionMs};
 console.log(result);
 writeFileSync(".qa/bench/intro-profile.json",JSON.stringify(result));
}catch(e){console.error(e);process.exitCode=1}
finally{await browser.close();process.exit(process.exitCode||0)}
