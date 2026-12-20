// Optional QA dependencies installed separately under .qa/bench.
import lighthouse from "../.qa/bench/node_modules/lighthouse/core/index.js";
import desktop from "../.qa/bench/node_modules/lighthouse/core/config/desktop-config.js";
import {launch} from "../.qa/bench/node_modules/chrome-launcher/dist/index.js";
import {writeFileSync} from "node:fs";
import "./serve.mjs";
const chrome=await launch({chromeFlags:["--headless=new","--no-first-run"]});
const results={};
try{
 for(const mode of ["mobile","desktop"]){
  const runs=[];
  for(let i=0;i<Number(process.argv[3]||5);i++){
   const {lhr}=await lighthouse("http://localhost:"+process.argv[2]+"/",{port:chrome.port,onlyCategories:["performance","accessibility"],logLevel:"error"},mode==="desktop"?desktop:undefined);
   const metric=id=>lhr.audits[id].numericValue;
   const row=[lhr.categories.performance.score*100,lhr.categories.accessibility.score*100,metric("largest-contentful-paint"),metric("cumulative-layout-shift"),metric("total-blocking-time")];
   console.log(mode,i,row);
   if(i===0)console.log(lhr.categories.accessibility.auditRefs.filter(a=>lhr.audits[a.id].score===0).map(a=>[a.id,lhr.audits[a.id].details.items[0]?.node?.selector]));
   runs.push(row);
   writeFileSync(".qa/bench/"+mode+i+".json",JSON.stringify(lhr));
  }
  results[mode]={runs,median:runs[0].map((_,j)=>runs.map(r=>r[j]).sort((a,b)=>a-b)[Math.floor(runs.length/2)])};
 }
 writeFileSync(".qa/bench/results.json",JSON.stringify(results,null,2));
}catch(e){console.error(e);process.exitCode=1}finally{await chrome.kill();process.exit(process.exitCode||0)}
