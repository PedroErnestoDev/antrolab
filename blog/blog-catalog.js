(()=>{"use strict";
const LANG=(()=>{const m=location.pathname.match(/^\/(en|es|zh)(?:\/|$)/);return m?m[1]:"pt"})();
const LOCALE={pt:"pt-BR",en:"en",es:"es",zh:"zh-Hans"}[LANG];
const UI={pt:{readMore:"Ler artigo ↗",loadError:"Não foi possível carregar os artigos. Atualize a página.",prev:"Anterior",next:"Próxima",status:(a,b,p,m)=>a+" artigos restantes em ordem alfabética · "+b+" artigos encontrados · página "+p+" de "+m},en:{readMore:"Read article ↗",loadError:"Could not load the articles. Refresh the page.",prev:"Previous",next:"Next",status:(a,b,p,m)=>a+" articles remaining in alphabetical order · "+b+" articles found · page "+p+" of "+m},es:{readMore:"Leer artículo ↗",loadError:"No se pudieron cargar los artículos. Actualiza la página.",prev:"Anterior",next:"Siguiente",status:(a,b,p,m)=>a+" artículos restantes en orden alfabético · "+b+" artículos encontrados · página "+p+" de "+m},zh:{readMore:"阅读文章 ↗",loadError:"无法加载文章。请刷新页面。",prev:"上一页",next:"下一页",status:(a,b,p,m)=>"按字母顺序剩余 "+a+" 篇文章 · 找到 "+b+" 篇文章 · 第 "+p+" 页，共 "+m+" 页"}}[LANG];
const root=document.querySelector("[data-blog-app]");if(!root)return;
const $=s=>root.querySelector(s),q=$("#blog-search"),c=$("#blog-category"),f=$("#blog-franchise"),p=$("#blog-platform"),t=$("#blog-type"),o=$("#blog-sort"),featured=$("#blog-featured"),grid=$("#blog-results"),nav=$("#blog-pagination"),status=$("#blog-status"),clear=$("#blog-clear");
const params=new URLSearchParams(location.search);
let data=[],page=Math.max(1,parseInt(params.get("page"),10)||1);const size=24,featuredCount=20;
const initialQuery=new URLSearchParams(location.search).get("q")||"";
if(initialQuery&&q)q.value=initialQuery;
const norm=s=>(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
function fill(el,values){[...new Set(values.flat().filter(Boolean))].sort((a,b)=>a.localeCompare(b,LOCALE)).forEach(v=>{const x=document.createElement("option");x.value=v;x.textContent=v;el.append(x)})}
function dateValue(article){const value=article.publishedAt||article.datePublished||"";const time=Date.parse(value);return Number.isFinite(time)?time:0}
function makeCard(article){const card=document.createElement("a");card.className="blog-card";card.href=article.url;if(article.image){const img=document.createElement("img");img.className="blog-card-cover";img.src=new URL(article.image,location.origin+article.url).href;img.alt=article.imageAlt||article.title;img.width=1200;img.height=675;img.loading="lazy";img.decoding="async";card.append(img);card.classList.add("has-cover")}const tag=document.createElement("span");tag.className="eyebrow";tag.textContent=[article.franchise||article.category,article.contentType||"artigo"].filter(Boolean).join(" · ");const h=document.createElement("h2");h.textContent=article.title;const d=document.createElement("p");d.textContent=article.description||"";const meta=document.createElement("p");meta.textContent=(article.platform||[]).join(" · ");const more=document.createElement("span");more.className="blog-read";more.textContent=UI.readMore;card.append(tag,h,d,meta,more);return card}
function render(){
 const term=norm(q.value.trim()),rows=data.filter(a=>(!c.value||a.category===c.value)&&(!f.value||a.franchise===f.value)&&(!p.value||(a.platform||[]).includes(p.value))&&(!t.value||a.contentType===t.value)&&(!term||norm([a.title,a.description,a.tags,a.category,a.franchise,a.contentType,(a.platform||[]).join(" ")].join(" ")).includes(term)));
 const newest=[...rows].sort((a,b)=>dateValue(b)-dateValue(a)||a.title.localeCompare(b.title,LOCALE)),featuredRows=newest.slice(0,featuredCount),featuredUrls=new Set(featuredRows.map(a=>a.url)),alphabetical=rows.filter(a=>!featuredUrls.has(a.url)).sort((a,b)=>o.value==="za"?b.title.localeCompare(a.title,LOCALE):a.title.localeCompare(b.title,LOCALE));
 featured.replaceChildren();grid.replaceChildren();
 const featuredCards=featuredRows.map(article=>{const card=makeCard(article);featured.append(card);return{article,card}});
 const pages=Math.max(1,Math.ceil(alphabetical.length/size));page=Math.min(page,pages);
 const pageCards=alphabetical.slice((page-1)*size,page*size).map(article=>{const card=makeCard(article);grid.append(card);return{article,card}});

 status.textContent=UI.status(alphabetical.length,rows.length,page,pages);
 nav.replaceChildren();const btn=(label,n,disabled,current)=>{if(disabled)return;
 const b=document.createElement("a");
 const url=new URL(location.href);
 if(n===1)url.searchParams.delete("page");else url.searchParams.set("page",n);
 b.href=url.href;b.textContent=label;if(current)b.setAttribute("aria-current","page");b.onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();history.pushState(null,"",url);page=n;render();grid.scrollIntoView({block:"start"})
 };nav.append(b)};
 btn(UI.prev,Math.max(1,page-1),page===1);for(let n=Math.max(1,page-2);n<=Math.min(pages,page+2);n++)btn(String(n),n,false,n===page);btn(UI.next,Math.min(pages,page+1),page===pages)
}
const filters={q,category:c,franchise:f,platform:p,type:t,sort:o};
function restore(){
 const url=new URL(location.href);
 for(const [name,el] of Object.entries(filters)){
  el.value=url.searchParams.get(name)|| (el===o?"az":"");
  if(el.tagName==="SELECT"&&el.selectedIndex<0)el.selectedIndex=0;
 }
 page=Math.max(1,parseInt(url.searchParams.get("page"),10)||1);
 render();
}
window.addEventListener("popstate",restore);
function reset(){
 const url=new URL(location.href);url.searchParams.delete("page");
 for(const [name,el] of Object.entries(filters)){
  if(el.value&&(el!==o||el.value!=="az"))url.searchParams.set(name,el.value);
  else url.searchParams.delete(name);
 }
 history.replaceState(null,"",url);page=1;render();
}
let delay;

fetch(LANG==="pt"?"/blog/all-articles.json":"/"+LANG+"/blog/all-articles.json").then(response=>{if(!response.ok)throw Error();return response.json()}).then(articles=>{data=articles;fill(c,data.map(a=>a.category));fill(f,data.map(a=>a.franchise));fill(p,data.map(a=>a.platform||[]));fill(t,data.map(a=>a.contentType));restore()}).catch(()=>status.textContent=UI.loadError);
[q,c,f,p,t,o].forEach(el=>el.addEventListener(el===q?"input":"change",()=>{clearTimeout(delay);if(el===q)delay=setTimeout(reset,160);else reset()}));
clear.addEventListener("click",()=>{q.value="";[c,f,p,t].forEach(x=>x.value="");o.value="az";reset();q.focus()})
})();