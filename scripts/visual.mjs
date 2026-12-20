import {chromium} from "@playwright/test";
import {mkdirSync,readdirSync} from "node:fs";
import sharp from "sharp";
import "./serve.mjs";

const phase=process.argv[3] || "after";
const folder="docs/screens/refine/"+phase;
mkdirSync(folder,{recursive:true});
const browser=await chromium.launch({channel:"chrome"});
const page=await browser.newPage({baseURL:"http://localhost:"+process.argv[2],reducedMotion:"reduce",viewport:{width:1280,height:860}});
const paths=readdirSync("out",{recursive:true}).filter(p=>p.endsWith("index.html")&&!p.startsWith("_")&&!p.startsWith("404")).map(p=>"/"+p.replaceAll("\\","/").slice(0,-10));
const errors=[];
page.on("pageerror",e=>errors.push(e.message));
async function check(path){
  await page.goto(path);
  await page.evaluate(()=>document.fonts.ready);
  if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))errors.push([path,page.viewportSize()]);
}
async function sheet(name,items,n,width,height){
 const tiles=[];
 for(const [i,path] of items.entries()){
   await check(path);
   if(path.startsWith("/?look=") && page.viewportSize().width>=768 && page.viewportSize().height>560){
     const gap=await page.evaluate(()=>document.querySelector(".hero__drop").getBoundingClientRect().top-document.querySelector(".word--lost").getBoundingClientRect().bottom);
     if(gap<0)errors.push(["title overlap",page.viewportSize(),path,gap]);
   }
   const file=path.split("?")[0].split("/")[1];
   const keep=["shop","lookbook","about","bag","product","collections","help"].includes(file)&&items===paths;
   await page.waitForTimeout(220);
   await page.evaluate(async()=>{
     const visible=Array.from(document.images).filter(e=>e.getClientRects().length && e.getBoundingClientRect().top<innerHeight);
     await Promise.race([Promise.allSettled(visible.map(e=>e.decode())),new Promise(r=>setTimeout(r,1500))]);
   });
   const data=await page.screenshot(keep?{path:folder+"/"+path.slice(1,-1).replaceAll("/","-")+".png"}:{});
   tiles.push({input:await sharp(data).resize(width,height,{fit:"contain"}).png().toBuffer(),left:(width+2)*(i%n),top:(height+2)*Math.floor(i/n)});
 }
 await sharp({create:{width:(width+2)*n,height:(height+2)*Math.ceil(items.length/n),channels:3,background:"#555"}}).composite(tiles).png().toFile(folder+"/"+name+".png");
}
try{
 await sheet("pages",paths,4,300,202);
 await page.goto("/");
 await page.evaluate(async()=>{for(const e of document.images)e.loading="eager"; await Promise.allSettled(Array.from(document.images,e=>e.decode()));});
 await page.waitForTimeout(800);
 await sharp(await page.screenshot({fullPage:true})).resize(420).png().toFile(folder+"/home.png");
 if(phase==="after"){
  const looks=["noise","pixel","static","signal"];
  for(const width of [320,360,390,430,768,1024,1280,1440,1920,844]){
   const height=width===844?390:width<700?815:930;
   await page.setViewportSize({width,height});
   await sheet("looks-"+width,looks.map(l=>"/?look="+l),4,Math.min(width,370),Math.round(height*Math.min(width,370)/width));
   for(const p of ["/shop/","/lookbook/","/bag/","/help/shipping-returns/","/product/static-henley-wide-denim/"])await check(p);
  }
  await page.setViewportSize({width:390,height:844});
  await sheet("films",looks.map(l=>"/lookbook/?look="+l),4,300,650);
  await sheet("mobile",["/shop/","/bag/","/help/shipping-returns/","/product/noise-oversized-tee/"],4,300,650);
  await page.setViewportSize({width:1024,height:768});
  for(const look of looks){
    for(const path of paths){
      await check(path+"?look="+look);
      if(await page.locator("html").getAttribute("data-look")!==look)errors.push(path+look);
    }
  }
 }
 console.log("Visual checks",errors);
}finally{await browser.close();process.exit(errors.length?1:0)}
