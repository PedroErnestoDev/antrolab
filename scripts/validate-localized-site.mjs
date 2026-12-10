import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ORIGIN = "https://antrolab.com.br";
const LANGUAGES = ["en", "es", "zh"];
const sitemap = fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8");
const sitemapUrls = new Set([...sitemap.matchAll(/<loc>([^<]+)<\\/loc>/g)].map((match) => match[1]));
const failures = [];
const readRobots = (html) => {
  const tag = html.match(/<meta\\b[^>]*name=["']robots["'][^>]*>/i)?.[0] || "";
  return tag.match(/content=["']([^"']+)["']/i)?.[1]?.toLowerCase() || "index,follow";
};
const readCanonical = (html) => {
  const tag = html.match(/<link\\b[^>]*rel=["']canonical["'][^>]*>/i)?.[0] || "";
  return tag.match(/href=["']([^"']+)["']/i)?.[1] || "";
};
const walk = (directory) => {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(full) : entry.isFile() && entry.name === "index.html" ? [full] : [];
  });
};

for (const lang of LANGUAGES) {
  const base = path.join(ROOT, lang);
  const catalogPath = path.join(base, "blog", "all-articles.json");
  if (!fs.existsSync(catalogPath)) {
    failures.push(`Catálogo localizado ausente: /${lang}/blog/all-articles.json`);
    continue;
  }
  const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
  const seen = new Set();
  for (const item of catalog) {
    const url = item.url;
    if (typeof url !== "string" || !url.startsWith(`/${lang}/blog/`)) {
      failures.push(`URL inválida no catálogo ${lang}: ${String(url)}`);
      continue;
    }
    if (seen.has(url)) failures.push(`URL duplicada no catálogo ${lang}: ${url}`);
    seen.add(url);
    const file = path.join(ROOT, url.replace(/^\\//, ""), "index.html");
    if (!fs.existsSync(file)) {
      failures.push(`Artigo do catálogo sem arquivo (${lang}): ${url}`);
      continue;
    }
    const html = fs.readFileSync(file, "utf8");
    if (/noindex/i.test(readRobots(html))) failures.push(`Artigo noindex no catálogo (${lang}): ${url}`);
    const canonical = readCanonical(html);
    if (canonical && canonical !== ORIGIN + url) failures.push(`Canonical divergente (${lang}): ${url}`);
    if (!sitemapUrls.has(ORIGIN + url)) failures.push(`Artigo localizado ausente do sitemap (${lang}): ${url}`);
  }
}

for (const lang of LANGUAGES) {
  for (const file of walk(path.join(ROOT, lang))) {
    const relative = "/" + path.relative(ROOT, file).replaceAll(path.sep, "/").replace(/index\\.html$/, "");
    const html = fs.readFileSync(file, "utf8");
    const absolute = ORIGIN + relative;
    const noindex = /noindex/i.test(readRobots(html));
    if (noindex && sitemapUrls.has(absolute)) failures.push(`Página noindex presente no sitemap: ${relative}`);
    if (!noindex && !sitemapUrls.has(absolute)) failures.push(`Página localizada indexável ausente do sitemap: ${relative}`);
  }
}

if (failures.length) {
  console.error(failures.join("\\n"));
  process.exitCode = 1;
} else {
  console.log(JSON.stringify({ languages: LANGUAGES, localizedCatalogs: "valid", sitemapCoverage: "valid" }, null, 2));
}
