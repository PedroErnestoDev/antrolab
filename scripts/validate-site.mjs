import fs from "node:fs";
import path from "node:path";
const ROOT=process.cwd(),BLOG=path.join(ROOT,"blog"),ORIGIN="https://antrolab.com.br";
const slugs=fs.readdirSync(BLOG,{withFileTypes:true}).filter(e=>e.isDirectory()&&fs.existsSync(path.join(BLOG,e.name,"index.html"))).map(e=>e.name);
const sitemap=fs.readFileSync(path.join(ROOT,"sitemap.xml"),"utf8");
const sitemapUrls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const sitemapSet=new Set(sitemapUrls);
if(sitemapSet.size!==sitemapUrls.length)throw new Error("Sitemap contém URLs duplicadas.");
const catalog=JSON.parse(fs.readFileSync(path.join(BLOG,"all-articles.json"),"utf8"));
const catalogUrls=catalog.map(x=>x.url);
if(new Set(catalogUrls).size!==catalogUrls.length)throw new Error("Catálogo contém URLs duplicadas.");
const indexable=[],noindex=[],failures=[];
for(const slug of slugs){
 const html=fs.readFileSync(path.join(BLOG,slug,"index.html"),"utf8");if(html.includes("ANTROLAB-REDIRECT"))continue;
 const robotsTag=html.match(/<meta\b[^>]*name=["']robots["'][^>]*>/i)?.[0]||"";
 const robots=robotsTag.match(/content=["']([^"']+)["']/i)?.[1]||"index,follow";
 const url="/blog/"+slug+"/",absolute=ORIGIN+url;
 const canonicalTag=html.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/i)?.[0]||"";
 const canonical=canonicalTag.match(/href=["']([^"']+)["']/i)?.[1]||"";
 if(canonical&&canonical!==absolute)failures.push("Canonical divergente: "+url);
 if(/noindex/i.test(robots)){
  noindex.push(url);
  if(sitemapSet.has(absolute))failures.push("Noindex presente no sitemap: "+url);
  if(catalogUrls.includes(url))failures.push("Noindex presente no catálogo: "+url);
 }else{
  indexable.push(url);
  if(!sitemapSet.has(absolute))failures.push("Página indexável ausente do sitemap: "+url);
  if(!catalogUrls.includes(url))failures.push("Página indexável ausente do catálogo: "+url);
 }
 const article=html.match(/<article\b[^>]*class=["'][^"']*article-content[^"']*["'][\s\S]*?<\/article>/i)?.[0]||"";
 for(const image of article.matchAll(/<img\b[^>]*>/gi))if(!/\balt=["'][^"']*["']/i.test(image[0]))failures.push("Imagem sem atributo alt: "+url);
}
for(const url of catalogUrls)if(!indexable.includes(url))failures.push("Catálogo contém URL não indexável: "+url);
if(failures.length){console.error(failures.join("\n"));process.exitCode=1}
else console.log(JSON.stringify({articlePages:slugs.length,indexable:indexable.length,noindex:noindex.length,catalogEntries:catalog.length,sitemapUrls:sitemapUrls.length,duplicateSitemapUrls:0},null,2));
