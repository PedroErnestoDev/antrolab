import fs from "node:fs";
const origin="https://antrolab.com.br";
const escape=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const write=(path,html)=>{fs.mkdirSync(path.slice(0,path.lastIndexOf("/"))||".",{recursive:true});fs.writeFileSync(path,html)};
let map=fs.readFileSync("sitemap.xml","utf8").replace(/^.*<loc>https:\/\/antrolab\.com\.br\/(?:en\/|es\/|zh\/)?arquivo\/\d+\/<\/loc>.*\n/gm,"");
const extra=[];
for(const [dir,lang,label,more] of [["","pt-BR","Arquivo de artigos","Ler artigo"],["en/","en","Article archive","Read article"],["es/","es","Archivo de artículos","Leer artículo"],["zh/","zh-Hans","文章归档","阅读文章"]]){
 const base="/"+dir;
 const items=JSON.parse(fs.readFileSync(dir+"blog/all-articles.json","utf8"));
 const newest=items.sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt)||a.title.localeCompare(b.title,lang));
 const cards=newest.slice(0,6).map(a=>'<a class="blog-card has-cover" href="'+escape(a.url)+'">'+(a.image?'<img class="blog-card-cover" width="1200" height="675" loading="lazy" decoding="async" src="'+escape(a.image)+'" alt="">':'')+'<span class="eyebrow">'+escape(a.category)+'</span><h2>'+escape(a.title)+'</h2><p>'+escape(a.description)+'</p><time datetime="'+escape(a.publishedAt)+'">'+escape(a.publishedAt)+'</time><span class="blog-read">'+more+' ↗</span></a>').join("");
 const home=dir+"index.html";
 const html=fs.readFileSync(home,"utf8").replace(/(id="latest-articles-section") hidden/,"$1").replace(/<p[^>]*id="latest-status"[^>]*>.*?<\/p>/s,"").replace(/(<div[^>]*id="latest-articles"[^>]*>).*?<\/div>/s,(_,open)=>open+cards+"</div>");
 fs.writeFileSync(home,html);
 const pageSize=60,pages=Math.ceil(items.length/pageSize);
 const link=i=>base+"arquivo/"+i+"/";
 const blog=dir+"blog/index.html";
 const nav='<p class="archive-link"><a href="'+link(1)+'">'+label+' →</a></p>';
 fs.writeFileSync(blog,fs.readFileSync(blog,"utf8").replace(/<p class="archive-link">.*?<\/p>/g,"").replace("</main>",nav+"</main>"));
 for(let i=1;i<=pages;i++){
  const list=items.slice((i-1)*pageSize,i*pageSize);
  const title=label+" · "+i+" | AntroLab";
  const links=Array.from({length:pages},(_,j)=>'<a '+(j+1===i?'aria-current="page" ':'')+'href="'+link(j+1)+'">'+(j+1)+'</a>').join(" ");
  const url=origin+link(i);
  extra.push("  <url><loc>"+url+"</loc></url>");
  write(link(i).slice(1)+"index.html",`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${escape(label+" "+i+" — "+list[0].title)}"><link rel="canonical" href="${url}"><link rel="stylesheet" href="/assets/css/styles.css"><script defer src="https://unpkg.com/lucide@0.468.0"></script><script defer src="/assets/js/app.js"></script></head><body><div id="site-header"></div><main class="wrap section content-prose"><a href="${base}blog/">← Blog</a><h1>${title}</h1><ul>${list.map(a=>'<li><a href="'+escape(a.url)+'">'+escape(a.title)+'</a></li>').join("\n")}</ul><nav class="blog-pagination">${links}</nav></main><div id="site-footer"></div></body></html>`);
 }
}
fs.writeFileSync("sitemap.xml",map.replace("</urlset>",extra.join("\n")+"\n</urlset>"));
