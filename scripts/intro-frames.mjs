import { chromium, expect } from "@playwright/test";
import { mkdirSync } from "node:fs";
import sharp from "sharp";
import "./serve.mjs";

const folder="docs/screens/refined";
mkdirSync(folder,{recursive:true});
const browser=await chromium.launch({channel:"chrome"});
const times=[400,1030,1650,2470,3200,4120,4630,4900,5200];
const errors=[];
try{
 for(const [width,height] of [[1280,800],[390,844],[844,390],[320,700],[360,740],[375,812],[414,896],[430,932],[768,1024],[1024,768],[1440,900],[1920,1080]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:width<900,hasTouch:width<900});
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text().slice(0,180))});
  page.on("response",r=>{if(r.status()>=400)errors.push(r.url())});
  page.setDefaultTimeout(5500);
  await page.goto("http://localhost:"+process.argv[2]+"/",{waitUntil:"domcontentloaded"});
  await expect(page.locator(".ident[open]")).toHaveCount(1,{timeout:1500});
  await page.evaluate(async()=>{
    const d=document.querySelector(".ident");
    for(const a of d.getAnimations({subtree:true}))a.pause();
    await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,600))]);
    await Promise.race([Promise.allSettled(Array.from(d.querySelectorAll("img"),img=>img.decode())),new Promise(r=>setTimeout(r,900))]);
  });
  const tiles=[];
  const w=width>700?400:220,h=Math.round(height*w/width);
  for(const [i,time] of times.entries()){
    await page.evaluate(async t=>{
      const d=document.querySelector(".ident");
      if(t===4900)d.getAnimations().find(a=>a.animationName==="film-gate").finish();
      else if(d)for(const a of d.getAnimations({subtree:true}))a.currentTime=t;
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    },time);
    if(time>=4900)await expect(page.locator(".ident[open]")).toHaveCount(0);
    const file=width+"-"+(time===5200?"final":time)+".png";
    const shot=await page.screenshot([1280,390].includes(width)?{path:folder+"/"+file}:{});
    tiles.push({input:await sharp(shot).resize(w,h).png().toBuffer(),left:(w+2)*(i%3),top:(h+2)*Math.floor(i/3)});
  }
  await sharp({create:{width:(w+2)*3,height:(h+2)*3,channels:3,background:"#777"}}).composite(tiles).png().toFile(folder+"/proof-"+width+".png");
  await page.close();
  console.log(width,errors.slice(0,2));
 }
 expect(errors).toEqual([]);
}catch(e){console.error(e);process.exitCode=1}
finally{await browser.close();process.exit(process.exitCode||0)}
