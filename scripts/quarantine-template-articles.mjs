import fs from "node:fs";
import path from "node:path";
const ROOT = process.cwd(), BLOG = path.join(ROOT, "blog"), ORIGIN = "https://antrolab.com.br";
const pattern = /-criterios-para-escolher-a-melhor-solucao$/;
const setRobots = (html) => {
  const tag = '<meta name="robots" content="noindex,follow">';
  const re = /<meta\s+name=["']robots["'][^>]*>/i;
  return re.test(html) ? html.replace(re, tag) : html.replace(/<\/head>/i, tag + "</head>");
};
// Artigos consolidados e reescritos (piloto AdSense de 25/12/2026 em diante)
// levam o marcador ANTROLAB-CONSOLIDADO e texto longo: nao sao quarentenados
// so pelo slug antigo, pois ja passaram pela reescrita original.
const visibleWords = (html) =>
  html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
const isConsolidated = (html) => html.includes("ANTROLAB-CONSOLIDADO") && visibleWords(html) >= 800;
const slugs = fs
  .readdirSync(BLOG, { withFileTypes: true })
  .filter((e) => e.isDirectory() && pattern.test(e.name) && fs.existsSync(path.join(BLOG, e.name, "index.html")))
  .map((e) => e.name)
  .filter((slug) => !isConsolidated(fs.readFileSync(path.join(BLOG, slug, "index.html"), "utf8")));
for (const slug of slugs) {
  const file = path.join(BLOG, slug, "index.html");
  fs.writeFileSync(file, setRobots(fs.readFileSync(file, "utf8")));
}
const excluded = new Set(slugs.map((slug) => "/blog/" + slug + "/"));
for (const name of ["all-articles.json", "artigos.json", "games-catalog.json"]) {
  const file = path.join(BLOG, name);
  if (!fs.existsSync(file)) continue;
  const items = JSON.parse(fs.readFileSync(file, "utf8"));
  fs.writeFileSync(file, JSON.stringify(items.filter((item) => !excluded.has(item.url))) + "\n");
}
const sitemapPath = path.join(ROOT, "sitemap.xml");
let sitemap = fs.readFileSync(sitemapPath, "utf8");
sitemap = sitemap.replace(/<url\b[\s\S]*?<\/url>/gi, (entry) => {
  const loc = entry.match(/<loc>([^<]+)<\/loc>/i)?.[1] || "";
  return [...excluded].some((route) => loc === ORIGIN + route) ? "" : entry;
});
fs.writeFileSync(sitemapPath, sitemap);
const llmsPath = path.join(ROOT, "llms.txt");
if (fs.existsSync(llmsPath)) {
  let llms = fs.readFileSync(llmsPath, "utf8");
  for (const route of excluded) llms = llms.split("\n").filter((line) => !line.includes(ORIGIN + route)).join("\n");
  fs.writeFileSync(llmsPath, llms.endsWith("\n") ? llms : llms + "\n");
}
const reportDir = path.join(ROOT, "reports");
fs.mkdirSync(reportDir, { recursive: true });
fs.writeFileSync(
  path.join(reportDir, "template-article-quarantine.json"),
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      rule: "Slug termina em -criterios-para-escolher-a-melhor-solucao, exceto artigos consolidados reescritos com marcador ANTROLAB-CONSOLIDADO e 800+ palavras visiveis",
      quarantinedCount: slugs.length,
      pages: slugs.map((slug) => ({
        slug,
        url: "/blog/" + slug + "/",
        reason: "Padrao editorial repetitivo; aguarda revisao e reescrita original.",
      })),
    },
    null,
    2
  ) + "\n"
);
console.log(JSON.stringify({ quarantinedCount: slugs.length, catalogAndSitemapFiltered: true }, null, 2));
