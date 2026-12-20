// Run with the Firebase Hosting emulator on port 5000.
import {readdirSync} from "node:fs";
import {strict as assert} from "node:assert";
import {chromium} from "@playwright/test";

const root="http://127.0.0.1:5000";
const files=readdirSync("out",{recursive:true}).map(f=>f.replaceAll("\\","/"));
const pages=files.filter(f=>f.endsWith("index.html")&&!f.startsWith("_")&&!f.startsWith("404"));
for(const file of pages){
 const path="/"+file.slice(0,-10);
 const r=await fetch(root+path);
 assert.equal(r.status,200,path);
 assert.match(await r.text(),/id="main"/,path);
}
assert.equal((await fetch(root+"/no-such-piece/")).status,404);
const staticJs=files.find(f=>f.startsWith("_next/static/")&&f.endsWith(".js"));
assert.match((await fetch(root+"/"+staticJs)).headers.get("cache-control"),/immutable/);
const browser=await chromium.launch({channel:"chrome"});
try{
 const page=await browser.newPage();
 const failures=[];
 page.on("response",r=>{if(r.status()>=400)failures.push(r.url())});
 page.on("pageerror",e=>failures.push(e.message));
 await page.goto(root+"/shop/");
 await page.locator(".contact-strip a").nth(1).click();
 await page.locator('.exposure[data-look="pixel"]').waitFor({timeout:6000});
 await page.locator(".film-tools a").first().click();
 await page.locator(".photo").waitFor({timeout:6000});
 assert.deepEqual(failures,[]);
 console.log(pages.length+" pages, custom 404, immutable assets and shop to lookbook to product passed");
}finally{await browser.close()}
