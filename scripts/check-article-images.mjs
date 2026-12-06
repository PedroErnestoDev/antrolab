import fs from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";

const root = process.cwd();
const siteOrigin = "https://antrolab.com.br";
const event = process.env.GITHUB_EVENT_NAME || "manual";
const base = process.env.GITHUB_BASE_REF || "main";

function articleFiles() {
  if (event === "workflow_dispatch" || event === "schedule" || event === "manual") {
    return fs.readdirSync(path.join(root, "blog"), { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => path.join("blog", entry.name, "index.html"))
      .filter((file) => fs.existsSync(path.join(root, file)));
  }
  execFileSync("git", ["fetch", "origin", base, "--depth=1"], { stdio: "inherit" });
  return execFileSync("git", ["diff", "--name-only", `origin/${base}...HEAD`], { encoding: "utf8" })
    .split("\n").map((file) => file.trim())
    .filter((file) => /^blog\/[^/]+\/index\.html$/.test(file) && fs.existsSync(path.join(root, file)));
}

function attr(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return match ? (match[1] ?? match[2] ?? match[3] ?? "").trim() : "";
}

function imageUrls(html) {
  const found = [];
  for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
    const tag = match[0];
    const src = attr(tag, "src");
    const alt = attr(tag, "alt");
    if (!alt) throw new Error("Imagem sem texto alternativo (alt).");
    if (src) found.push({ url: src, role: "img src" });
    const onerror = attr(tag, "onerror");
    const fallback = onerror.match(/(?:this\.src\s*=\s*)(?:"([^"]+)"|'([^']+)')/i);
    const fallbackUrl = fallback?.[1] || fallback?.[2];
    if (fallbackUrl) found.push({ url: fallbackUrl, role: "fallback" });
  }
  const og = html.match(/<meta\s+property=["']og:image["']\s+content=["']([^"']+)["']/i);
  if (og?.[1]) found.push({ url: og[1].trim(), role: "og:image" });
  return found.filter(({ url }) => /^https?:\/\//i.test(url) || (url.startsWith("/") && !url.startsWith("//")));
}

async function checkUrl(url) {
  if (url.startsWith("https://") || url.startsWith("http://")) {
    const parsed = new URL(url);
    if (parsed.origin === siteOrigin) url = parsed.pathname;
  }
  if (url.startsWith("/") && !url.startsWith("//")) {
    const localPath = path.resolve(root, "." + url);
    const relative = path.relative(root, localPath);
    if (relative.startsWith("..") || path.isAbsolute(relative)) return { ok: false, error: "caminho local fora do repositório" };
    if (!fs.existsSync(localPath) || !fs.statSync(localPath).isFile()) return { ok: false, error: "arquivo local inexistente" };
    const extension = path.extname(localPath).toLowerCase();
    const allowed = new Set([".svg", ".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif"]);
    if (!allowed.has(extension)) return { ok: false, error: "extensão de imagem não suportada" };
    if (extension === ".svg" && !fs.readFileSync(localPath, "utf8").includes("<svg")) return { ok: false, error: "SVG inválido" };
    return { ok: true, status: "local", type: extension === ".svg" ? "image/svg+xml" : "local image asset" };
  }
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await fetch(url, {
        method: "GET", redirect: "follow",
        headers: { Range: "bytes=0-1023", "User-Agent": "AntroLab-Image-Validator/1.0" },
        signal: AbortSignal.timeout(15000)
      });
      const type = (response.headers.get("content-type") || "").toLowerCase();
      const ok = (response.status === 200 || response.status === 206) && type.startsWith("image/");
      await response.body?.cancel();
      if (ok) return { ok: true, status: response.status, type };
      lastError = `HTTP ${response.status}, content-type=${type || "ausente"}`;
    } catch (error) {
      lastError = error.message;
    }
    if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, attempt * 1200));
  }
  return { ok: false, error: lastError };
}

const files = articleFiles();
if (!files.length) {
  console.log("Nenhuma página de artigo alterada; validação de imagens não aplicável.");
  process.exit(0);
}
const checks = [];
for (const file of files) {
  const html = fs.readFileSync(path.join(root, file), "utf8");
  const urls = imageUrls(html);
  if (!urls.length) { console.warn(`${file}: sem imagem; revisar editorialmente.`); continue; }
  for (const item of urls) checks.push({ file, ...item });
}
const usageMap = new Map();
for (const item of checks) {
  const entry = usageMap.get(item.url) || { ...item, files: [] };
  entry.files.push(item.file);
  usageMap.set(item.url, entry);
}
const unique = [...usageMap.values()];
console.log(`Validando ${unique.length} URLs de imagem em ${files.length} artigo(s)...`);
const results = await Promise.all(unique.map(async (item) => ({ ...item, ...(await checkUrl(item.url)) })));
for (const result of results) {
  console.log(`${result.ok ? "OK" : "FALHA"} ${result.file} [${result.role}] ${result.url} ${result.ok ? result.type : result.error}${result.ok ? "" : " | usado em: " + result.files.join(", ")}`);
}
const failed = results.filter((result) => !result.ok);
if (failed.length) {
  console.error(`\n${failed.length} imagem(ns) não passaram na validação. Corrija ou substitua antes do merge.`);
  process.exit(1);
}
console.log("Todas as imagens e alternativas passaram na validação HTTP e de tipo de conteúdo.");
