import fs from "node:fs";
import path from "node:path";
const ROOT = process.cwd();
const BLOG = path.join(ROOT, "blog");
const ORIGIN = "https://antrolab.com.br";
const SITEMAP = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
const sitemapUrls = new Set([...SITEMAP.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
const decode = (s = "") => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ");
const strip = (s = "") => decode(s.replace(/<script\b[\s\S]*?<\/script>/gi, " ").replace(/<style\b[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const attr = (tag, name) => {
  const index = tag.toLowerCase().indexOf(name.toLowerCase() + "=");
  if (index < 0) return "";
  const value = tag.slice(index + name.length + 1).trim();
  const quote = value[0];
  if (quote === '"' || quote === "'") {
    const end = value.indexOf(quote, 1);
    return end >= 0 ? value.slice(1, end) : "";
  }
  return value.split(/[ >]/, 1)[0] || "";
};
const meta = (html, name) => {
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  const found = tags.find((item) => attr(item, "name").toLowerCase() === name.toLowerCase());
  return found ? attr(found, "content") : "";
};
const hashText = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(16); };
const articleFiles = fs.readdirSync(BLOG, { withFileTypes: true }).filter((e) => e.isDirectory() && fs.existsSync(path.join(BLOG, e.name, "index.html"))).map((e) => ({ slug: e.name, file: path.join(BLOG, e.name, "index.html") })).sort((a, b) => a.slug.localeCompare(b.slug));
const knownUrls = new Set(articleFiles.map(({ slug }) => "/blog/" + slug + "/"));
const issues = [], pages = [], titleMap = new Map(), descriptionMap = new Map(), bodyMap = new Map();
for (const { slug, file } of articleFiles) {
  const html = fs.readFileSync(file, "utf8"), url = "/blog/" + slug + "/";
  const title = strip(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "");
  const h1 = strip(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || "");
  const description = meta(html, "description").trim();
  const canonicalTag = (html.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/i) || [""])[0];
  const canonical = attr(canonicalTag, "href"), robots = meta(html, "robots").toLowerCase();
  const article = html.match(/<article\b[^>]*class=["'][^"']*article-content[^"']*["'][\s\S]*?<\/article>/i)?.[0] || "";
  const visible = strip(article), words = visible ? visible.split(/\s+/).length : 0;
  const internalBlogLinks = [...article.matchAll(/href=["'](\/blog\/[^"'#?]+)["']/gi)].map((m) => m[1]);
  const images = [...article.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
  const missingAlt = images.filter((img) => !/\balt=["'][^"']+["']/i.test(img)).length;
  const brokenInternalLinks = internalBlogLinks.filter((href) => {
    const normalized = href.endsWith("/") ? href : href + "/";
    const slugPart = normalized.split("/").filter(Boolean).at(-1);
    return normalized !== "/blog/" && !knownUrls.has(normalized) && !fs.existsSync(path.join(BLOG, slugPart || "", "index.html"));
  });
  const bodyFingerprint = hashText(visible.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim());
  const page = { url, title, h1, description, canonical, robots, words, images: images.length, missingAlt, internalBlogLinks: internalBlogLinks.length, brokenInternalLinks, inSitemap: sitemapUrls.has(ORIGIN + url), bodyFingerprint };
  pages.push(page);
  if (!title) issues.push({ type: "missing-title", url });
  if (!h1) issues.push({ type: "missing-h1", url });
  if (!description) issues.push({ type: "missing-description", url });
  else if (description.length < 70 || description.length > 165) issues.push({ type: "description-length", url, length: description.length });
  if (canonical !== ORIGIN + url) issues.push({ type: "canonical-mismatch", url, canonical });
  if (!robots || (!robots.includes("index") && !robots.includes("noindex"))) issues.push({ type: "robots-directive-review", url, robots });
  if (!article) issues.push({ type: "article-content-missing", url });
  if (images.length === 0 && !url.startsWith("/blog/ark-")) issues.push({ type: "no-images-review", url });
  if (words < 250) issues.push({ type: "thin-content-review", url, words });
  if (internalBlogLinks.length === 0) issues.push({ type: "no-internal-blog-links", url });
  if (missingAlt) issues.push({ type: "images-missing-alt", url, count: missingAlt });
  if (brokenInternalLinks.length) issues.push({ type: "broken-internal-blog-links", url, links: brokenInternalLinks });
  if (!robots.includes("noindex") && !sitemapUrls.has(ORIGIN + url)) issues.push({ type: "missing-from-sitemap", url });
  for (const [value, map] of [[title.toLowerCase(), titleMap], [description.toLowerCase(), descriptionMap], [bodyFingerprint, bodyMap]]) {
    if (!value) continue;
    if (!map.has(value)) map.set(value, []);
    map.get(value).push(url);
  }
}
for (const [type, map] of [["duplicate-title", titleMap], ["duplicate-description", descriptionMap], ["duplicate-body", bodyMap]]) {
  for (const urls of map.values()) if (urls.length > 1) issues.push({ type, urls });
}
const summary = {
  articlePagesScanned: pages.length,
  issueCounts: issues.reduce((acc, issue) => (acc[issue.type] = (acc[issue.type] || 0) + 1, acc), {}),
  noindexPages: pages.filter((p) => p.robots.includes("noindex")).length,
  pagesMissingFromSitemap: pages.filter((p) => !p.robots.includes("noindex") && !p.inSitemap).length,
  noindexPagesCorrectlyExcludedFromSitemap: pages.filter((p) => p.robots.includes("noindex") && !p.inSitemap).length,
  pagesWithImages: pages.filter((p) => p.images > 0).length,
  pagesBelow250Words: pages.filter((p) => p.words < 250).length,
  duplicateTitleGroups: [...titleMap.values()].filter((x) => x.length > 1).length,
  duplicateDescriptionGroups: [...descriptionMap.values()].filter((x) => x.length > 1).length,
  duplicateBodyGroups: [...bodyMap.values()].filter((x) => x.length > 1).length
};
const report = { summary, issues, pages }, outputDir = path.join(ROOT, "reports");
fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, "blog-seo-audit.json"), JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(summary, null, 2));
console.log("BROKEN_INTERNAL_LINK_DETAILS=" + JSON.stringify(issues.filter((issue) => issue.type === "broken-internal-blog-links")));
console.log("DUPLICATE_BODY_DETAILS=" + JSON.stringify(issues.filter((issue) => issue.type === "duplicate-body")));
