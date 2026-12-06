import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const BLOG = path.join(ROOT, "blog");
const catalog = JSON.parse(fs.readFileSync(path.join(BLOG, "all-articles.json"), "utf8"));
const known = new Set(catalog.map((item) => item.url));
const stop = new Set(["como","para","sobre","com","sem","uma","um","dos","das","que","por","mais","melhor","guia","guia","artigo","usar","uso","seu","sua","seus","suas","the","and","ou","de","da","do","em","no","na","nos","nas","e","a","o","as","os","ao","aos","à","às","qual","quais","quando","onde","porque","pode","podem","veja","aprenda","entenda","passo","passos"]);
const normalize = (value = "") => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const tokens = (value = "") => new Set(normalize(value).split(/[^a-z0-9]+/).filter((word) => word.length > 2 && !stop.has(word)));
const tokenCache = new Map(catalog.map((item) => [item.url, tokens([item.title, item.description, item.tags].join(" "))]));
let changed = 0;
let skipped = 0;

for (const article of catalog) {
  const slug = article.url.split("/").filter(Boolean).at(-1);
  const file = path.join(BLOG, slug, "index.html");
  if (!fs.existsSync(file)) { skipped++; continue; }
  let html = fs.readFileSync(file, "utf8");
  const articleMatch = html.match(/<article\b[^>]*class=["'][^"']*article-content[^"']*["'][\s\S]*?<\/article>/i);
  if (!articleMatch) { skipped++; continue; }
  if (/href=["']\/blog\/[^"']+["']/i.test(articleMatch[0])) { skipped++; continue; }

  const sourceTokens = tokenCache.get(article.url) || new Set();
  const candidates = catalog.filter((candidate) => candidate.url !== article.url && known.has(candidate.url)).map((candidate) => {
    let score = 0;
    if (article.franchise && candidate.franchise === article.franchise) score += 12;
    if (article.category && candidate.category === article.category) score += 4;
    const candidateTokens = tokenCache.get(candidate.url) || new Set();
    for (const word of sourceTokens) if (candidateTokens.has(word)) score += 1;
    return { candidate, score };
  }).filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.candidate.title.localeCompare(b.candidate.title, "pt-BR"))
    .slice(0, 3);

  if (!candidates.length) { skipped++; continue; }
  const items = candidates.map(({ candidate }) => "<li><a href=\"" + candidate.url + "\">" + candidate.title.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") + "</a></li>").join("");
  const related = "<section class=\"related-articles\" aria-labelledby=\"related-articles-title\"><h2 id=\"related-articles-title\">Continue lendo</h2><p>Veja também estes conteúdos relacionados:</p><ul>" + items + "</ul></section>";
  const updatedArticle = articleMatch[0].replace(/<\/article>\s*$/i, related + "</article>");
  html = html.replace(articleMatch[0], updatedArticle);
  fs.writeFileSync(file, html);
  changed++;
}
console.log(JSON.stringify({ articlePages: catalog.length, pagesWithRelatedLinksAdded: changed, pagesSkipped: skipped }, null, 2));
