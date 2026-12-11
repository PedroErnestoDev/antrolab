import fs from "node:fs";
import path from "node:path";
const origin="https://antrolab.com.br";
const langs=[["","pt-BR"],["en/","en"],["es/","es"],["zh/","zh-Hans"]];
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.name.startsWith(".")||e.name==="node_modules"?[]:e.isDirectory()?walk(path.join(d,e.name)):e.name==="index.html"?[path.join(d,e.name)]:[]);
const pages=new Map();
for(const file of walk(".")){
 const html=fs.readFileSync(file,"utf8");
 if(html.includes("ANTROLAB-REDIRECT")||/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html))continue;
 pages.set(file.replaceAll(path.sep,"/"),html);
}
let changed=0;
for(const [file,html] of pages){
 const base=file.replace(/^(en|es|zh)\//,"");
 const group=langs.filter(([prefix])=>pages.has(prefix+base));
 if(!group.length)continue;
 const tags=group.length>1?group.map(([prefix,lang])=>'<link rel="alternate" hreflang="'+lang+'" href="'+origin+"/"+prefix+base.replace(/index\.html$/,"")+'">'):[];
 if(group.length>1&&group.some(([p])=>p===""))tags.push('<link rel="alternate" hreflang="x-default" href="'+origin+"/"+base.replace(/index\.html$/,"")+'">');
 const old=html.match(/<link\b[^>]*\bhreflang\s*=[^>]*>/gi)||[];
 // Preserve groups already consistent, regardless of attribute ordering.
 const key=t=>[t.match(/hreflang=["']([^"']+)/i)?.[1],t.match(/href=["']([^"']+)/i)?.[1]].join("|");
 if(old.map(key).sort().join("\n")===tags.map(key).sort().join("\n"))continue;
 // Do not infer alternate slugs; only repair same-path translations.
 if(old.some(t=>{const href=t.match(/href=["']([^"']+)/i)?.[1]||"";return !href.startsWith(origin+"/")||href.slice(origin.length+1).replace(/^(en|es|zh)\//,"")+"index.html"!==base;}))continue;
 const next=html.replace(/<link\b[^>]*\bhreflang\s*=[^>]*>/gi,"").replace(/<\/head>/i,tags.join("")+"</head>");
 if(next!==html){fs.writeFileSync(file,next);changed++;}
}
console.log(JSON.stringify({pages:pages.size,changed}));
