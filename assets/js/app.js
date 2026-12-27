(() => {
"use strict";
const LANG=(()=>{const m=location.pathname.match(/^\/(en|es|zh)(?:\/|$)/);return m?m[1]:"pt"})();
const LOCALE={pt:"pt-BR",en:"en",es:"es",zh:"zh-Hans"}[LANG];
const langPrefix=p=>LANG==="pt"?p:"/"+LANG+(p.startsWith("/")?p:"/"+p);
const localeCodes = {pt: "pt-br", en: "en", es: "es", zh: "zh-hans"};
const alternatePages = new Map();
for (const link of document.querySelectorAll('link[rel="alternate"][hreflang]')) {
  const url = new URL(link.href);
  if (url.origin === location.origin) alternatePages.set(link.hreflang.toLowerCase(), url.pathname);
}
const pagePath = location.pathname.replace(/^\/(en|es|zh)(?=\/|$)/, "") || "/";
const langUrl = lang => {
  if (lang === LANG) return location.pathname + location.search + location.hash;
  const alternate = alternatePages.get(localeCodes[lang]);
  if (alternate) return alternate + location.search;
  const fallback = pagePath.startsWith("/blog/") ? "/blog/" : "/";
  return (lang === "pt" ? "" : "/" + lang) + fallback;
};
const I18N={
pt:{nav:["Início","Ferramentas","Blog","Sobre","Contato"],searchPlaceholder:"Buscar artigos...",searchLabel:"Buscar artigos",cta:"Explorar ferramentas",themeDark:"Ativar tema escuro",themeLight:"Ativar tema claro",menuOpen:"Abrir menu",menuClose:"Fechar menu",footerTagline:"Ferramentas digitais, guias de games e conteúdo de tecnologia em um só lugar.",footerExplore:"Explorar",footerInfo:"Informações",footerTools:"Todas as ferramentas",footerGames:"AntroLab Games e guias",footerAbout:"Sobre o AntroLab",footerContact:"Contato",footerPrivacy:"Privacidade",footerTerms:"Termos de uso",footerCookies:"Cookies",footerRights:"Todos os direitos reservados.",footerMotto:"Ferramentas úteis. Sem complicação.",tools:[{name:"Compressor de imagens",desc:"Reduza o tamanho de JPG, PNG e WebP mantendo o formato original."},{name:"Conversor de imagens",desc:"Converta imagens entre PNG, JPEG e WebP."},{name:"Redimensionador de imagens",desc:"Altere largura e altura com proporção preservada."},{name:"PNG para WebP",desc:"Converta arquivos PNG para WebP com qualidade ajustável."},{name:"JPG para PNG",desc:"Converta imagens JPEG para PNG diretamente no navegador."},{name:"Gerador de QR Code",desc:"Crie códigos QR para links, textos e informações."},{name:"Contador de palavras",desc:"Conte palavras, caracteres, frases e parágrafos em tempo real."},{name:"Formatador de texto",desc:"Ajuste maiúsculas, minúsculas, espaços e linhas."}]},
en:{nav:["Home","Tools","Blog","About","Contact"],searchPlaceholder:"Search articles...",searchLabel:"Search articles",cta:"Explore tools",themeDark:"Enable dark theme",themeLight:"Enable light theme",menuOpen:"Open menu",menuClose:"Close menu",footerTagline:"Digital tools, game guides and tech content in one place.",footerExplore:"Explore",footerInfo:"Information",footerTools:"All tools",footerGames:"AntroLab Games and guides",footerAbout:"About AntroLab",footerContact:"Contact",footerPrivacy:"Privacy",footerTerms:"Terms of use",footerCookies:"Cookies",footerRights:"All rights reserved.",footerMotto:"Useful tools. No hassle.",tools:[{name:"Image compressor",desc:"Reduce the size of JPG, PNG and WebP files while keeping the original format."},{name:"Image converter",desc:"Convert images between PNG, JPEG and WebP."},{name:"Image resizer",desc:"Change width and height while preserving the aspect ratio."},{name:"PNG to WebP",desc:"Convert PNG files to WebP with adjustable quality."},{name:"JPG to PNG",desc:"Convert JPEG images to PNG right in your browser."},{name:"QR Code generator",desc:"Create QR codes for links, texts and information."},{name:"Word counter",desc:"Count words, characters, sentences and paragraphs in real time."},{name:"Text formatter",desc:"Adjust uppercase, lowercase, spaces and lines."}]},
es:{nav:["Inicio","Herramientas","Blog","Sobre","Contacto"],searchPlaceholder:"Buscar artículos...",searchLabel:"Buscar artículos",cta:"Explorar herramientas",themeDark:"Activar tema oscuro",themeLight:"Activar tema claro",menuOpen:"Abrir menú",menuClose:"Cerrar menú",footerTagline:"Herramientas digitales, guías de juegos y contenido de tecnología en un solo lugar.",footerExplore:"Explorar",footerInfo:"Información",footerTools:"Todas las herramientas",footerGames:"AntroLab Games y guías",footerAbout:"Sobre AntroLab",footerContact:"Contacto",footerPrivacy:"Privacidad",footerTerms:"Términos de uso",footerCookies:"Cookies",footerRights:"Todos los derechos reservados.",footerMotto:"Herramientas útiles. Sin complicaciones.",tools:[{name:"Compresor de imágenes",desc:"Reduce el tamaño de JPG, PNG y WebP manteniendo el formato original."},{name:"Conversor de imágenes",desc:"Convierte imágenes entre PNG, JPEG y WebP."},{name:"Redimensionador de imágenes",desc:"Cambia el ancho y la altura conservando la proporción."},{name:"PNG a WebP",desc:"Convierte archivos PNG a WebP con calidad ajustable."},{name:"JPG a PNG",desc:"Convierte imágenes JPEG a PNG directamente en el navegador."},{name:"Generador de códigos QR",desc:"Crea códigos QR para enlaces, textos e información."},{name:"Contador de palabras",desc:"Cuenta palabras, caracteres, frases y párrafos en tiempo real."},{name:"Formateador de texto",desc:"Ajusta mayúsculas, minúsculas, espacios y líneas."}]},
zh:{nav:["首页","工具","博客","关于","联系"],searchPlaceholder:"搜索文章...",searchLabel:"搜索文章",cta:"探索工具",themeDark:"启用深色主题",themeLight:"启用浅色主题",menuOpen:"打开菜单",menuClose:"关闭菜单",footerTagline:"数字工具、游戏指南和科技内容尽在一处。",footerExplore:"探索",footerInfo:"信息",footerTools:"所有工具",footerGames:"AntroLab 游戏与指南",footerAbout:"关于 AntroLab",footerContact:"联系",footerPrivacy:"隐私",footerTerms:"使用条款",footerCookies:"Cookie",footerRights:"版权所有。",footerMotto:"实用工具，简单易用。",tools:[{name:"图片压缩器",desc:"在保持原始格式的同时减小 JPG、PNG 和 WebP 文件的大小。"},{name:"图片转换器",desc:"在 PNG、JPEG 和 WebP 之间转换图片。"},{name:"图片尺寸调整器",desc:"在保持比例的同时更改宽度和高度。"},{name:"PNG 转 WebP",desc:"将 PNG 文件转换为 WebP，质量可调。"},{name:"JPG 转 PNG",desc:"直接在浏览器中将 JPEG 图片转换为 PNG。"},{name:"二维码生成器",desc:"为链接、文本和信息创建二维码。"},{name:"字数统计器",desc:"实时统计单词、字符、句子和段落。"},{name:"文本格式化工具",desc:"调整大小写、空格和换行。"}]}
};
const T=I18N[LANG];
const UI={
pt:{free:"Grátis · Sem cadastro",read:"Ler artigo",article:"Artigo",none:"Nenhuma ferramenta encontrada",tryAgain:"Tente outra palavra ou escolha uma categoria diferente.",one:"ferramenta encontrada",many:"ferramentas encontradas"},
en:{free:"Free · No sign-up",read:"Read article",article:"Article",none:"No tools found",tryAgain:"Try another search term or choose a different category.",one:"tool found",many:"tools found"},
es:{free:"Gratis · Sin registro",read:"Leer artículo",article:"Artículo",none:"No se encontraron herramientas",tryAgain:"Prueba otra palabra o elige una categoría diferente.",one:"herramienta encontrada",many:"herramientas encontradas"},
zh:{free:"免费 · 无需注册",read:"阅读文章",article:"文章",none:"未找到工具",tryAgain:"请尝试其他关键词或选择其他类别。",one:"个工具",many:"个工具"}
}[LANG];const FRIENDLY_PAGE_URLS={"/contato.html":"/contato/","/cookies.html":"/cookies/","/ferramentas.html":"/ferramentas/","/privacidade.html":"/privacidade/","/sobre.html":"/sobre/","/termos.html":"/termos/","/ferramentas/compressor-imagem.html":"/ferramentas/compressor-imagem/","/ferramentas/contador-palavras.html":"/ferramentas/contador-palavras/","/ferramentas/conversor-imagem.html":"/ferramentas/conversor-imagem/","/ferramentas/formatador-texto.html":"/ferramentas/formatador-texto/","/ferramentas/jpg-png.html":"/ferramentas/jpg-png/","/ferramentas/pdf.html":"/ferramentas/pdf/","/ferramentas/png-webp.html":"/ferramentas/png-webp/","/ferramentas/qr-code.html":"/ferramentas/qr-code/","/ferramentas/redimensionador.html":"/ferramentas/redimensionador/"};document.querySelectorAll("a[href]").forEach(a=>{try{const u=new URL(a.getAttribute("href"),location.origin);const target=FRIENDLY_PAGE_URLS[u.pathname];if(target)a.setAttribute("href",target+u.search+u.hash)}catch{}});

const blogPath=location.pathname;
let blogSlug="";
if(blogPath.startsWith("/blog/")){
 blogSlug=blogPath.slice(6);
 if(blogSlug.endsWith("/"))blogSlug=blogSlug.slice(0,-1);
}
const articleCanonical = "https://antrolab.com.br/blog/" + blogSlug + "/";
if (blogSlug && !blogSlug.includes("/") && document.querySelector('link[rel="canonical"]')?.href === articleCanonical) {
 document.querySelectorAll('script[type="application/ld+json"]').forEach(node=>{
  try{const data=JSON.parse(node.textContent);const fix=value=>{
   if(Array.isArray(value))value.forEach(fix);
   else if(value&&typeof value==="object")Object.keys(value).forEach(key=>{
    if(typeof value[key]==="string"&&value[key]==="https://antrolab.com.br/blog/"+blogSlug+".html")value[key]=articleCanonical;
    else fix(value[key]);
   });
  };fix(data);node.textContent=JSON.stringify(data);
  }catch(error){console.warn("[AntroLab SEO] JSON-LD não pôde ser normalizado",error)}
 });
}

const TOOLS_PT=[
{name:"Compressor de imagens",desc:"Reduza o tamanho de JPG, PNG e WebP mantendo o formato original.",icon:"images",category:"Imagens",url:"/ferramentas/compressor-imagem/",tags:"compressão otimização jpg png webp"},
{name:"Conversor de imagens",desc:"Converta imagens entre PNG, JPEG e WebP.",icon:"repeat-2",category:"Imagens",url:"/ferramentas/conversor-imagem/",tags:"conversor formato imagem"},
{name:"Redimensionador de imagens",desc:"Altere largura e altura com proporção preservada.",icon:"scaling",category:"Imagens",url:"/ferramentas/redimensionador/",tags:"resize tamanho dimensões"},
{name:"PNG para WebP",desc:"Converta arquivos PNG para WebP com qualidade ajustável.",icon:"file-image",category:"Imagens",url:"/ferramentas/png-webp/",tags:"png webp converter"},
{name:"JPG para PNG",desc:"Converta imagens JPEG para PNG diretamente no navegador.",icon:"file-image",category:"Imagens",url:"/ferramentas/jpg-png/",tags:"jpg jpeg png converter"},
{name:"Gerador de QR Code",desc:"Crie códigos QR para links, textos e informações.",icon:"qr-code",category:"Utilidades",url:"/ferramentas/qr-code/",tags:"qr code link"},
{name:"Contador de palavras",desc:"Conte palavras, caracteres, frases e parágrafos em tempo real.",icon:"text-cursor-input",category:"Texto",url:"/ferramentas/contador-palavras/",tags:"palavras caracteres texto"},
{name:"Formatador de texto",desc:"Ajuste maiúsculas, minúsculas, espaços e linhas.",icon:"type",category:"Texto",url:"/ferramentas/formatador-texto/",tags:"formatar texto maiuscula minuscula"}
];
const TOOLS=TOOLS_PT.map((t,i)=>LANG==="pt"?t:{...t,url:langPrefix(t.url),name:T.tools[i].name,desc:T.tools[i].desc});
const safe=(key,fallback)=>{try{return localStorage.getItem(key)||fallback}catch{return fallback}};
const write=(key,value)=>{try{localStorage.setItem(key,value)}catch{}};
const iconRefresh=()=>{if(window.lucide?.createIcons)window.lucide.createIcons()};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const header=document.querySelector("#site-header");
const langLinks=["pt","en","es","zh"].map(l=>'<a href="'+esc(langUrl(l))+'"'+(l===LANG?' aria-current="true"':"")+'>'+({pt:"PT",en:"EN",es:"ES",zh:"中文"})[l]+"</a>").join(" | ");
if(header){header.innerHTML='<header class="site-header"><div class="wrap nav"><a class="brand" href="'+langPrefix("/")+'" aria-label="AntroLab"><span class="brand-mark">A<span>.</span></span> antrolab</a><nav class="nav-links" id="nav-links" aria-label="'+({pt:"Navegação principal",en:"Main navigation",es:"Navegación principal",zh:"主导航"})[LANG]+'"><a href="'+langPrefix("/")+'">'+T.nav[0]+'</a><a href="'+langPrefix("/ferramentas/")+'">'+T.nav[1]+'</a><a href="'+langPrefix("/blog/")+'">'+T.nav[2]+'</a><a href="'+langPrefix("/sobre/")+'">'+T.nav[3]+'</a><a href="'+langPrefix("/contato/")+'">'+T.nav[4]+'</a><div class="lang-switcher lang-switcher-menu" aria-label="Language">'+langLinks+'</div></nav><nav class="lang-switcher" aria-label="Language">'+langLinks+'</nav><div class="nav-actions"><form class="header-search" id="header-search" data-site-search role="search" action="'+langPrefix("/blog/")+'" method="get"><input type="search" name="q" placeholder="'+T.searchPlaceholder+'" aria-label="'+T.searchLabel+'" autocomplete="off"><button type="submit" aria-label="'+T.searchLabel+'"><i data-lucide="search"></i></button></form><a class="nav-cta" href="'+langPrefix("/ferramentas/")+'">'+T.cta+'</a><button class="theme-toggle" id="theme-toggle" type="button" aria-label="'+(safe("antrolab-theme","dark")==="dark"?T.themeLight:T.themeDark)+'"><i data-lucide="moon"></i></button><button class="menu-toggle" id="menu-toggle" type="button" aria-label="'+T.menuOpen+'" aria-expanded="false"><i data-lucide="menu"></i></button></div></div></header>';
const current=location.pathname;header.querySelectorAll(".nav-links a").forEach(a=>{if(a.getAttribute("href")===current||(current.startsWith(langPrefix("/ferramentas/"))&&a.getAttribute("href")===langPrefix("/ferramentas/")))a.setAttribute("aria-current","page")})}
const footer=document.querySelector("#site-footer");
if(footer)footer.innerHTML='<footer class="site-footer"><div class="wrap"><div class="footer-top"><div class="footer-brand"><a class="brand" href="'+langPrefix("/")+'"><span class="brand-mark">A<span>.</span></span> antrolab</a><p>'+T.footerTagline+'</p></div><div class="footer-links"><div><b>'+T.footerExplore+'</b><a href="'+langPrefix("/ferramentas/")+'">'+T.footerTools+'</a><a href="'+langPrefix("/blog/")+'">'+T.footerGames+'</a><a href="'+langPrefix("/sobre/")+'">'+T.footerAbout+'</a><a href="'+langPrefix("/contato/")+'">'+T.footerContact+'</a></div><div><b>'+T.footerInfo+'</b><a href="'+langPrefix("/privacidade/")+'">'+T.footerPrivacy+'</a><a href="'+langPrefix("/termos/")+'">'+T.footerTerms+'</a><a href="'+langPrefix("/cookies/")+'">'+T.footerCookies+'</a></div></div></div><div class="footer-bottom"><span>© '+new Date().getFullYear()+' AntroLab. '+T.footerRights+'</span><span>'+T.footerMotto+'</span></div></div></footer>';
document.documentElement.dataset.theme=safe("antrolab-theme","dark");
document.querySelector("#theme-toggle")?.addEventListener("click",()=>{const next=document.documentElement.dataset.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=next;write("antrolab-theme",next);const b=document.querySelector("#theme-toggle");if(b)b.setAttribute("aria-label",next==="dark"?T.themeLight:T.themeDark);iconRefresh()});
const closeMenu=()=>{const nav=document.querySelector("#nav-links"),btn=document.querySelector("#menu-toggle");nav?.classList.remove("open");btn?.setAttribute("aria-expanded","false");btn?.setAttribute("aria-label",T.menuOpen)};document.querySelector("#menu-toggle")?.addEventListener("click",()=>{const nav=document.querySelector("#nav-links"),btn=document.querySelector("#menu-toggle");const open=nav?.classList.toggle("open");btn?.setAttribute("aria-expanded",String(Boolean(open)));btn?.setAttribute("aria-label",open?T.menuClose:T.menuOpen)});document.querySelectorAll("#nav-links a").forEach(a=>a.addEventListener("click",closeMenu));document.addEventListener("keydown",e=>{if(e.key==="Escape")closeMenu()});
const isCompactSearch=()=>window.matchMedia("(max-width: 1024px)").matches;
document.querySelectorAll("form[data-site-search]").forEach(form=>{
 const input=form.querySelector("input[name=q]"),submitBtn=form.querySelector("button[type=submit]");
 form.addEventListener("submit",e=>{e.preventDefault();const q=(input?.value||"").trim();if(!q){if(form.classList.contains("header-search")&&isCompactSearch()){document.querySelector("#nav-links")?.classList.remove("open");form.classList.add("expanded")}input?.focus();return}location.href=langPrefix("/blog/")+"?q="+encodeURIComponent(q)});
 submitBtn?.addEventListener("click",e=>{if(form.classList.contains("header-search")&&isCompactSearch()&&!form.classList.contains("expanded")&&!(input?.value||"").trim()){e.preventDefault();document.querySelector("#nav-links")?.classList.remove("open");form.classList.add("expanded");input?.focus()}});
 input?.addEventListener("keydown",e=>{if(e.key==="Escape"){form.classList.remove("expanded");input.blur()}});
});
// Recent articles are rendered at publication time.
function card(t){return '<a class="tool-card" href="'+t.url+'"><span class="card-arrow"><i data-lucide="arrow-up-right"></i></span><span class="tool-icon"><i data-lucide="'+t.icon+'"></i></span><h3>'+t.name+'</h3><p>'+t.desc+'</p><span class="tool-card-meta"><i data-lucide="check-circle-2"></i> '+UI.free+'</span></a>'}
const featured=document.querySelector("#featured-tools");if(featured)featured.innerHTML=TOOLS.slice(0,6).map(card).join("");
const catalog=document.querySelector("#tool-catalog");
function renderCatalog(){if(!catalog)return;const q=(document.querySelector("#tool-search")?.value||"").trim().toLocaleLowerCase(LOCALE);const cat=document.querySelector(".filter-btn.active")?.dataset.category||"Todas";const list=TOOLS.filter(t=>(cat==="Todas"||t.category===cat)&&(t.name+" "+t.desc+" "+t.tags).toLocaleLowerCase(LOCALE).includes(q));catalog.innerHTML=list.length?list.map(card).join(""):'<div class="empty-state"><strong>'+UI.none+'</strong>'+UI.tryAgain+'</div>';const count=document.querySelector("#catalog-count");if(count)count.textContent=list.length+" "+(list.length===1?UI.one:UI.many);iconRefresh()}
renderCatalog();document.querySelector("#tool-search")?.addEventListener("input",renderCatalog);document.querySelectorAll(".filter-btn").forEach(b=>b.addEventListener("click",()=>{document.querySelector(".filter-btn.active")?.classList.remove("active");b.classList.add("active");renderCatalog()}));
document.querySelectorAll("[data-tool]").forEach(el=>el.addEventListener("click",()=>{try{const key=el.dataset.tool,history=JSON.parse(safe("antrolab-history","[]"));write("antrolab-history",JSON.stringify([key,...history.filter(x=>x!==key)].slice(0,10)))}catch{}}));
function toast(msg){let n=document.querySelector(".toast");if(!n){n=document.createElement("div");n.className="toast";n.setAttribute("role","status");n.setAttribute("aria-live","polite");document.body.append(n)}n.textContent=msg;clearTimeout(window.__antrolabToast);window.__antrolabToast=setTimeout(()=>n.remove(),3200)}
const CONSENT_KEY="antrolab-analytics-consent",ADS_CONSENT_KEY="antrolab-ads-consent";
function loadAnalytics(){if(window.__antrolabAnalyticsLoaded)return;window.__antrolabAnalyticsLoaded=true;window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};window.gtag("js",new Date());window.gtag("config","G-6QDWRHEDKF",{page_location:location.origin+location.pathname+safeCampaign(),page_referrer:cleanReferrer()});const s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id=G-6QDWRHEDKF";document.head.append(s)}
function adsAllowed(){
 const body=document.querySelector(".article-content");
 if(body && [...body.querySelectorAll(":scope > p")].map(p=>p.textContent.trim()).join(" ").length<800)return false;
 if(document.querySelector("[data-tool]") || pagePath.startsWith("/ferramentas/") && pagePath!=="/ferramentas/")return false;
 if(pagePath.startsWith("/arquivo/"))return false;
 const path = pagePath.replace(/\/index\.html$/, "/").replace(/\/+$/, "/");
 const normalizedPath = path.endsWith("/") || path.endsWith(".html") ? path : path + "/";
 const blockedByRobots = [...document.querySelectorAll("meta[name][content]")].some(meta =>
  meta.name.toLowerCase() === "robots" && /(?:^|[\s,])(?:noindex|none)(?:[\s,]|$)/i.test(meta.content)
 );
 const excluded=new Set(["/sobre/","/contato/","/privacidade/","/cookies/","/termos/","/404.html"]);
 const heading=document.querySelector("main h1")?.textContent||"";
 return !blockedByRobots && !excluded.has(normalizedPath) && !/página não foi encontrada|página não encontrada/i.test(heading);
}
function makeAdSlot(kind){const slot=document.createElement("aside");slot.className="ad-slot";slot.dataset.adKind=kind;slot.setAttribute("aria-label","Publicidade");slot.innerHTML='<span class="ad-label">Publicidade</span><div class="ad-content"></div>';return slot}
function prepareAdSlots(){
 if(!adsAllowed())return;
 const hasSlot=kind=>document.querySelector('[data-ad-kind="'+kind+'"]');
 if(document.querySelector("#featured-tools")){
  const anchor=document.querySelector(".trust-strip");
  if(anchor&&!hasSlot("leaderboard"))anchor.after(makeAdSlot("leaderboard"));
  return;
 }
 if(document.querySelector("#tool-catalog")){
  const anchor=document.querySelector(".catalog-controls");
  if(anchor&&!hasSlot("native"))anchor.before(makeAdSlot("native"));
  return;
 }
 if(document.querySelector("[data-tool]")){
  const anchor=document.querySelector(".tool-workspace");
  if(anchor&&!hasSlot("rectangle"))anchor.after(makeAdSlot("rectangle"));
  return;
 }
 const main=document.querySelector("main");
 if(!main)return;
 const article=main.querySelector(".article-content");
 if(article){
  const paragraphs=[...article.querySelectorAll(":scope > p")];
  if(!hasSlot("rectangle")){
   const anchor=paragraphs.length>=2?paragraphs[1]:article.firstElementChild;
   if(anchor)anchor.after(makeAdSlot("rectangle"));
   else article.append(makeAdSlot("rectangle"));
  }
  // A second in-article placement is reserved for genuinely long guides.
  // This avoids adding another ad to short posts or interrupting every section.
  if(paragraphs.length>=10&&article.textContent.trim().length>=5000&&!article.querySelector('[data-ad-placement="mid-article"]')){
   const anchor=paragraphs[Math.min(8,paragraphs.length-1)];
   const slot=makeAdSlot("rectangle");
   slot.dataset.adPlacement="mid-article";
   if(anchor)anchor.after(slot);
  }
  return;
 }
 const anchor=main.querySelector(".page-hero")||main.firstElementChild;
 if(anchor&&!hasSlot("rectangle"))anchor.after(makeAdSlot("rectangle"));
 else if(!hasSlot("rectangle")){
  const footer=document.querySelector("#site-footer");
  if(footer)footer.before(makeAdSlot("rectangle"));
 }
}
function appendAdScript(src,container,async=true){return new Promise((resolve,reject)=>{const s=document.createElement("script");let settled=false;const finish=(error)=>{if(settled)return;settled=true;clearTimeout(timer);s.onload=null;s.onerror=null;if(error){s.remove();reject(error)}else resolve(s)};const timer=setTimeout(()=>finish(new Error("Tempo esgotado ao carregar anúncio: "+src)),15000);s.src=src;s.async=async;s.setAttribute("data-cfasync","false");s.onload=()=>finish();s.onerror=()=>finish(new Error("Falha ao carregar anúncio: "+src));container.append(s)})}
function showAdError(slot){slot.dataset.enabled="false"}
async function loadIframeAd(target,{key,height,width}){const options=document.createElement("script");options.textContent="window.atOptions = "+JSON.stringify({key,format:"iframe",height,width,params:{}})+";";target.append(options);return appendAdScript("https://bauval.org/22/"+key,target,false)}
async function loadAds(){if(!adsAllowed()||window.__antrolabAdsLoading||window.__antrolabAdsLoaded)return;window.__antrolabAdsLoading=true;prepareAdSlots();const slots=[...document.querySelectorAll(".ad-slot")];const tasks=slots.map(async slot=>{if(slot.dataset.loaded==="true"||slot.dataset.loading==="true")return;const target=slot.querySelector(".ad-content");if(!target)return;slot.dataset.enabled="true";slot.dataset.loading="true";slot.querySelector(".ad-error")?.remove();slot.dataset.adError="false";try{if(slot.dataset.adKind==="native"){target.id="container-bd66deb3de0d53db0";await appendAdScript("https://bauval.org/21/bd4504a95cb4c70bd66deb3de0d53db0",target,true)}else if(slot.dataset.adKind==="rectangle"){await loadIframeAd(target,{key:"6764fe749db049f75a1761b1a7223cd8",height:250,width:300})}else if(slot.dataset.adKind==="leaderboard"){const mobile=window.matchMedia("(max-width: 760px)").matches;if(mobile)await loadIframeAd(target,{key:"6764fe749db049f75a1761b1a7223cd8",height:250,width:300});else await loadIframeAd(target,{key:"8d2522e9c4af6cef77ec4e422b507b50",height:90,width:728})}slot.dataset.loaded="true"}catch(error){console.error("[AntroLab Ads]",error);showAdError(slot)}finally{slot.dataset.loading="false"}});
await Promise.allSettled(tasks);window.__antrolabAdsLoaded=slots.length>0&&slots.every(slot=>slot.dataset.loaded==="true");window.__antrolabAdsLoading=false}

function safeCampaign(){
 const clean=new URLSearchParams();
 for(const [k,v] of new URLSearchParams(location.search))
  if(/^utm_(source|medium|campaign|content|term)$|^(gclid|gbraid|wbraid)$/.test(k))clean.set(k,v);
 return clean.size?"?"+clean:"";
}
function cleanReferrer(){
 try{const ref=new URL(document.referrer);return ref.origin+ref.pathname}catch{return ""}
}
function track(event,fields={}){
 if(!window["ga-disable-G-6QDWRHEDKF"] && window.__antrolabAnalyticsLoaded && typeof window.gtag==="function")
  window.gtag("event",event,{...fields,language:LANG});
}
const consentText={
 pt:["Preferências de cookies","Escolha se permite estatísticas com o Google Analytics e publicidade da Adsterra. Você pode mudar sua escolha no rodapé.","Somente necessários","Só estatísticas","Só anúncios","Aceitar tudo"],
 en:["Cookie settings","Choose whether to allow Google Analytics statistics and Adsterra ads. Change your choices in the footer.","Essential only","Statistics only","Ads only","Accept all"],
 es:["Preferencias de cookies","Elige si permites estadísticas de Google Analytics y anuncios de Adsterra. Puedes cambiar tu elección en el pie de página.","Solo necesarias","Solo estadísticas","Solo anuncios","Aceptar todo"],
 zh:["Cookie 设置","选择是否允许 Google Analytics 统计和 Adsterra 广告。可在页脚更改设置。","仅必要项","仅统计","仅广告","全部接受"]
}[LANG];
function showConsent(manage=false){
 const analytics=safe(CONSENT_KEY,null),ads=safe(ADS_CONSENT_KEY,null);
 if(!manage){
  if(analytics==="accepted")loadAnalytics();
  if(ads==="accepted")loadAds();
  if(analytics!==null&&ads!==null)return;
 }
 const existing=document.querySelector("#cookie-consent");
 if(existing){existing.querySelector("button").focus();return}
 document.querySelector("#lang-banner")?.remove();
 const banner=document.createElement("section");
 banner.id="cookie-consent";banner.className="cookie-consent";
 banner.setAttribute("aria-label",consentText[0]);
 banner.innerHTML='<div><strong>'+consentText[0]+'</strong><p>'+consentText[1]+'</p><a href="'+langPrefix("/privacidade/")+'">'+T.footerPrivacy+'</a> · <a href="'+langPrefix("/cookies/")+'">'+T.footerCookies+'</a></div><div class="cookie-actions"></div>';
 for(const [i,id] of ["reject","analytics","ads","accept"].entries()){
  const b=document.createElement("button");
  b.type="button";b.id="cookie-"+id;b.className="button button-outline";b.textContent=consentText[i+2];
  b.onclick=()=>{
   const a=!!(i&1),d=!!(i&2);
   write(CONSENT_KEY,a?"accepted":"rejected");write(ADS_CONSENT_KEY,d?"accepted":"rejected");
   banner.remove();
   if(!a){
    window["ga-disable-G-6QDWRHEDKF"]=true;
    for(const cookie of document.cookie.split(";")){
     const name=cookie.trim().split("=")[0];
     if(/^_ga(?:_|$)/.test(name))for(const domain of ["","; Domain=antrolab.com.br","; Domain="+location.hostname])
      document.cookie=name+"=; Max-Age=0; Path=/"+domain;
    }
   }else{window["ga-disable-G-6QDWRHEDKF"]=false;loadAnalytics()}
   if(!d&&document.querySelector(".ad-slot[data-enabled]")){location.reload();return}
   if(d)loadAds();
   if(manage)document.querySelector(".cookie-settings")?.focus();
  };
  banner.lastElementChild.append(b);
 }
 document.body.append(banner);
 if(manage)banner.querySelector("button").focus();
}
function manageConsent(){showConsent(true)}
const footerBottom=document.querySelector(".footer-bottom");
if(footerBottom){
 const b=document.createElement("button");b.type="button";b.className="cookie-settings";b.textContent=consentText[0];b.onclick=manageConsent;footerBottom.append(b);
}
document.addEventListener("click",e=>{
 const link=e.target.closest("a");if(!link)return;
 if(link.closest(".lang-switcher"))track("language_changed",{target_language:link.textContent});
 if(link.closest(".related-articles"))track("related_article_click",{target_path:link.pathname});
 if(link.relList.contains("sponsored"))track("affiliate_click",{partner:link.hostname});
});
document.addEventListener("submit",e=>{if(e.target.matches("[data-site-search]")&&e.target.querySelector("input")?.value.trim())track("site_search")});
const article=document.querySelector(".article-content");
if(article?.lastElementChild && "IntersectionObserver" in window){
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(x=>x.isIntersecting)&&window.__antrolabAnalyticsLoaded){
   track("article_end_view");observer.disconnect();
  }
 });
 observer.observe(article.lastElementChild);
}
const LANG_BANNER_KEY="antrolab-lang-banner-dismissed";
const LANG_BANNER_TEXT={en:{text:"This page is also available in English.",cta:"Switch to English",close:"Close"},es:{text:"Esta página también está disponible en español.",cta:"Cambiar a español",close:"Cerrar"},zh:{text:"此页面也有中文版本。",cta:"切换到中文",close:"关闭"}};
function showLangBanner(){
 if(LANG!=="pt")return;
 try{if(localStorage.getItem(LANG_BANNER_KEY))return}catch{}
 if(/googlebot|bingbot|OAI-SearchBot|ChatGPT-User|GPTBot|PerplexityBot|ClaudeBot|CCBot|Applebot|facebookexternalhit|Twitterbot|LinkedInBot|DuckDuckBot|YandexBot|Baiduspider|Sogou/i.test(navigator.userAgent||""))return;
 const navLang=(navigator.language||"").toLowerCase();
 const target=navLang.startsWith("en")?"en":navLang.startsWith("es")?"es":navLang.startsWith("zh")?"zh":null;
 if(!target)return;
 const url = alternatePages.get(localeCodes[target]);
 if (!url || document.querySelector("#cookie-consent")) return;
 const t=LANG_BANNER_TEXT[target];const banner=document.createElement("section");banner.id="lang-banner";banner.className="cookie-consent";banner.setAttribute("role","region");banner.setAttribute("aria-label",t.cta);banner.innerHTML='<div><strong>'+esc(t.text)+'</strong></div><div class="cookie-actions"><a class="button button-primary" href="'+esc(url)+'">'+esc(t.cta)+'</a><button type="button" class="button button-outline" id="lang-banner-close" aria-label="'+esc(t.close)+'">\u2715</button></div>';document.body.append(banner);banner.querySelector("#lang-banner-close").addEventListener("click",()=>{try{localStorage.setItem(LANG_BANNER_KEY,"1")}catch{}banner.remove()});
}
if(document.querySelector(".article-content")){const bar=document.createElement("div");bar.id="reading-progress";bar.setAttribute("aria-hidden","true");document.body.append(bar);const updateProgress=()=>{const h=document.documentElement;const max=h.scrollHeight-h.clientHeight;bar.style.width=(max>0?Math.min(100,Math.max(0,h.scrollTop/max*100)):0)+"%" };addEventListener("scroll",updateProgress,{passive:true});addEventListener("resize",updateProgress);updateProgress()}
prepareAdSlots();window.AntroLab={track,TOOLS,toast,icons:iconRefresh,manageConsent};showConsent();showLangBanner();iconRefresh();
})();