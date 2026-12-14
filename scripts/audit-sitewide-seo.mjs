import fs from "node:fs";
import path from "node:path";
const origin = "https://antrolab.com.br";
const walk = dir => fs.readdirSync(dir,{withFileTypes:true}).flatMap(e => {
  if (e.name.startsWith(".") || e.name === "node_modules") return [];
  const p = path.join(dir,e.name);
  return e.isDirectory() ? walk(p) : e.name === "index.html" ? [p] : [];
});
const attr = (tag,key) => { for (const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) if(m[1].toLowerCase()===key.toLowerCase()) return m[2]??m[3]; return ""; };
const pages = new Map();
const issues = [];
const add = (type,url,detail="") => issues.push({type,url,detail});
const sitemap = new Set([...fs.readFileSync("sitemap.xml","utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]));
for(const file of walk(".")){
 const url = origin + "/" + file.replaceAll(path.sep,"/").replace(/index\.html$/,"");
 const html = fs.readFileSync(file,"utf8");
 const tags = html.match(/<(?:meta|link)\b[^>]*>/gi)||[];
 const meta = key => attr(tags.find(t=>attr(t,"name").toLowerCase()===key)||"","content");
 const canonical = tags.filter(t=>attr(t,"rel").toLowerCase()==="canonical").map(t=>attr(t,"href"));
 const alternates = tags.filter(t=>attr(t,"rel").toLowerCase()==="alternate"&&attr(t,"hreflang")).map(t=>({lang:attr(t,"hreflang"),href:attr(t,"href")}));
 const excluded = /noindex/i.test(meta("robots")) || html.includes("ANTROLAB-REDIRECT");
 pages.set(url,{excluded,alternates,canonical});
 if(excluded){if(sitemap.has(url))add("excluded-in-sitemap",url);continue;}
 if(canonical.length!==1||canonical[0]!==url)add("canonical",url,canonical.join(", "));
 if(!sitemap.has(url))add("missing-sitemap",url);
 if(!html.match(/<title\b[^>]*>\s*[^<]+<\/title>/i))add("missing-title",url);
 if(!meta("description").trim())add("missing-description",url);
 if((html.match(/<h1\b[^>]*>/gi)||[]).length!==1)add("h1-count",url);
 for(const tag of html.match(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi)||[]){
  try{JSON.parse(tag.replace(/^<script[^>]*>/i,"").replace(/<\/script>$/i,""));}catch{add("invalid-jsonld",url);}
 }
}
for(const [url,page] of pages){
 if(page.excluded)continue;
 for(const a of page.alternates){
  const target=pages.get(a.href);
  if(!target||target.excluded){add("hreflang-target",url,a.href);continue;}
  if(!target.alternates.some(b=>b.href===url))add("hreflang-reciprocity",url,a.href);
 }
}
for(const url of sitemap)if(!pages.has(url))add("sitemap-target-review",url);
const summary={pages:pages.size,indexable:[...pages.values()].filter(p=>!p.excluded).length,issues:issues.reduce((a,i)=>(a[i.type]=(a[i.type]||0)+1,a),{})};
console.log(JSON.stringify(summary,null,2));
console.log("SEO_ISSUES="+JSON.stringify(issues));
fs.mkdirSync("reports",{recursive:true});
fs.writeFileSync("reports/sitewide-seo-audit.json",JSON.stringify({summary,issues},null,2)+"\n");
if (issues.length > 0) process.exitCode = 1;
