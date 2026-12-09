(()=>{"use strict";
const root=document.querySelector("[data-blog-app]");if(!root)return;
const $=s=>root.querySelector(s),q=$("#blog-search"),c=$("#blog-category"),f=$("#blog-franchise"),p=$("#blog-platform"),t=$("#blog-type"),o=$("#blog-sort"),featured=$("#blog-featured"),grid=$("#blog-results"),nav=$("#blog-pagination"),status=$("#blog-status"),clear=$("#blog-clear");
let data=[],page=1;const size=24,featuredCount=20;
const initialQuery=new URLSearchParams(location.search).get("q")||"";
if(initialQuery&&q)q.value=initialQuery;
const norm=s=>(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),coverCache=new Map();
function getCover(article){if(!coverCache.has(article.url)){const task=fetch(article.url,{credentials:"same-origin"}).then(r=>{if(!r.ok)throw Error("article unavailable");return r.text()}).then(html=>{const doc=new DOMParser().parseFromString(html,"text/html");const img=[...doc.querySelectorAll(".article-content img, article .article-content img")].find(node=>{const value=node.getAttribute("src")||node.getAttribute("data-src")||node.getAttribute("data-lazy-src")||node.getAttribute("srcset");return value&&!value.startsWith("data:image/svg+xml")});if(!img)return null;const raw=img.getAttribute("src")||img.getAttribute("data-src")||img.getAttribute("data-lazy-src")||(img.getAttribute("srcset")||"").split(",")[0].trim().split(/\s+/)[0];if(!raw)return null;return{src:new URL(raw,article.url).href,alt:img.getAttribute("alt")||article.title}}).catch(()=>null);coverCache.set(article.url,task)}return coverCache.get(article.url)}
function showCover(article,card,cover){if(!card.isConnected||!cover?.src)return;const img=document.createElement("img");img.className="blog-card-cover";img.src=cover.src;img.alt=cover.alt||article.title;img.loading="lazy";img.decoding="async";card.insertBefore(img,card.firstChild);card.classList.add("has-cover")}
function fill(el,values){[...new Set(values.flat().filter(Boolean))].sort((a,b)=>a.localeCompare(b,"pt-BR")).forEach(v=>{const x=document.createElement("option");x.value=v;x.textContent=v;el.append(x)})}
function dateValue(article){const value=article.publishedAt||article.datePublished||"";const time=Date.parse(value);return Number.isFinite(time)?time:0}
function makeCard(article){const card=document.createElement("a");card.className="blog-card";card.href=article.url;const tag=document.createElement("span");tag.className="eyebrow";tag.textContent=[article.franchise||article.category,article.contentType||"artigo"].filter(Boolean).join(" · ");const h=document.createElement("h2");h.textContent=article.title;const d=document.createElement("p");d.textContent=article.description||"";const meta=document.createElement("p");meta.textContent=(article.platform||[]).join(" · ");const more=document.createElement("span");more.className="blog-read";more.textContent="Ler artigo ↗";card.append(tag,h,d,meta,more);return card}
function render(){
 const term=norm(q.value.trim()),rows=data.filter(a=>(!c.value||a.category===c.value)&&(!f.value||a.franchise===f.value)&&(!p.value||(a.platform||[]).includes(p.value))&&(!t.value||a.contentType===t.value)&&(!term||norm([a.title,a.description,a.tags,a.category,a.franchise,a.contentType,(a.platform||[]).join(" ")].join(" ")).includes(term)));
 const newest=[...rows].sort((a,b)=>dateValue(b)-dateValue(a)||a.title.localeCompare(b.title,"pt-BR")),featuredRows=newest.slice(0,featuredCount),featuredUrls=new Set(featuredRows.map(a=>a.url)),alphabetical=rows.filter(a=>!featuredUrls.has(a.url)).sort((a,b)=>o.value==="za"?b.title.localeCompare(a.title,"pt-BR"):a.title.localeCompare(b.title,"pt-BR"));
 featured.replaceChildren();grid.replaceChildren();
 const featuredCards=featuredRows.map(article=>{const card=makeCard(article);featured.append(card);return{article,card}});
 const pages=Math.max(1,Math.ceil(alphabetical.length/size));page=Math.min(page,pages);
 const pageCards=alphabetical.slice((page-1)*size,page*size).map(article=>{const card=makeCard(article);grid.append(card);return{article,card}});
 const visible=[...featuredCards,...pageCards];Promise.all(visible.map(x=>getCover(x.article))).then(covers=>visible.forEach((x,i)=>showCover(x.article,x.card,covers[i])));
 status.textContent=alphabetical.length+" artigos restantes em ordem alfabética · "+rows.length+" artigos encontrados · página "+page+" de "+pages;
 nav.replaceChildren();const btn=(label,n,disabled,current)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.disabled=disabled;if(current)b.setAttribute("aria-current","page");b.onclick=()=>{page=n;render();root.scrollIntoView({behavior:"smooth",block:"start"})};nav.append(b)};
 btn("Anterior",Math.max(1,page-1),page===1);for(let n=Math.max(1,page-2);n<=Math.min(pages,page+2);n++)btn(String(n),n,false,n===page);btn("Próxima",Math.min(pages,page+1),page===pages)
}
function reset(){page=1;render()}
fetch("/blog/all-articles.json").then(response=>{if(!response.ok)throw Error();return response.json()}).then(articles=>{data=articles;fill(c,data.map(a=>a.category));fill(f,data.map(a=>a.franchise));fill(p,data.map(a=>a.platform||[]));fill(t,data.map(a=>a.contentType));render()}).catch(()=>status.textContent="Não foi possível carregar os artigos. Atualize a página.");
[q,c,f,p,t,o].forEach(el=>el.addEventListener(el===q?"input":"change",reset));
clear.addEventListener("click",()=>{q.value="";[c,f,p,t].forEach(x=>x.value="");o.value="az";reset();q.focus()})
})();