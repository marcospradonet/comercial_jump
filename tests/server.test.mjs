import test from "node:test";
import assert from "node:assert/strict";
import {spawn} from "node:child_process";
import {mkdtempSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import net from "node:net";
async function freePort(){return await new Promise((resolve,reject)=>{const s=net.createServer();s.listen(0,"127.0.0.1",()=>{const p=s.address().port;s.close(()=>resolve(p))});s.on("error",reject)})}
test("SQLite seed, forecast, dashboard and PATCH persist between requests",async()=>{
const dir=mkdtempSync(join(tmpdir(),"jump-test-")),port=await freePort();
const child=spawn(process.execPath,["server.mjs"],{cwd:process.cwd(),env:{...process.env,PORT:String(port),DB_PATH:join(dir,"test.sqlite")},stdio:"ignore"});
const base="http://127.0.0.1:"+port;
try{
 let ready=false;for(let i=0;i<60;i++){try{if((await fetch(base+"/api/health")).ok){ready=true;break}}catch{} await new Promise(r=>setTimeout(r,100))}
 assert.equal(ready,true,"server ready");
 const a=await (await fetch(base+"/api/accounts")).json();assert.equal(a.length,40);
 const d=await (await fetch(base+"/api/dashboard")).json();assert.ok(Math.abs(d.total-60)<1e-9);
 assert.equal(d.regions.find(x=>x.uf==="DF").count,16);
 assert.ok(Math.abs(d.targets[0].value-7)<1e-9);
 const patched=await fetch(base+"/api/accounts/"+a[0].id,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({stage:"Proposta",prob:55})});assert.equal(patched.status,200);assert.equal((await patched.json()).prob,55);
 const bad=await fetch(base+"/api/accounts/"+a[0].id,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({value:-1})});assert.equal(bad.status,400);
 const page=await fetch(base+"/");assert.equal(page.status,200);assert.match(await page.text(),/Comercial/);
}finally{child.kill();rmSync(dir,{recursive:true,force:true})}
});
