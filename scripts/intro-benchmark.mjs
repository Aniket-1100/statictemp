import lighthouse from "../.qa/bench/node_modules/lighthouse/core/index.js";
import desktop from "../.qa/bench/node_modules/lighthouse/core/config/desktop-config.js";
import {launch} from "../.qa/bench/node_modules/chrome-launcher/dist/index.js";
import puppeteer from "../.qa/bench/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js";
import {writeFileSync} from "node:fs";
import "./serve.mjs";

const chrome=await launch({chromeFlags:["--headless=new","--no-first-run"]});
const url="http://localhost:"+process.argv[2]+"/";
const results={columns:["performance","accessibility","LCP_ms","CLS","TBT_ms"]};
try{
 const browser=await puppeteer.connect({browserURL:"http://localhost:"+chrome.port});
 for(const mode of ["mobile","desktop"]){
  const rows={first:[],repeat:[]};
  for(let i=0;i<Number(process.argv[3]||5);i++){
    const page=await browser.newPage();
    await page.evaluateOnNewDocument(()=>{
      window.filmPlayed=false;
      document.addEventListener("animationstart",e=>{if(e.animationName==="film-gate")window.filmPlayed=true});
    });
    for(const visit of ["first","repeat"]){
      const {lhr}=await lighthouse(url,{port:chrome.port,disableStorageReset:visit==="repeat",onlyCategories:["performance","accessibility"],logLevel:"error"},mode==="desktop"?desktop:undefined,page);
      const played=await page.evaluate(()=>window.filmPlayed);
      if(played!==(visit==="first"))throw new Error("Unexpected intro state for "+visit+" "+played);
      const metric=id=>lhr.audits[id].numericValue;
      const row=[lhr.categories.performance.score*100,lhr.categories.accessibility.score*100,metric("largest-contentful-paint"),metric("cumulative-layout-shift"),metric("total-blocking-time")];
      console.log(mode,i,visit,row);
      if(i===0)console.log(lhr.categories.accessibility.auditRefs.filter(a=>lhr.audits[a.id].score===0).map(a=>a.id));
      rows[visit].push(row);
      writeFileSync(".qa/bench/refined-"+mode+visit+i+".json",JSON.stringify(lhr));
    }
    await page.close();
  }
  for(const [visit,runs] of Object.entries(rows)){
    results[mode+"_"+visit]={runs,median:runs[0].map((_,j)=>runs.map(r=>r[j]).sort((a,b)=>a-b)[Math.floor(runs.length/2)])};
  }
 }
 writeFileSync("docs/refined-lighthouse.json",JSON.stringify(results,null,2));
}catch(e){console.error(e);process.exitCode=1}
finally{await chrome.kill();process.exit(process.exitCode||0)}
