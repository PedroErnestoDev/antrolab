import fs from "node:fs";
import path from "node:path";
const root=process.cwd(), blog=path.join(root,"blog"), out=path.join(root,"assets","img","blog-covers");
const esc=s=>String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
const text=s=>String(s||"").replace(/<script\b[\s\S]*?<\/script>/gi," ").replace(/<style\b[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/\s+/g," ").trim();
const files=fs.readdirSync(blog,{withFileTypes:true}).filter(e=>e.isDirectory()).map(e=>path.join(blog,e.name,"index.html")).filter(f=>fs.existsSync(f));
fs.mkdirSync(out,{recursive:true});let generated=0,updated=0,skipped=0;
for(const file of files){
 let html=fs.readFileSync(file,"utf8");
 if(html.includes("ANTROLAB-REDIRECT")||/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html))continue;
 const article=html.match(/<article\b[^>]*class=["'][^"']*article-content[^"']*["'][^>]*>/i);if(!article){skipped++;continue;}
 const slug=path.basename(path.dirname(file));
 const title=text(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]||slug.replace(/-/g," "));
 const eyebrow=text(html.match(/<span\b[^>]*class=["'][^"']*eyebrow[^"']*["'][^>]*>([\s\S]*?)<\/span>/i)?.[1]||"GAMES • TECNOLOGIA");
 const label=eyebrow.slice(0,48), headline=title.slice(0,82), imagePath="/assets/img/blog-covers/"+slug+".svg", disk=path.join(out,slug+".svg");
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675"><title>'+esc(headline)+'</title><defs><linearGradient id="b" x2="1" y2="1"><stop stop-color="#09090c"/><stop offset=".6" stop-color="#15151a"/><stop offset="1" stop-color="#331820"/></linearGradient><radialGradient id="g"><stop stop-color="#ff5968" stop-opacity=".55"/><stop offset="1" stop-color="#ff5968" stop-opacity="0"/></radialGradient><pattern id="p" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M44 0H0V44" fill="none" stroke="#f7f7fa" stroke-opacity=".07"/></pattern></defs><rect width="1200" height="675" fill="url(#b)"/><circle cx="930" cy="270" r="420" fill="url(#g)"/><rect width="1200" height="675" fill="url(#p)"/><path d="M78 92v490" stroke="#ff5968" stroke-width="12"/><text x="120" y="135" fill="#ff6877" font-family="Arial,sans-serif" font-size="25" font-weight="700" letter-spacing="5">'+esc(label.toUpperCase())+'</text><text x="120" y="240" fill="#f7f7fa" font-family="Arial,sans-serif" font-size="26" font-weight="700" letter-spacing="7">ANTROLAB / ARTIGO</text><foreignObject x="118" y="280" width="980" height="235"><div xmlns="http://www.w3.org/1999/xhtml" style="font-family:Arial,sans-serif;color:#f7f7fa;font-size:54px;font-weight:800;line-height:1.12">'+esc(headline)+'</div></foreignObject><text x="120" y="610" fill="#ff9aa4" font-family="Arial,sans-serif" font-size="22" font-weight="700" letter-spacing="7">GAMES • TECNOLOGIA • CULTURA DIGITAL</text><circle cx="1080" cy="570" r="42" fill="none" stroke="#ff5968" stroke-width="3"/><path d="m1060 591 20-42 20 42" fill="none" stroke="#ff5968" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 if(!fs.existsSync(disk)||fs.readFileSync(disk,"utf8")!==svg){fs.writeFileSync(disk,svg);generated++;}
 const figure='<figure class="article-cover"><img src="'+imagePath+'" alt="Capa editorial: '+esc(title)+'" width="1200" height="675" fetchpriority="high" decoding="async"><figcaption>Ilustração editorial original AntroLab.</figcaption></figure>';
 const start=article.index+article[0].length,end=html.indexOf("</article>",start);if(end<0){skipped++;continue;}
 let body=html.slice(start,end);const first=body.match(/<figure\b[^>]*>[\s\S]*?<img\b[^>]*>[\s\S]*?<\/figure>|<img\b[^>]*>/i);
 if(first)body=body.replace(first[0],figure);else body=figure+body;
 html=html.slice(0,start)+body+html.slice(end);
 const absolute="https://antrolab.com.br"+imagePath;
 if(/<meta\b[^>]*property=["']og:image["'][^>]*>/i.test(html))html=html.replace(/<meta\b[^>]*property=["']og:image["'][^>]*>/i,'<meta property="og:image" content="'+absolute+'">');else html=html.replace(/<\/head>/i,'<meta property="og:image" content="'+absolute+'"></head>');
 if(/<meta\b[^>]*name=["']twitter:image["'][^>]*>/i.test(html))html=html.replace(/<meta\b[^>]*name=["']twitter:image["'][^>]*>/i,'<meta name="twitter:image" content="'+absolute+'">');else html=html.replace(/<\/head>/i,'<meta name="twitter:image" content="'+absolute+'"></head>');
 fs.writeFileSync(file,html);updated++;
}
console.log(JSON.stringify({articles:files.length,updated,generated,skipped},null,2));
