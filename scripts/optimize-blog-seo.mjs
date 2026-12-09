import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const BLOG = path.join(ROOT, "blog");
const ORIGIN = "https://antrolab.com.br";
const decode = (value = "") => value
  .replace(/&amp;/g, "&").replace(/&quot;/g, '"')
  .replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<")
  .replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/\s+/g, " ").trim();
const escapeHtml = (value = "") => value.replace(/&/g, "&amp;")
  .replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const strip = (value = "") => decode(value
  .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
  .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
  .replace(/<[^>]+>/g, " "));
const attr = (tag, name) => {
  const match = tag.match(new RegExp("\\b" + name + "\\s*=\\s*(['\"])(.*?)\\1", "i"));
  return match ? decode(match[2]) : "";
};
const escapeRegExp = (value) => value.replace(/[.*+?^$|(){}[\]\\]/g, "\\$&");

function setMeta(html, attribute, key, value) {
  if (!value) return html;
  const pattern = new RegExp("<meta\\b(?=[^>]*\\b" + attribute + "=['\"]" + escapeRegExp(key) + "['\"])[^>]*>", "i");
  const match = html.match(pattern);
  if (match) {
    let tag = match[0];
    if (/\bcontent\s*=\s*(['"])[\s\S]*?\1/i.test(tag)) {
      tag = tag.replace(/\bcontent\s*=\s*(['"])[\s\S]*?\1/i, 'content="' + escapeHtml(value) + '"');
    } else {
      tag = tag.replace(/\s*\/?>$/, ' content="' + escapeHtml(value) + '">');
    }
    return html.replace(pattern, tag);
  }
  return html.replace(/<\/head>/i, '<meta ' + attribute + '="' + escapeHtml(key) + '" content="' + escapeHtml(value) + '"></head>');
}
function setCanonical(html, url) {
  const pattern = /<link\b(?=[^>]*\brel=['"]canonical['"])[^>]*>/i;
  const tag = '<link rel="canonical" href="' + url + '">';
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace(/<\/head>/i, tag + "</head>");
}
function makeDescription(html, title) {
  const article = html.match(/<article\b[^>]*class=['"][^'"]*article-content[^'"]*['"][\s\S]*?<\/article>/i)?.[0] || html;
  const paragraphs = [...article.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((match) => strip(match[1]))
    .filter((text) => text.length > 35);
  let text = paragraphs.slice(0, 2).join(" ");
  if (!text) text = title + ". Confira o guia completo, os detalhes importantes e as recomendações da equipe AntroLab.";
  text = text.replace(/\s+/g, " ").trim();
  if (text.length > 158) {
    const cut = text.slice(0, 155);
    const boundary = cut.lastIndexOf(" ");
    text = (boundary > 110 ? cut.slice(0, boundary) : cut).replace(/[,:;–-]+$/, "") + "...";
  }
  return text;
}
function getFirstImage(html) {
  const article = html.match(/<article\b[^>]*class=['"][^'"]*article-content[^'"]*['"][\s\S]*?<\/article>/i)?.[0] || html;
  const tag = article.match(/<img\b[^>]*>/i)?.[0];
  if (!tag) return null;
  const src = attr(tag, "src");
  if (!src) return null;
  const url = src.startsWith("//") ? "https:" + src : src.startsWith("/") ? ORIGIN + src : src;
  return { url, alt: attr(tag, "alt") };
}

const slugs = fs.readdirSync(BLOG, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(BLOG, entry.name, "index.html")))
  .map((entry) => entry.name)
  .sort();
let changed = 0;
let descriptionsAdded = 0;
let socialTagsAdded = 0;
let imageAltsAdded = 0;
let imagesOptimized = 0;
let missingH1 = 0;

for (const slug of slugs) {
  const file = path.join(BLOG, slug, "index.html");
  const route = "/blog/" + slug + "/";
  const canonical = ORIGIN + route;
  const original = fs.readFileSync(file, "utf8");
  if (original.includes("ANTROLAB-REDIRECT")) continue; // pagina de redirecionamento: nao tocar
  let html = original;
  const h1 = strip(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || "").trim();
  const titleTag = strip(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "").trim();
  const title = h1 || titleTag.replace(/\s*[|–-]\s*AntroLab(?: Games)?$/i, "").trim() || slug.replace(/-/g, " ");
  if (!h1) missingH1++;

  html = setCanonical(html, canonical);
  let description = "";
  const descTag = html.match(/<meta\b(?=[^>]*\bname=['"]description['"])[^>]*>/i)?.[0];
  const currentDescription = descTag ? attr(descTag, "content") : "";
  if (currentDescription.length >= 70 && currentDescription.length <= 165) description = currentDescription;
  else {
    description = makeDescription(html, title);
    html = setMeta(html, "name", "description", description);
    descriptionsAdded++;
  }

  if (!/<title\b/i.test(html)) html = html.replace(/<\/head>/i, "<title>" + escapeHtml(title) + " | AntroLab</title></head>");
  const socialTitle = title.length > 65 ? title.slice(0, 62).trimEnd() + "..." : title;
  const beforeSocial = html;
  html = setMeta(html, "property", "og:type", "article");
  html = setMeta(html, "property", "og:locale", "pt_BR");
  html = setMeta(html, "property", "og:site_name", "AntroLab");
  html = setMeta(html, "property", "og:title", socialTitle);
  html = setMeta(html, "property", "og:description", description);
  html = setMeta(html, "property", "og:url", canonical);
  html = setMeta(html, "name", "twitter:card", "summary_large_image");
  html = setMeta(html, "name", "twitter:title", socialTitle);
  html = setMeta(html, "name", "twitter:description", description);
  const firstImage = getFirstImage(html);
  if (firstImage) {
    html = setMeta(html, "property", "og:image", firstImage.url);
    html = setMeta(html, "property", "og:image:alt", firstImage.alt || title);
    html = setMeta(html, "name", "twitter:image", firstImage.url);
  }
  if (html !== beforeSocial) socialTagsAdded++;

  const articlePattern = /<article\b[^>]*class=['"][^'"]*article-content[^'"]*['"][\s\S]*?<\/article>/i;
  const articleMatch = html.match(articlePattern);
  if (articleMatch) {
    let article = articleMatch[0];
    let imageIndex = 0;
    article = article.replace(/<img\b[^>]*>/gi, (tag) => {
      imageIndex++;
      let next = tag;
      if (!/\balt\s*=/.test(next)) {
        next = next.replace(/<img\b/i, '<img alt="' + escapeHtml(title + " — imagem ilustrativa") + '"');
        imageAltsAdded++;
      }
      if (!/\bdecoding\s*=/.test(next)) next = next.replace(/<img\b/i, '<img decoding="async"');
      if (imageIndex === 1) {
        if (/\bloading\s*=\s*['"]lazy['"]/i.test(next)) next = next.replace(/\bloading\s*=\s*['"]lazy['"]/i, 'loading="eager"');
        if (!/\bfetchpriority\s*=/.test(next)) next = next.replace(/<img\b/i, '<img fetchpriority="high"');
      } else if (!/\bloading\s*=/.test(next)) {
        next = next.replace(/<img\b/i, '<img loading="lazy"');
      }
      if (next !== tag) imagesOptimized++;
      return next;
    });
    html = html.replace(articleMatch[0], article);
  }

  if (html !== original) {
    fs.writeFileSync(file, html);
    changed++;
  }
}
console.log(JSON.stringify({
  articlePagesScanned: slugs.length,
  pagesChanged: changed,
  descriptionsAddedOrImproved: descriptionsAdded,
  socialMetadataPagesUpdated: socialTagsAdded,
  missingImageAltsAdded: imageAltsAdded,
  imageLoadingAttributesOptimized: imagesOptimized,
  pagesWithoutH1: missingH1
}, null, 2));
