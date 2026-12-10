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
  if (rel === "404.html" || path.basename(rel).toLowerCase() === "404.html") continue;
  if (rel === "index.html") routes.add("/");
  else if (rel.endsWith("/index.html")) routes.add("/" + rel.slice(0, -"index.html".length));
}
const origin = "https://antrolab.com.br";
let changedFiles = 0;
let canonicalFixed = 0;
let linksFixed = 0;
let metadataAdded = 0;

for (const file of files) {
  const rel = path.relative(root, file).split(path.sep).join("/");
  if (rel === "404.html") continue;
  const route = rel === "index.html" ? "/" : "/" + rel.slice(0, -"index.html".length);
  let html = fs.readFileSync(file, "utf8");
  const original = html;
  if (html.includes("ANTROLAB-REDIRECT")) continue; // pagina de redirecionamento: manter canonical do keeper

  if (/<link\s+rel=["']canonical["']/i.test(html)) {
    html = html.replace(/<link\s+rel=["']canonical["'][^>]*>/i, '<link rel="canonical" href="' + origin + route + '">');
  } else {
    html = html.replace(/<\/head>/i, '<link rel="canonical" href="' + origin + route + '"></head>');
    metadataAdded++;
  }
  canonicalFixed += html !== original ? 1 : 0;

  if (/<meta\s+property=["']og:url["']/i.test(html)) {
    html = html.replace(/<meta\s+property=["']og:url["'][^>]*>/i, '<meta property="og:url" content="' + origin + route + '">');
  } else {
    html = html.replace(/<\/head>/i, '<meta property="og:url" content="' + origin + route + '"></head>');
    metadataAdded++;
  }

  for (const prettyRoute of routes) {
    if (prettyRoute === "/") continue;
    const legacyPath = prettyRoute.slice(0, -1) + ".html";
    const before = html;
    html = html.replaceAll(origin + legacyPath, origin + prettyRoute);
    html = html.replaceAll('="' + legacyPath + '"', '="' + prettyRoute + '"');
    if (html !== before) linksFixed++;
  }

  html = html.replaceAll(origin + "/sobre.html", origin + "/sobre/");

  if (html !== original) {
    fs.writeFileSync(file, html);
    changedFiles++;
  }
}
console.log(JSON.stringify({
  htmlFilesScanned: files.length,
  changedFiles,
  canonicalOrOgUrlPages: canonicalFixed,
  pagesWithLegacyLinksFixed: linksFixed,
  missingMetadataTagsAdded: metadataAdded
}, null, 2));
