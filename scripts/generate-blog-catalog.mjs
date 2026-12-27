import fs from "node:fs";
import path from "node:path";
import { generateSitemap } from "./generate-sitemap.mjs";

const root = process.cwd();
const blogDir = path.join(root, "blog");
const origin = "https://antrolab.com.br";

const readJson = (name) => {
  const file = path.join(blogDir, name);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : [];
};
const curated = new Map(
  [...readJson("artigos.json"), ...readJson("games-catalog.json")].map((item) => [item.url, item])
);
const decode = (value = "") => value
  .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
  .replace(/\s+/g, " ").trim();
const meta = (html, name) => {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = [
    new RegExp('<meta\\s+name="' + escaped + '"\\s+content="([^"]*)"', "i"),
    new RegExp('<meta\\s+property="' + escaped + '"\\s+content="([^"]*)"', "i")
  ];
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match) return decode(match[1]);
  }
  return "";
};
const stripTags = (value = "") => decode(value.replace(/<[^>]*>/g, " "));
const attr = (tag, name) => { const match = tag.match(new RegExp("\\b" + name + "\\s*=\\s*(['\"])(.*?)\\1", "i")); return match ? decode(match[2]) : ""; };
const categoryAliases = new Map([["TECNOLOGIA","Tecnologia"],["Texto e escrita","Texto"],["Formatos de imagem","Imagens"],["Arquivos e organização","Arquivos e produtividade"],["Redes e privacidade","Privacidade e segurança"],["Privacidade e segurança digital","Privacidade e segurança"],["Desenvolvimento","Desenvolvimento web"],["Desenvolvimento e segurança","Desenvolvimento web"],["Celulares e privacidade","Privacidade e segurança"],["Hardware e games","Hardware e PC"]]);
const normalizeCategory = value => categoryAliases.get(value) || value;
const getImage = (html,title) => { const article=html.match(/<article\b[^>]*class=["'][^"']*article-content[^"']*["'][\s\S]*?<\/article>/i)?.[0]||html; const tag=article.match(/<img\b[^>]*>/i)?.[0]; if(!tag)return null; const src=attr(tag,"src")||attr(tag,"data-src")||attr(tag,"data-lazy-src"); if(!src||/^data:image\/svg\+xml/i.test(src))return null; return {image:src,imageAlt:attr(tag,"alt")||title}; };
const getText = (html, pattern) => {
  const match = html.match(pattern);
  return match ? stripTags(match[1]) : "";
};
const publishedAt = (html) => {
  const structured = html.match(/"datePublished"\s*:\s*"([^"]+)"/i);
  if (structured) {
    const parsed = new Date(structured[1]);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10);
  }
  const visible = html.match(/Publicado em\s*(\d{2})\/(\d{2})\/(\d{4})/i);
  if (visible) return `${visible[3]}-${visible[2]}-${visible[1]}`;
  return "";
};
const classify = (slug, title, html) => {
  const articleContent = html.match(/<article\b[^>]*class=["'][^"']*article-content[^"']*["'][\s\S]*?<\/article>/i)?.[0] || html;
  const visible = articleContent
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&").replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ");
  const text = (slug + " " + title + " " + visible.slice(0, 5000)).toLowerCase();
  const game = /\b(ark|gta|playstation|\bps[456]\b|xbox|minecraft|fortnite|nintendo|pc gamer|steam|the sims|valorant|counter-strike)\b/.test(text);
  const franchise = slug.startsWith("hollow-knight-silksong-") ? "Hollow Knight"
    : slug.startsWith("street-fighter-6-") ? "Street Fighter"
    : /ark/.test(text) ? "ARK"
    : /gta/.test(text) ? "GTA"
    : /playstation|\bps[456]\b/.test(text) ? "PlayStation"
    : /xbox/.test(text) ? "Xbox"
    : /minecraft/.test(text) ? "Minecraft"
    : /fortnite/.test(text) ? "Fortnite"
    : /nintendo/.test(text) ? "Nintendo"
    : "";
  let category = game ? "Games" : "";
  if (!category) {
    const eyebrow = getText(html, /<span class="eyebrow">([\s\S]*?)<\/span>/i);
    const candidate = eyebrow.split(/[\/·]/)[0].trim();
    if (candidate && !/antrolab|conhecimento/i.test(candidate)) category = candidate;
  }
  if (!category) {
    const topic = (slug + " " + title).toLowerCase();
    category = /pdf|documento/.test(topic) ? "PDF e documentos"
      : /qr.?code/.test(topic) ? "QR Code"
      : /privacidade|politica-de-privacidade|seguranca-digital|gerenciador-de-senhas|backup/.test(topic) ? "Privacidade e segurança"
      : /desenvolvimento|javascript|html|css|api|programa|c[oó]digo/.test(topic) ? "Desenvolvimento web"
      : /imagem|foto|webp|jpg|png|avif/.test(topic) ? "Imagens"
      : "Tecnologia";
  }
  const platforms = [];
  if (game) {
    for (const [pattern, label] of [
      [/\bpc\b|computador|windows/, "PC"],
      [/playstation|\bps[456]\b/, "PlayStation"],
      [/xbox/, "Xbox"],
      [/nintendo|switch/, "Nintendo"]
    ]) if (pattern.test(text)) platforms.push(label);
    if (!platforms.length) platforms.push("PC", "PlayStation", "Xbox");
  }
  const contentType = /tutorial|passo a passo|como fazer|como criar|como configurar/.test(text) ? "Tutorial"
    : /comparativo|vs\b|diferenças|qual escolher/.test(text) ? "Comparativo"
    : /guia|estratégia|dicas/.test(text) ? "Guia"
    : "Artigo";
  return { category, franchise, platform: platforms, contentType };
};

const slugs = fs.readdirSync(blogDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(blogDir, entry.name, "index.html")))
  .map((entry) => entry.name)
  .sort((a, b) => a.localeCompare(b, "pt-BR"));

const articles = [];
for (const slug of slugs) {
  const html = fs.readFileSync(path.join(blogDir, slug, "index.html"), "utf8");
  if (html.includes("ANTROLAB-REDIRECT")) continue; // pagina de redirecionamento: fora do catalogo
  if (meta(html, "robots").toLowerCase().includes("noindex")) continue;
  const url = `/blog/${slug}/`;
  const saved = curated.get(url) || {};
  const title = saved.title || getText(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i) || getText(html, /<title>([\s\S]*?)<\/title>/i).replace(/\\s*\\|\\s*AntroLab(?: Games)?$/i, "") || meta(html, "og:title") || slug.replace(/-/g, " ");
  const description = saved.description || meta(html, "description") || meta(html, "og:description");
  const inferred = classify(slug, title, html);
  const image = getImage(html, title);
  articles.push({
    url, title, description,
    publishedAt: publishedAt(html) || saved.publishedAt || "",
    category: normalizeCategory(saved.category || inferred.category),
    ...(saved.franchise || inferred.franchise ? { franchise: saved.franchise || inferred.franchise } : {}),
    ...(saved.platform?.length || inferred.platform.length ? { platform: saved.platform?.length ? saved.platform : inferred.platform } : {}),
    contentType: saved.contentType || inferred.contentType,
    tags: saved.tags || "",
    ...(image ? image : {})
  });
}
const categoryNames=new Map(articles.filter(x=>x.category&&x.category!==x.category.toUpperCase()).map(x=>[x.category.toLowerCase(),x.category]));
for(const item of articles){
 item.category=categoryNames.get(item.category?.toLowerCase())||item.category;
 if(item.franchise==="GTA"&&!/gta|grand theft auto/i.test(item.title))delete item.franchise;
 if(item.url.startsWith("/blog/007-first-light-"))item.franchise="James Bond";
 if(item.url==="/blog/ananta-lancamento-15-janeiro-2027-gratis-pre-registro/")Object.assign(item,{franchise:"ANANTA",platform:["PC","PlayStation","iOS","Android"],contentType:"Notícia"});
}
fs.writeFileSync(path.join(blogDir, "all-articles.json"), JSON.stringify(articles) + "\n");
const escapeHtml = (value = "") => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const recent = [...articles].sort((a,b)=>(Date.parse(b.publishedAt||"")||0)-(Date.parse(a.publishedAt||"")||0)||a.title.localeCompare(b.title,"pt-BR")).slice(0,20);
const recentUrls = new Set(recent.map(item=>item.url));
const alphabetical = articles.filter(item=>!recentUrls.has(item.url)).sort((a,b)=>a.title.localeCompare(b.title,"pt-BR")).slice(0,24);
const renderCard = item => {
  const cover = item.image ? '<img class="blog-card-cover" src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.imageAlt || item.title) + '" loading="lazy" decoding="async">' : "";
  const classes = item.image ? "blog-card has-cover" : "blog-card";
  return '<a class="' + classes + '" href="' + escapeHtml(item.url) + '">' + cover
    + '<span class="eyebrow">' + escapeHtml([item.franchise || item.category, item.contentType || "artigo"].filter(Boolean).join(" · ")) + '</span>'
    + '<h2>' + escapeHtml(item.title) + '</h2><p>' + escapeHtml(item.description || "") + '</p><span class="blog-read">Ler artigo ↗</span></a>';
};
const blogIndexPath = path.join(blogDir, "index.html");
let blogIndex = fs.readFileSync(blogIndexPath, "utf8");
blogIndex = blogIndex.replace(/(<div class="blog-grid" id="blog-featured"[^>]*>)[\s\S]*?(<\/div>)/i, "$1" + recent.map(renderCard).join("") + "$2");
blogIndex = blogIndex.replace(/(<div class="blog-grid" id="blog-results"[^>]*>)[\s\S]*?(<\/div>)/i, "$1" + alphabetical.map(renderCard).join("") + "$2");
blogIndex = blogIndex.replace("Carregando artigos...", "Artigos disponíveis no catálogo. Use a pesquisa e os filtros para refinar a lista.");
fs.writeFileSync(blogIndexPath, blogIndex);
console.log(JSON.stringify({articles:articles.length,staticFeatured:recent.length,staticAlphabetical:alphabetical.length,articlesWithCover:articles.filter(item=>item.image).length,catalogBytes:Buffer.byteLength(JSON.stringify(articles))},null,2));

// Mantém o sitemap completo e atualizado (pt-BR + traduções) a cada
// regeneração do catálogo. O workflow curate-blog.yml commita o
// sitemap.xml junto (git add -A); o workflow generate-blog-catalog.yml
// commita só o catálogo, então o sitemap gerado ali aparece no próximo
// push com curadoria.
generateSitemap();
await import("./publish-static.mjs");
