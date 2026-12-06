import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const blog = path.join(root, "blog");
const oldImage = "https://cdn.thenerdstash.com/wp-content/uploads/2023/11/Therizino-1024x576.jpg";
const fixes = {
  "ark-armadilhas-portoes-fundacoes-e-contencao": ["ark-taming.svg", "Ilustração de uma estratégia de contenção e domesticação de criaturas em ARK."],
  "ark-atributos-do-sobrevivente-peso-e-stamina": ["ark-single-player-configuracoes.svg", "Ilustração de uma interface de atributos e configurações do sobrevivente em ARK."],
  "ark-bolas-e-redes-qual-contencao-usar": ["ark-taming.svg", "Ilustração de ferramentas e técnicas para conter criaturas em ARK."],
  "ark-calculadora-de-tame-nivel-alimento-e-taxas": ["ark-taming.svg", "Ilustração de domesticação de criatura e preparação de alimento em ARK."],
  "ark-camas-e-respawn-pontos-de-retorno": ["ark-base-criacao-producao.svg", "Ilustração de uma base de ARK com estruturas e pontos de retorno."],
  "ark-castoroides-madeira-e-barragens": ["ark-coleta-recursos.svg", "Ilustração de criaturas de ARK reunindo recursos naturais."],
  "ark-clima-e-eventos-ambientais": ["ark-weather.svg", "Ilustração de condições climáticas e eventos ambientais em ARK."],
  "ark-criaturas-alpha-recompensa-e-risco": ["ark-giganotosaurus-guia.svg", "Ilustração de um grande predador de ARK representando criaturas Alpha."],
  "ark-cryopods-armazenamento-e-regras-de-liberacao": ["ark-cryopods.svg", "Ilustração de uma criatura armazenada em um cryopod de ARK."],
  "ark-desmodus-exploracao-noturna": ["ark-desmodus.svg", "Ilustração de um Desmodus voando em uma caverna escura de ARK."],
  "ark-diplomacia-e-tribe-log": ["ark-base-criacao-producao.svg", "Ilustração de uma base organizada de tribo em ARK."],
  "ark-domesticacao-passiva-aproximacao-e-seguranca": ["ark-taming.svg", "Ilustração de aproximação segura para domesticação passiva em ARK."],
  "ark-domesticacao-por-nocaute-torpor-e-eficiencia": ["ark-taming.svg", "Ilustração de contenção e domesticação por nocaute em ARK."],
  "ark-eficiencia-de-domesticacao-fatores-do-bonus": ["ark-taming.svg", "Ilustração de domesticação de criatura e preparação de alimento em ARK."],
  "ark-engramas-priorizar-desbloqueios": ["ark-single-player-configuracoes.svg", "Ilustração de interface de progressão e desbloqueio de engramas em ARK."],
  "ark-genesis-missoes-e-biomas": ["ark-fjordur-portais.svg", "Ilustração de um portal para regiões e biomas de ARK."],
  "ark-hyaenodon-mochila-de-carne-e-matilha": ["ark-hyaenodon.svg", "Ilustração de um Hyaenodon em uma região selvagem de ARK."],
  "ark-mammoth-madeira-e-suporte-de-equipe": ["ark-mammoth.svg", "Ilustração de um Mamute de ARK com presas e pelagem espessa."],
  "ark-mantis-ferramentas-e-coleta": ["ark-mantis.svg", "Ilustração de uma Mantis de ARK com membros dianteiros em forma de foice."],
  "ark-megatherium-bonus-contra-insetos": ["ark-megatherium.svg", "Ilustração de um Megatherium de ARK em ambiente florestal."],
  "ark-mutacoes-linhagens-e-atributos-herdados": ["ark-mutations.svg", "Ilustração de ovos e herança genética de criaturas em ARK."],
  "ark-polimero-organico-ou-comum-comparacao": ["ark-polymer.svg", "Ilustração de recursos orgânicos usados na fabricação de polímero em ARK."],
  "ark-primeiras-horas-do-spawn-ao-abrigo": ["ark-first-hours.svg", "Ilustração de um abrigo inicial e recursos de sobrevivência em ARK."]
};
let updated = 0;
for (const [slug, [asset, alt]] of Object.entries(fixes)) {
  const file = path.join(blog, slug, "index.html");
  if (!fs.existsSync(file)) continue;
  let html = fs.readFileSync(file, "utf8");
  if (!html.includes(oldImage)) continue;
  const image = "https://antrolab.com.br/assets/img/blog/" + asset;
  html = html.replaceAll(oldImage, image);
  const start = html.indexOf('<figure class="ark-article-image">');
  const end = start >= 0 ? html.indexOf("</figure>", start) : -1;
  if (start >= 0 && end >= 0) {
    const figure = '<figure class="ark-article-image"><img fetchpriority="high" src="' + image + '" alt="' + alt + '" width="1200" height="675" loading="eager" decoding="async"><figcaption>Ilustração vetorial original do AntroLab, criada para este guia.</figcaption></figure>';
    html = html.slice(0, start) + figure + html.slice(end + 9);
  }
  const oldAlt = html.match(/<meta property="og:image:alt" content="[^"]*">/);
  if (oldAlt) html = html.replace(oldAlt[0], '<meta property="og:image:alt" content="' + alt + '">');
  html = html.replaceAll('"dateModified":"2026-12-03"', '"dateModified":"2026-12-06"');
  fs.writeFileSync(file, html);
  updated++;
}
console.log(JSON.stringify({ articlePagesReviewed: Object.keys(fixes).length, imagesReplaced: updated }, null, 2));
