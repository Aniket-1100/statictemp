import {chromium,expect} from "@playwright/test";
import {writeFileSync} from "node:fs";
import "./serve.mjs";

const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL||"chrome"});
const errors=[];
const records=[];
const sizes=[[320,700],[360,740],[375,812],[390,844],[414,896],[430,932],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080],[844,390]];
async function fresh(width,height,options={}){
  const page=await browser.newPage({baseURL:"http://localhost:"+process.argv[2],viewport:{width,height},...options});
  page.setDefaultTimeout(8500);
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text().slice(0,160))});
  page.on("response",r=>{if(r.status()>=400)errors.push(r.url())});
  await page.addInitScript(()=>{
    window.started=0;
    window.starts=0;
    window.frames=[];
    document.addEventListener("animationstart",e=>{
      if(e.animationName!=="film-gate")return;
      window.starts++;
      window.started=e.target.getAnimations().find(a=>a.animationName==="film-gate")?.startTime ?? performance.now();
      requestAnimationFrame(function sample(t){
        if(!document.querySelector(".ident[open]"))return;
        window.frames.push(t);
        requestAnimationFrame(sample);
      });
    });
    document.addEventListener("animationend",e=>{
      if(e.animationName!=="film-gate")return;
      window.duration=e.elapsedTime;
      window.wall=performance.now()-window.started;
    },true);
  });
  return page;
}
async function gone(p){
  await expect(p.locator(".ident")).toHaveCount(0,{timeout:8500});
  await expect(p.locator(".shop-btn")).toBeVisible();
  expect(await p.evaluate(()=>!document.querySelector(":modal") && document.documentElement.scrollWidth<=innerWidth &&
    !document.getAnimations().some(a=>a.animationName==="film-gate"))).toBe(true);
}
try {
 for(const [i,[width,height]] of sizes.entries()){
  const id=["noise","pixel","static","signal"][i%4];
  const p=await fresh(width,height,{hasTouch:width<900,isMobile:width<900});
  await p.goto("/?look="+id);
  await expect(p.locator(".ident-skip")).toBeFocused();
  await p.locator(".shop-btn").evaluate(b=>b.focus());
  await expect(p.locator(".ident-skip")).toBeFocused();
  await expect(p.locator(".ident")).toHaveCount(0,{timeout:8500});
  const timing=await p.evaluate(()=>({seconds:window.duration,ms:Math.round(window.wall),fps:Math.round(window.frames.length*1000/window.wall)}));
  console.log(width,timing);
  expect(timing.seconds).toBe(4.9);
  expect(await p.evaluate(()=>window.starts)).toBe(1);
  records.push({width,height,id,...timing});
  await gone(p);
  await expect(p.locator("html")).toHaveAttribute("data-look",id);
  await p.mouse.wheel(0,3000);
  await p.mouse.wheel(0,-3000);
  await p.reload();
  await expect(p.locator(".ident[open]")).toHaveCount(1);
  if(width!==390 && width!==1280) await p.locator(".ident-skip").click();
  await gone(p);
  expect(await p.evaluate(()=>window.starts)).toBe(1);
  if(width===390 || width===1280) expect(await p.evaluate(()=>window.duration)).toBe(4.9);
  await p.close();
 }
 for(const method of ["Escape","tap","click","change-motion","rotate","refresh","timeout"]){
  const p=await fresh(390,844,{hasTouch:true});
  await p.goto("/?look=signal");
  await expect(p.locator(".ident-skip")).toBeVisible();
  if(method==="Escape")await p.keyboard.press("Escape");
  if(method==="click")await p.locator(".ident-skip").click();
  if(method==="tap")await p.locator(".ident-skip").tap();
  if(method==="change-motion")await p.emulateMedia({reducedMotion:"reduce"});
  if(method==="rotate"){
    for(const viewport of [{width:844,height:390},{width:1024,height:768},{width:320,height:700}]){
      await p.setViewportSize(viewport);
      await p.waitForTimeout(400);
      await expect(p.locator(".ident-skip")).toBeInViewport();
    }
  }
  if(method==="refresh"){
    await p.reload();
    await expect(p.locator(".ident[open]")).toHaveCount(1);
  }
  if(method==="timeout")await p.evaluate(()=>document.querySelector(".ident").getAnimations().forEach(a=>a.cancel()));
  await gone(p);
  if(["rotate","refresh"].includes(method)) expect(await p.evaluate(()=>[window.starts,window.duration])).toEqual([1,4.9]);
  await expect(p.locator("html")).toHaveAttribute("data-look","signal");
  await p.locator(".menu-toggle").focus();
  await expect(p.locator(".menu-toggle")).toBeFocused();
  await p.close();
 }
 const p=await fresh(1280,800);
 await p.goto("/product/noise-oversized-tee/");
 await expect(p.locator(".ident")).toHaveCount(0,{timeout:8500});
 await p.locator(".site-header__logo").click();
 await p.waitForURL("**/");
 await gone(p);
 expect(await p.evaluate(()=>window.starts)).toBe(0);
 await p.goBack();
 await expect(p.locator(".photo")).toBeVisible();
 await p.goForward();
 await gone(p);
 expect(await p.evaluate(()=>window.starts)).toBe(0);
 await p.close();
 for(const options of [{reducedMotion:"reduce"},{javaScriptEnabled:false},{}]){
  const p=await fresh(390,844,options);
  if(!Object.keys(options).length)await p.route("**/_next/**/*.js",r=>r.fulfill({contentType:"application/javascript",body:""}));
  await p.goto("/");
  if(!options.javaScriptEnabled && !Object.keys(options).length)await p.locator(".ident-skip").click();
  await expect(p.locator(".ident[open]")).toHaveCount(0);
  await expect(p.locator(".shop-btn")).toBeVisible();
  await p.close();
 }
 expect(errors).toEqual([]);
 writeFileSync("docs/replay-playback.json",JSON.stringify(records,null,2));
 console.log("Playback, skip, resize, fallback and navigation passed");
}catch(e){console.error(e,errors.slice(0,4));process.exitCode=1}
finally{await browser.close();process.exit(process.exitCode||0)}
