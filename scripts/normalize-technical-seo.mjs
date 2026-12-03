import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if ([".git", "node_modules"].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".html")) files.push(full);
  }
}
walk(root);

const routes = new Set(["/"]);
for (const file of files) {
  const rel = path.relative(root, file).split(path.sep).join("/");
  if (rel === "404.html") continue;
  if (rel === "index.html") routes.add("/");
  else if (rel.endsWith("/index.html")) routes.add("/" + rel.slice(0, -"index.html".length));
}
const origin = "https://antrolab.com.br";
let changedFiles = 0;
let canonicalFixed = 0;
let linksFixed = 0;
let metadataAdded = 0;

function routeForHtmlPath(value) {
  const clean = value.split(/[?#]/, 1)[0];
  if (!clean.endsWith(".html")) return null;
  const candidate = clean.slice(0, -5) + "/";
  return routes.has(candidate) ? candidate : null;
}

for (const file of files) {
  const rel = path.relative(root, file).split(path.sep).join("/");
  if (rel === "404.html") continue;
  const route = rel === "index.html" ? "/" : "/" + rel.slice(0, -"index.html".length);
  let html = fs.readFileSync(file, "utf8");
  const original = html;

  // Canonical must match the real directory URL served by GitHub Pages.
  if (/<link\\s+rel=["']canonical["']/i.test(html)) {
    html = html.replace(/<link\\s+rel=["']canonical["'][^>]*>/i, `<link rel="canonical" href="${origin}${route}">`);
  } else {
    html = html.replace(/<\\/head>/i, `<link rel="canonical" href="${origin}${route}"></head>`);
    metadataAdded++;
  }
  canonicalFixed += html !== original ? 1 : 0;

  // Keep Open Graph's URL aligned with the canonical URL.
  if (/<meta\\s+property=["']og:url["']/i.test(html)) {
    html = html.replace(/<meta\\s+property=["']og:url["'][^>]*>/i, `<meta property="og:url" content="${origin}${route}">`);
  } else {
    html = html.replace(/<\\/head>/i, `<meta property="og:url" content="${origin}${route}"></head>`);
    metadataAdded++;
  }

  // Repair legacy .html links only when the matching pretty URL exists.
  html = html.replace(/(href|content)=("|')([^"'<>]+)\\2/gi, (match, attr, quote, value) => {
    let next = value;
    if (next.startsWith(origin + "/")) {
      const routePath = routeForHtmlPath(next.slice(origin.length));
      if (routePath) next = origin + routePath;
    } else if (next.startsWith("/") && !next.startsWith("//")) {
      const routePath = routeForHtmlPath(next);
      if (routePath) next = routePath;
    }
    if (next !== value) linksFixed++;
    return `${attr}=${quote}${next}${quote}`;
  });

  // Update article structured-data identifiers and the About-page author URL.
  html = html.replaceAll(origin + "/sobre.html", origin + "/sobre/");
  html = html.replace(new RegExp(origin.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&") + "(/[^\\\"'<> ]+)\\.html", "g"), (match, pathname) => {
    const candidate = pathname + "/";
    return routes.has(candidate) ? origin + candidate : match;
  });

  if (html !== original) {
    fs.writeFileSync(file, html);
    changedFiles++;
  }
}
console.log(JSON.stringify({ htmlFilesScanned: files.length, changedFiles, canonicalOrOgUrlPages: canonicalFixed, legacyLinksFixed: linksFixed, missingMetadataTagsAdded: metadataAdded }, null, 2));
