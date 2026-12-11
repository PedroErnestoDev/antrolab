// Gera o sitemap.xml completo do AntroLab a partir dos arquivos do repo.
//
// Regras (as mesmas da validação do repo):
// - Entra toda página com index.html existente, que não seja redirect
//   (ANTROLAB-REDIRECT) nem noindex (meta robots) — pt-BR e traduções
//   (en/es/zh), artigos e páginas principais.
// - Não entra: 404, redirects, páginas noindex, arquivos que não existem.
// - A ordem das URLs já presentes é preservada; URLs novas entram no fim
//   (ordem alfabética), igual ao comportamento antigo da curadoria.
// - O <lastmod> de cada URL é preservado; URLs novas entram sem lastmod.
//
// Uso:
//   node scripts/generate-sitemap.mjs        (roda sozinho)
//   import { generateSitemap } from "./generate-sitemap.mjs";
// O script é chamado no fim de scripts/generate-blog-catalog.mjs e de
// scripts/curate-ark-content.mjs, então o workflow curate-blog.yml
// (que commita com git add -A) publica o sitemap atualizado a cada push.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ORIGIN = "https://antrolab.com.br";
const SKIP_DIRS = new Set([".git", "node_modules"]);

const escapeXml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const isIndexable = (html) => {
  if (html.includes("ANTROLAB-REDIRECT")) return false;
  const robots = html.match(/<meta\s+name=["']robots["']\s+content=["']([^"']+)["']/i)?.[1] || "";
  return !/noindex/i.test(robots);
};

// Varre o repo e devolve o conjunto de URLs indexáveis (ordem de descoberta).
function discoverUrls(root) {
  const urls = new Set();
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name)) continue;
        walk(path.join(dir, entry.name));
      } else if (entry.isFile() && entry.name === "index.html") {
        const file = path.join(dir, entry.name);
        const html = fs.readFileSync(file, "utf8");
        if (!isIndexable(html)) continue;
        const rel = path.relative(root, path.dirname(file)).split(path.sep).join("/");
        urls.add(rel ? `${ORIGIN}/${rel}/` : `${ORIGIN}/`);
      }
    }
  };
  walk(root);
  return urls;
}

// Lê o sitemap atual e devolve as entradas na ordem, sem duplicatas.
function readSitemap(sitemapPath) {
  if (!fs.existsSync(sitemapPath)) return [];
  const xml = fs.readFileSync(sitemapPath, "utf8");
  const entries = [];
  const seen = new Set();
  for (const match of xml.matchAll(/<url\b[\s\S]*?<\/url>/gi)) {
    const entry = match[0];
    const loc = entry.match(/<loc>([^<]+)<\/loc>/i)?.[1]?.trim();
    if (!loc || seen.has(loc)) continue;
    seen.add(loc);
    const lastmod = entry.match(/<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/i)?.[1] || null;
    entries.push({ loc, lastmod });
  }
  return entries;
}

export function generateSitemap(root = process.cwd()) {
  const sitemapPath = path.join(root, "sitemap.xml");
  const current = readSitemap(sitemapPath);
  const desired = discoverUrls(root);

  // Checagem de sanidade: artigos pt-BR indexáveis x catálogo.
  const catalogPath = path.join(root, "blog", "all-articles.json");
  if (fs.existsSync(catalogPath)) {
    const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
    const articlesOnDisk = [...desired].filter((url) =>
      /^https:\/\/antrolab\.com\.br\/blog\/[^/]+\/$/.test(url)
    ).length;
    if (catalog.length !== articlesOnDisk) {
      console.warn(
        `Aviso: catálogo tem ${catalog.length} artigos, disco tem ${articlesOnDisk} indexáveis. ` +
          `O sitemap segue o disco; regenere o catálogo se a diferença persistir.`
      );
    }
  }

  const lastmodByUrl = new Map(current.map((entry) => [entry.loc, entry.lastmod]));
  const kept = current.filter((entry) => desired.has(entry.loc));
  const keptUrls = new Set(kept.map((entry) => entry.loc));
  const added = [...desired].filter((url) => !keptUrls.has(url)).sort((a, b) => a.localeCompare(b));
  const removed = current.filter((entry) => !desired.has(entry.loc)).map((entry) => entry.loc);

  const finalEntries = [
    ...kept,
    ...added.map((loc) => ({ loc, lastmod: lastmodByUrl.get(loc) || null })),
  ];

  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    finalEntries
      .map((entry) =>
        entry.lastmod
          ? `  <url><loc>${escapeXml(entry.loc)}</loc><lastmod>${entry.lastmod}</lastmod></url>`
          : `  <url><loc>${escapeXml(entry.loc)}</loc></url>`
      )
      .join("\n") +
    "\n</urlset>\n";

  const previous = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, "utf8") : "";
  const changed = previous !== xml;
  if (changed) fs.writeFileSync(sitemapPath, xml);

  const summary = {
    total: finalEntries.length,
    kept: kept.length,
    added: added.length,
    removed: removed.length,
    preservedLastmod: finalEntries.filter((entry) => entry.lastmod).length,
    changed,
  };
  console.log(JSON.stringify(summary, null, 2));
  return summary;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  generateSitemap();
}
