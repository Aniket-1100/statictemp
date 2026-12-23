import {chromium,firefox,webkit,expect} from "@playwright/test";
import "./serve.mjs";

const name=process.argv[3]||"chrome";
const engine=({firefox,webkit})[name]||chromium;
const browser=await engine.launch(engine===chromium?{channel:name}:{});
const baseURL=process.env.TEST_URL||"http://localhost:"+process.argv[2];
const errors=[];
try {
  const page=await browser.newPage({baseURL,viewport:{width:390,height:844},hasTouch:true,
    isMobile:engine!==firefox,deviceScaleFactor:2});
  page.setDefaultTimeout(15000);
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error") errors.push(m.text().slice(0,180))});
  page.on("response",r=>{if(r.status()>=400)errors.push(r.url())});
  await page.addInitScript(()=>{
    window.cues=[];
    document.addEventListener("animationend",e=>window.cues.push(e.animationName),true);
  });
  const stress=name==="chrome"&&!process.env.TEST_URL;
  if(stress){
    const client=await page.context().newCDPSession(page);
    await client.send("Emulation.setCPUThrottlingRate",{rate:4});
    await client.send("Network.enable");
    await client.send("Network.emulateNetworkConditions",{offline:false,latency:120,downloadThroughput:300000,uploadThroughput:120000});
  }
  await page.goto("/?look=signal",{waitUntil:stress?"commit":"domcontentloaded"});
  const film=page.locator(".ident[open]");
  await film.waitFor();
  const position=()=>film.evaluate(d=>d.getAnimations().find(a=>a.animationName==="film-gate")?.currentTime??0);
  await expect.poll(position,{timeout:12000,intervals:[100,150,200]}).toBeGreaterThan(850);
  // Simulate mobile backgrounding even where headless tabs stay visible.
  const hide=value=>page.evaluate(hidden=>{
    Object.defineProperty(document,"hidden",{configurable:true,value:hidden});
    document.dispatchEvent(new Event("visibilitychange"));
  },value);
  await hide(true);
  await film.evaluate(async d=>{
    const gate=d.getAnimations().find(a=>a.animationName==="film-gate");
    await gate.ready;
    if(gate.playState!=="paused") throw Error("Timeline did not pause");
  });
  const before=await position();
  await page.waitForTimeout(stress?5200:600);
  expect(Math.abs(await position()-before)).toBeLessThan(100);
  await hide(false);
  await page.setViewportSize({width:844,height:390});
  await expect.poll(position,{timeout:12000,intervals:[100,150,200]}).toBeGreaterThan(2300);
  await page.setViewportSize({width:390,height:844});
  await film.waitFor({state:"detached"});
  const cues=await page.evaluate(()=>window.cues);
  for(const key of ["trace-line","mark-lock","signal-in","reel-fold","impact","film-gate"])expect(cues).toContain(key);
  expect(cues.filter(k=>k==="shot-open")).toHaveLength(2);
  await expect(page.locator('[data-model-layer="signal"] img')).toBeVisible();
  await page.reload();
  await expect(film).toBeVisible();
  await page.locator(".ident-skip").tap();
  await film.waitFor({state:"detached"});
  await page.goto("/shop/");
  const sort=page.getByLabel("Sort products");
  await sort.selectOption("low");
  const first=()=>page.locator(".products li").first().innerText();
  const low=await first();
  await sort.selectOption("high");
  await expect.poll(first).not.toBe(low);
  await page.goto("/product/noise-oversized-tee/");
  await page.reload();
  await page.getByRole("button",{name:/02 \/ Detail/}).click();
  await page.getByRole("button",{name:/01 \/ Look/}).click();
  await page.getByRole("button",{name:"M",exact:true}).click();
  await page.getByRole("button",{name:"Add to bag +",exact:true}).click();
  await page.goto("/bag/");
  await expect(page.locator(".bag-line")).toHaveCount(1);
  await expect(page.getByText(/Online checkout is unavailable/)).toBeVisible();
  await expect(page.locator("a[download]")).toHaveAttribute("download","static-bag.txt");
  expect(errors).toEqual([]);
  console.log(name,browser.version(),{stress,baseURL},"continuity, sorting, product reload, gallery and demo bag passed");
} catch(e) {
  console.error(e,errors.slice(0,5));
  process.exitCode=1;
} finally {await browser.close();process.exit(process.exitCode||0)}
