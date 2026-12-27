import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
const origin="https://antrolab.com.br";
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.name.startsWith(".")||e.name==="node_modules"?[]:e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const files=walk("."), known=new Set(files.map(f=>f.replaceAll(path.sep,"/")));
const attr=(tag,key)=>{for(const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g))if(m[1].toLowerCase()===key)return m[2]??m[3]??m[4];return null;};
const strip=s=>s.replace(/<script\b[\s\S]*?<\/script>/gi," ").replace(/<style\b[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim();
const issues=[], maps={title:new Map(),description:new Map(),body:new Map()};
let scanned=0,indexable=0,changed=0;
const add=(type,file,detail="")=>issues.push({type,file,detail});
const exists=p=>known.has(p)||known.has(p.replace(/\/?$/,"/")+"index.html")||p==="";
for(const file of files.filter(f=>f.endsWith(".html"))){
 scanned++;
 let html=fs.readFileSync(file,"utf8");
 const url=origin+"/"+file.replaceAll(path.sep,"/").replace(/index\.html$/,"");
 const meta=key=>attr((html.match(/<meta\b[^>]*>/gi)||[]).find(t=>attr(t,"name")?.toLowerCase()===key)||"","content")||"";
 const excluded=/noindex/i.test(meta("robots"))||html.includes("ANTROLAB-REDIRECT")||path.basename(file)==="404.html";
 if(!excluded){
  indexable++;
  const lang=attr(html.match(/<html\b[^>]*>/i)?.[0]||"","lang")||"";
  if(!lang)add("missing-language",file);
  const title=strip(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]||"");
  const desc=meta("description");
  const article=html.match(/<article\b[^>]*class=["'][^"']*article-content[^"']*["'][\s\S]*?<\/article>/i)?.[0]||"";
  const body=strip(article);
  if(article&&body.length<800)add("short-article-review",file,String(body.length));
  for(const [key,value] of [["title",title],["description",desc],["body",body?crypto.createHash("sha256").update(body).digest("hex"):""]]){
   if(!value)continue;
   const k=lang+"|"+value.toLowerCase();const group=maps[key].get(k)||[];group.push(file);maps[key].set(k,group);
  }
 }
 if(excluded)continue;
 const original=html;
 html=html.replace(/<(?:a|img|script|link|source)\b[^>]*>/gi,tag=>{
  const kind=tag.match(/^<(\w+)/)[1].toLowerCase();
  const key=["a","link"].includes(kind)?"href":"src";
  const raw=attr(tag,key);
  if(kind==="img"&&attr(tag,"alt")===null)add("missing-alt",file,raw||"");
  if(!raw||raw.startsWith("#")||/^(data|blob|mailto|tel|javascript):/i.test(raw))return tag;
  let u;try{u=new URL(raw.replaceAll("&amp;","&"),url);}catch{return tag;}
  if(u.origin!==origin){if(kind==="script"&&/@latest(?:[/?#]|$)/.test(raw))add("unpinned-dependency",file,raw);return tag;}
  let p;try{p=decodeURIComponent(u.pathname).replace(/^\//,"");}catch{return tag;}
  if(exists(p))return tag;
  // Repair only legacy .html links when the exact pretty route exists.
  if(process.argv.includes("--fix")&&kind==="a"&&p.endsWith(".html")&&known.has(p.slice(0,-5)+"/index.html")){
   const fixed="/"+p.slice(0,-5)+"/"+u.search+u.hash;
   add("legacy-link-fixed",file,raw);
   return tag.replace(/(\bhref\s*=\s*)(["'])(.*?)\2/i,(_,a,q)=>a+q+fixed.replaceAll("&","&amp;")+q);
  }
  add(kind==="img"?"missing-local-image":"missing-local-target",file,raw);
  return tag;
 });
 if(html!==original){fs.writeFileSync(file,html);changed++;}
}
for(const [type,map] of Object.entries(maps))for(const group of map.values())if(group.length>1)add("duplicate-"+type,group[0],group.join(", "));
const summary={scanned,indexable,changed,issues:issues.reduce((a,i)=>(a[i.type]=(a[i.type]||0)+1,a),{})};
fs.mkdirSync("reports",{recursive:true});fs.writeFileSync("reports/deep-seo-audit.json",JSON.stringify({summary,issues},null,2)+"\n");
console.log(JSON.stringify(summary,null,2));
console.log("DEEP_SEO_SAMPLE="+JSON.stringify(issues.filter(i=>i.type!=="unpinned-dependency").slice(0,40)));
