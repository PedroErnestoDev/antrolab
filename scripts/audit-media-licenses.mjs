import fs from "node:fs";
import path from "node:path";
const ROOT=process.cwd(),BLOG=path.join(ROOT,"blog"),ORIGIN="https://antrolab.com.br",records=new Map();
const attr=(tag,name)=>{const m=tag.match(new RegExp("\\b"+name+"\\s*=\\s*(['\"])(.*?)\\1","i"));return m?m[2]:""};
for(const entry of fs.readdirSync(BLOG,{withFileTypes:true}).filter(e=>e.isDirectory())){
 const file=path.join(BLOG,entry.name,"index.html");if(!fs.existsSync(file))continue;
 const html=fs.readFileSync(file,"utf8");
 for(const match of html.matchAll(/<img\b[^>]*>/gi)){
  const src=attr(match[0],"src")||attr(match[0],"data-src");if(!src||src.startsWith("data:"))continue;
  let host="local";try{host=new URL(src,ORIGIN).hostname}catch{}
  if(host==="antrolab.com.br"||host.endsWith(".antrolab.com.br"))continue;
  const context=html.slice(Math.max(0,match.index-400),Math.min(html.length,match.index+match[0].length+700));
  const evidence=/CC BY(?:-SA)?|Creative Commons|Wikimedia Commons|licença|licence|licensed by|Foto: .*via Wikimedia/i.test(context);
  const kind=/rockstargames\.com$/i.test(host)?"publisher-hosted-game-artwork":/wikimedia\.org$/i.test(host)?"wikimedia-check-attribution":"third-party-license-unknown";
  if(!records.has(src))records.set(src,{src,host,kind,attributionEvidenceInPage:evidence,articles:[]});
  records.get(src).articles.push(entry.name);
 }
}
const items=[...records.values()].map(x=>({...x,articles:[...new Set(x.articles)]})).sort((a,b)=>a.host.localeCompare(b.host)||a.src.localeCompare(b.src));
fs.mkdirSync(path.join(ROOT,"reports"),{recursive:true});
fs.writeFileSync(path.join(ROOT,"reports","media-license-review.json"),JSON.stringify({generatedAt:new Date().toISOString(),uniqueExternalImageSources:items.length,sources:items},null,2)+"\n");
console.log(JSON.stringify({uniqueExternalImageSources:items.length,rockstarHosted:items.filter(x=>x.kind==="publisher-hosted-game-artwork").length,wikimedia:items.filter(x=>x.kind==="wikimedia-check-attribution").length,unknownLicense:items.filter(x=>x.kind==="third-party-license-unknown").length},null,2));
