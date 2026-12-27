import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const app=fs.readFileSync("assets/js/app.js","utf8");
for(const prefix of ["","/en","/es","/zh"]){
 for(const tool of [true,false]){
  const scripts=[],events={},storage=new Map(),buttons=[];
  const element=()=>({dataset:{},classList:{contains:()=>false},setAttribute(){},append(node){if(node.src)scripts.push(node.src)},addEventListener(){},remove(){},lastElementChild:{append(node){buttons.push(node)}}});
  const doc={querySelectorAll:()=>[],querySelector:s=>s==="[data-tool]"&&tool?element():null,
   createElement:element,documentElement:element(),body:element(),head:element(),cookie:"",addEventListener:(n,f)=>events[n]=f};
  const window={};
  const ctx={document:doc,window,URL,URLSearchParams,location:new URL("https://antrolab.com.br"+prefix+(tool?"/ferramentas/qr-code/":"/")+"?q=private"),navigator:{language:"pt-BR"},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}};
  vm.runInNewContext(app,ctx);
  assert.equal(scripts.length,0);
  assert.equal(buttons.length,4);
  for(const t of window.AntroLab.TOOLS)assert(t.url.startsWith(prefix+"/ferramentas/"));
  buttons[1].onclick();
  assert.equal(storage.get("antrolab-ads-consent"),"rejected");
  assert.equal(scripts.length,1);
  assert(!JSON.stringify(window.dataLayer).includes("private"));
  buttons[3].onclick();
  if(tool)assert(!window.__antrolabAdsLoading);
  buttons[0].onclick();
  const size=window.dataLayer.length;
  window.AntroLab.track("tool_completed");
  assert.equal(window.dataLayer.length,size);
 }
 const home=fs.readFileSync(prefix.slice(1)+(prefix?"/":"")+"index.html","utf8");
 assert.equal(home.split('id="latest-articles"')[1].split("</div>")[0].match(/<a /g)?.length,6);
}
assert(!app.includes("all-articles.json"));
console.log("Consent, analytics events, tool URLs and static highlights verified in four locales");
