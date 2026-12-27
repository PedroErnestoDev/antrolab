import fs from "node:fs";
import path from "node:path";
import { generateSitemap } from "./generate-sitemap.mjs";

const ROOT = process.cwd();
const BLOG = path.join(ROOT, "blog");
const ORIGIN = "https://antrolab.com.br";
const TODAY = new Date().toISOString().slice(0, 10);
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(BLOG, file), "utf8"));
const writeJson = (file, value) => fs.writeFileSync(path.join(BLOG, file), JSON.stringify(value, null, 2) + "\n");
const strip = (html = "") => html
  .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
  .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
  .replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;|&#160;/gi, " ")
  .replace(/&amp;/gi, "&")
  .replace(/&quot;/gi, '"')
  .replace(/&#39;|&apos;/gi, "'")
  .replace(/&lt;/gi, "<")
  .replace(/&gt;/gi, ">")
  .replace(/\s+/g, " ")
  .trim();
const setMeta = (html, name, content) => {
  const re = new RegExp(`<meta\\s+name=["']${name}["'][^>]*>`, "i");
  const tag = '<meta name="' + name + '" content="' + content + '">';
  return re.test(html) ? html.replace(re, tag) : html.replace(/<\/head>/i, tag + "</head>");
};
const setCanonical = (html, url) => {
  const re = /<link\s+rel=["']canonical["'][^>]*>/i;
  const tag = '<link rel="canonical" href="' + url + '">';
  return re.test(html) ? html.replace(re, tag) : html.replace(/<\/head>/i, tag + "</head>");
};
const duplicateTargets = {
  "ark-ankylosaurus-mineracao-de-metal": "ark-ankylosaurus-farmar-metal",
  "ark-broodmother-equipe-e-megatherium": "ark-como-derrotar-todos-os-chefes",
  "ark-dragon-fogo-e-estrategia-de-sobrevivencia": "ark-como-derrotar-todos-os-chefes",
  "ark-doedicurus-rotas-de-pedra": "ark-doedicurus-coletar-pedra",
  "ark-megapithecus-terreno-e-posicionamento": "ark-como-derrotar-todos-os-chefes",
  "ark-oviraptor-automacao-de-ovos": "ark-oviraptor-para-que-serve-como-domar-e-usar-na-base",
  "ark-domar-oviraptor-aumentar-ovos": "ark-oviraptor-para-que-serve-como-domar-e-usar-na-base"
};
const articles = readJson("all-articles.json");
const arkArticles = articles.filter((item) => /^\/blog\/ark-[^/]+\/$/.test(item.url));
const eligible = [];
const rejected = [];
for (const item of arkArticles) {
  const slug = item.url.split("/").filter(Boolean).at(-1);
  const file = path.join(BLOG, slug, "index.html");
  if (!fs.existsSync(file)) { rejected.push({ slug, reason: "arquivo ausente" }); continue; }
  const html = fs.readFileSync(file, "utf8");
  const article = html.match(/<article\b[^>]*class=["'][^"']*article-content[^"']*["'][\s\S]*?<\/article>/i)?.[0] || "";
  const words = strip(article).split(/\s+/).filter(Boolean).length;
  const genericDescription = /^Guia aprofundado de /i.test(item.description || "");
  const duplicate = Object.hasOwn(duplicateTargets, slug);
  if (!genericDescription && words >= 500 && !duplicate) eligible.push({ ...item, slug, words });
  else rejected.push({ slug, words, reason: duplicate ? "tema redundante; consolidado em guia principal" : genericDescription ? "descrição editorial padronizada" : "conteúdo curto; precisa ser ampliado antes de voltar à indexação" });
}
const keep = new Set(eligible.map((item) => item.slug));
const disclaimer = '<p class="article-disclaimer"><strong>Conteúdo independente:</strong> este guia não é afiliado, patrocinado nem endossado pela Studio Wildcard. ARK e seus elementos pertencem aos respectivos titulares.</p>';
let noindexCount = 0;
let removedImageCount = 0;
let removedVectorCount = 0;
const pageSlugs = fs.readdirSync(BLOG, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(BLOG, entry.name, "index.html")))
  .map((entry) => entry.name);
for (const slug of pageSlugs.filter((name) => name.startsWith("ark-"))) {
  const file = path.join(BLOG, slug, "index.html");
  let html = fs.readFileSync(file, "utf8");
  const url = ORIGIN + "/blog/" + slug + "/";
  const indexable = keep.has(slug);
  html = setMeta(html, "robots", indexable ? "index,follow,max-image-preview:large" : "noindex,follow");
  html = setCanonical(html, url);
  const articleMatch = html.match(/<article\b[^>]*class=["'][^"']*article-content[^"']*["'][\s\S]*?<\/article>/i);
  if (articleMatch) {
    let article = articleMatch[0];
    const beforeImages = (html.match(/<img\b/gi) || []).length;
    const vectors = (html.match(/<img\b[^>]*src=["'][^"']*\.svg(?:[?#][^"']*)?["'][^>]*>/gi) || []).length;
    html = html.replace(/<figure\b[^>]*>[\s\S]*?<(?:img|picture)\b[\s\S]*?<\/figure>/gi, "");
    html = html.replace(/<picture\b[^>]*>[\s\S]*?<\/picture>/gi, "");
    html = html.replace(/<img\b[^>]*>/gi, "");
    article = article.replace(/<figure\b[^>]*>[\s\S]*?<(?:img|picture)\b[\s\S]*?<\/figure>/gi, "");
    article = article.replace(/<picture\b[^>]*>[\s\S]*?<\/picture>/gi, "");
    article = article.replace(/<img\b[^>]*>/gi, "");
    removedImageCount += beforeImages;
    removedVectorCount += vectors;
    if (!article.includes("article-disclaimer")) {
      const firstHeading = article.search(/<h2\b/i);
      article = firstHeading >= 0 ? article.slice(0, firstHeading) + disclaimer + article.slice(firstHeading) : article.replace(/<\/article>/i, disclaimer + "</article>");
    }
    html = html.replace(articleMatch[0], article);
  }
  html = html.replace(/<meta\s+(?:property=["']og:image(?::[^"']+)?["']|name=["']twitter:image["'])[^>]*>\s*/gi, "");
  html = html.replace(/<meta\s+name=["']twitter:card["'][^>]*>/i, '<meta name="twitter:card" content="summary">');
  html = html.replace(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi, (full, raw) => {
    try {
      const data = JSON.parse(raw);
      const clean = (node) => {
        if (!node || typeof node !== "object") return;
        if (Array.isArray(node)) { node.forEach(clean); return; }
        delete node.image;
        Object.values(node).forEach(clean);
      };
      clean(data);
      if (data.dateModified) data.dateModified = TODAY;
      return '<script type="application/ld+json">' + JSON.stringify(data) + "</script>";
    } catch { return full; }
  });
  fs.writeFileSync(file, html);
  if (!indexable) noindexCount++;
}
const filterCatalog = (items) => items.filter((item) => {
  const match = item.url?.match(/^\/blog\/(ark-[^/]+)\/$/);
  return !match || keep.has(match[1]);
});
writeJson("all-articles.json", filterCatalog(readJson("all-articles.json")));
for (const name of ["artigos.json"]) {
  const file = path.join(BLOG, name);
  if (fs.existsSync(file)) writeJson(name, filterCatalog(readJson(name)));
}
const gamesCatalogPath = path.join(BLOG, "games-catalog.json");
if (fs.existsSync(gamesCatalogPath)) {
  const games = filterCatalog(readJson("games-catalog.json")).filter((item) => !/^\/blog\/ark-[^/]+\/$/.test(item.url || ""));
  const byUrl = new Map(games.map((item) => [item.url, item]));
  for (const item of eligible) {
    byUrl.set(item.url, {
      url: item.url,
      title: item.title,
      description: item.description,
      category: "Games",
      franchise: "ARK",
      platform: ["PC", "PlayStation", "Xbox"],
      contentType: "Guia",
      tags: (item.slug + " ark survival evolved ascended").replace(/-/g, " ")
    });
  }
  writeJson("games-catalog.json", [...byUrl.values()].sort((a, b) => a.title.localeCompare(b.title, "pt-BR")));
}
const sitemapPath = path.join(ROOT, "sitemap.xml");
let sitemap = fs.readFileSync(sitemapPath, "utf8");
sitemap = sitemap.replace(/<url\b[\s\S]*?<\/url>/gi, (entry) => {
  const loc = entry.match(/<loc>([^<]+)<\/loc>/i)?.[1] || "";
  const slug = loc.match(/\/blog\/(ark-[^/]+)\/$/)?.[1];
  if (!slug) return entry;
  if (!keep.has(slug)) return "";
  return /<lastmod>[^<]*<\/lastmod>/i.test(entry)
    ? entry.replace(/<lastmod>[^<]*<\/lastmod>/i, "<lastmod>" + TODAY + "</lastmod>")
    : entry.replace("</url>", "<lastmod>" + TODAY + "</lastmod></url>");
});
fs.writeFileSync(sitemapPath, sitemap);
const hubPath = path.join(ROOT, "guias", "ark", "index.html");
let hub = fs.readFileSync(hubPath, "utf8");
// Remove a seção anterior por balanceamento de tags: o regex não-guloso
// antigo parava no primeiro </section> interno (fim do grupo 1) e deixava
// os grupos 2 e 3 órfãos, somando +1 duplicata por execução (a página
// chegou a 62× cada grupo). A remoção balanceada tira a seção inteira.
function removeSectionById(html, id) {
  const startRe = new RegExp('<section[^>]*id=["\']' + id + '["\'][^>]*>', "i");
  const m = startRe.exec(html);
  if (!m) return html;
  const tagRe = /<\/?section\b[^>]*>/gi;
  tagRe.lastIndex = m.index;
  let depth = 0;
  let tag;
  while ((tag = tagRe.exec(html)) !== null) {
    if (tag[0].startsWith("</")) {
      depth -= 1;
      if (depth === 0) return html.slice(0, m.index) + html.slice(tag.index + tag[0].length);
    } else {
      depth += 1;
    }
  }
  return html;
}
hub = removeSectionById(hub, "guias-selecionados");
// Remove grupos órfãos de execuções antigas (seções sem o id, só com o h3
// do grupo). Os grupos dentro da seção nova ainda não existem aqui, então
// só sobram os órfãos — cada bloco não tem seções aninhadas, o match
// não-guloso até o primeiro </section> é seguro.
hub = hub.replace(/<section class="section"><h3>(?:Domesticação e criaturas|Recursos e produção|Chefes e progressão)<\/h3>[\s\S]*?<\/section>/g, "");
const groups = [
  { title: "Domesticação e criaturas", test: (a) => !/chefes|boss|farm-de-xp/.test(a.slug) && !/ankylosaurus|doedicurus/.test(a.slug) },
  { title: "Recursos e produção", test: (a) => /ankylosaurus|doedicurus/.test(a.slug) },
  { title: "Chefes e progressão", test: (a) => /chefes|boss|farm-de-xp/.test(a.slug) }
];
const groupHtml = groups.map((group) => {
  const items = eligible.filter(group.test).sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));
  if (!items.length) return "";
  return '<section class="section"><h3>' + group.title + '</h3><ul class="ark-guide-links">' + items.map((item) => '<li><a href="' + item.url + '">' + item.title.replace(/&/g, "&amp;").replace(/</g, "&lt;") + '</a><p>' + (item.description || "").replace(/&/g, "&amp;").replace(/</g, "&lt;") + '</p></li>').join("") + "</ul></section>";
}).join("");
const hubSection = '<section class="section" id="guias-selecionados" aria-labelledby="guias-selecionados-title"><div class="section-heading"><div><span class="eyebrow">CURADORIA EDITORIAL</span><h2 id="guias-selecionados-title">Guias de ARK <span>selecionados.</span></h2><p>Índice dos guias com conteúdo específico e desenvolvimento editorial suficiente. Páginas em revisão permanecem acessíveis por seus endereços, mas não são promovidas neste catálogo.</p></div></div>' + groupHtml + disclaimer + '</section>';
hub = hub.replace(/<\/main>/i, hubSection + "</main>");
hub = hub.replace(/<script type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/i, (full, raw) => {
  try {
    const schema = JSON.parse(raw);
    schema.hasPart = { "@type": "ItemList", "numberOfItems": eligible.length, "itemListElement": eligible.map((item, index) => ({ "@type": "ListItem", "position": index + 1, "url": ORIGIN + item.url, "name": item.title })) };
    return '<script type="application/ld+json">' + JSON.stringify(schema) + "</script>";
  } catch { return full; }
});
fs.writeFileSync(hubPath, hub);
const llmsPath = path.join(ROOT, "llms.txt");
if (fs.existsSync(llmsPath)) {
  let llms = fs.readFileSync(llmsPath, "utf8");
  llms = llms.replace(/## Guias selecionados de ARK[\s\S]*?(?=\n## |$)/, "");
  llms += "\n## Guias selecionados de ARK\n\n" + eligible.sort((a, b) => a.title.localeCompare(b.title, "pt-BR")).map((item) => "- [" + item.title + "](" + ORIGIN + item.url + ")").join("\n") + "\n";
  fs.writeFileSync(llmsPath, llms);
}
const imageDir = path.join(ROOT, "assets", "img", "blog");
const textFiles = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if ([".git", "node_modules"].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(html|css|js|json|xml|md|txt)$/i.test(entry.name) && !full.includes(path.sep + "scripts" + path.sep)) textFiles.push(full);
  }
};
walk(ROOT);
const sources = textFiles.map((file) => fs.readFileSync(file, "utf8"));
for (const name of fs.existsSync(imageDir) ? fs.readdirSync(imageDir).filter((name) => /^ark-.*\.svg$/i.test(name)) : []) {
  const reference = "/assets/img/blog/" + name;
  if (!sources.some((source) => source.includes(reference))) fs.unlinkSync(path.join(imageDir, name));
}
const sourceManifest = path.join(BLOG, "ark-gameplay-image-sources.json");
if (fs.existsSync(sourceManifest)) fs.unlinkSync(sourceManifest);
const report = {
  generatedAt: TODAY,
  originalArkPages: arkArticles.length,
  indexableArkPages: eligible.length,
  noindexArkPages: noindexCount,
  removedArticleImages: removedImageCount,
  removedVectorImages: removedVectorCount,
  retainedArticles: eligible.map(({ slug, title, words }) => ({ slug, title, words })),
  excludedArticles: rejected,
  imagePolicy: "No third-party ARK screenshots were added: the current Studio Wildcard fan-content rules do not authorize commercial website use by default. Obtain written permission before restoring game screenshots to an ad-monetized site."
};
fs.writeFileSync(path.join(ROOT, "reports", "ark-editorial-curation.json"), JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify({
  originalArkPages: arkArticles.length,
  retainedIndexable: eligible.length,
  noindex: noindexCount,
  removedArticleImages: removedImageCount,
  removedVectorImages: removedVectorCount
}, null, 2));

// Re-sincroniza o sitemap depois da curadoria ARK (que pode ter tirado
// artigos do índice): garante que nenhuma URL noindex fique no sitemap
// antes da validação do workflow.
generateSitemap();
