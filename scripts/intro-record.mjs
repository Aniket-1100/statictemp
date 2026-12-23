import { chromium } from "@playwright/test";
import {spawnSync} from "node:child_process";
import {mkdirSync} from "node:fs";
import "./serve.mjs";

// Record the actual visible Chrome surface, then resample the variable
// frame timestamps to a constant frame rate for a portable H.264 review.
const browser=await chromium.launch({channel:"chrome"});
const dest="docs/screens/refined";
mkdirSync(dest,{recursive:true});
try{
 for(const [width,height,mode] of [[1280,800,"desktop"],[390,844,"mobile"]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:mode==="mobile",isMobile:mode==="mobile"});
  const client=await p.context().newCDPSession(p);
  const frames=[];
  client.on("Page.screencastFrame",({data,metadata,sessionId})=>{
    client.send("Page.screencastFrameAck",{sessionId}).catch(()=>{});
    frames.push({time:metadata.timestamp,buf:Buffer.from(data,"base64")});
  });
  await p.addInitScript(()=>{
    addEventListener("animationstart",e=>{
      if(e.animationName==="film-gate")window.filmTime=(performance.timeOrigin+(e.target.getAnimations().find(a=>a.animationName==="film-gate")?.startTime??performance.now()))/1000;
    },true);
  });
  await client.send("Page.startScreencast",{format:"jpeg",quality:91,everyNthFrame:1});
  await p.goto("http://localhost:"+process.argv[2]+"/");
  await p.waitForTimeout(6500);
  await client.send("Page.stopScreencast");
  const start=await p.evaluate(()=>window.filmTime);
  if(!start||frames.length<30)throw new Error("Capture incomplete");
  const stream=[];
  let i=frames.findIndex(f=>f.time>=start);
  for(let n=0;n<180;n++){
    while(i+1<frames.length&&frames[i+1].time<=start+n/30)i++;
    stream.push(frames[i].buf);
  }
  await p.close();
  const result=spawnSync("ffmpeg",["-loglevel","error","-y","-f","image2pipe","-framerate","30","-vcodec","mjpeg","-i","pipe:0","-c:v","libx264","-pix_fmt","yuv420p","-crf","17","-movflags","+faststart",dest+"/"+mode+".mp4"],{input:Buffer.concat(stream),windowsHide:true});
  if(result.status!==0)throw result.error||new Error(result.stderr.toString());
  console.log(mode,frames.length,"captured frames");
 }
}catch(e){console.error(e);process.exitCode=1}
finally{await browser.close();process.exit(process.exitCode||0)}
