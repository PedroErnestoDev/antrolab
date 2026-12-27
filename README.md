# AntroLab

**Ferramentas gratuitas e guias de tecnologia para o dia a dia.** A AntroLab é um projeto independente que reúne utilitários online, tutoriais e comparativos de produtos em um site estático.

[Acessar o site](https://antrolab.com.br/) · [Explorar as ferramentas](https://antrolab.com.br/ferramentas/) · [Ler o blog](https://antrolab.com.br/blog/)

## Como a AntroLab é produzida

**ChatGPT e Muse são as IAs usadas até o momento e têm um papel central na criação e na evolução da AntroLab.** Elas são responsáveis por parte do trabalho técnico e editorial do projeto, desde a elaboração de código e a revisão de melhorias no site até a estruturação de pautas, a redação e a atualização de artigos. A direção do projeto e as decisões de publicação cabem à manutenção do site.

O volume de commits reflete esse ritmo de trabalho. O histórico registra publicações em lote, revisões editoriais, atualizações do catálogo e do sitemap, correções de links e ajustes de interface. Mudanças menores também são registradas separadamente quando isso facilita acompanhar e revisar o que mudou.

## Blog

O blog ajuda o leitor a resolver problemas comuns, entender recursos digitais e comparar produtos antes de decidir. O catálogo reúne conteúdos em português e o projeto mantém versões em [inglês](https://antrolab.com.br/en/) e [espanhol](https://antrolab.com.br/es/).

| O que você encontra | Exemplos |
| --- | --- |
| Guias para resolver problemas | [Melhorar o sinal de Wi-Fi em casa](https://antrolab.com.br/blog/como-melhorar-sinal-wifi-em-casa/) e [entender por que o celular esquenta](https://antrolab.com.br/blog/celular-esquentando-causas-o-que-fazer/) |
| Comparativos de produtos | [Apple Watch Ultra 3 e Garmin Fenix 8](https://antrolab.com.br/blog/apple-watch-ultra-3-vs-garmin-fenix-8/) e [Pixel 10 Pro e iPhone 17 Pro](https://antrolab.com.br/blog/pixel-10-pro-vs-iphone-17-pro/) |
| Tutoriais para usar com as ferramentas | [Comprimir imagens](https://antrolab.com.br/blog/como-comprimir-imagem-online/), [escolher entre WebP, JPG e PNG](https://antrolab.com.br/blog/webp-jpg-png-diferencas/) e [criar um QR Code](https://antrolab.com.br/blog/como-criar-qr-code/) |

## Ferramentas

| Categoria | Ferramentas |
| --- | --- |
| Imagens | [Comprimir](https://antrolab.com.br/ferramentas/compressor-imagem/), [converter](https://antrolab.com.br/ferramentas/conversor-imagem/) e [redimensionar](https://antrolab.com.br/ferramentas/redimensionador/). Conversões diretas de [PNG para WebP](https://antrolab.com.br/ferramentas/png-webp/) e [JPG para PNG](https://antrolab.com.br/ferramentas/jpg-png/). |
| Texto | [Contar palavras e caracteres](https://antrolab.com.br/ferramentas/contador-palavras/) e [formatar texto](https://antrolab.com.br/ferramentas/formatador-texto/). |
| Utilidades | [Gerar QR Code](https://antrolab.com.br/ferramentas/qr-code/). |

O catálogo tem busca, filtros por categoria e interface responsiva com tema claro e escuro. As ferramentas processam os dados no navegador sempre que possível. Preferências de tema, histórico e consentimento são armazenados localmente. Google Analytics 4 e Adsterra são carregados conforme as preferências de consentimento.

## Desenvolvimento local

O site usa HTML5, CSS3 e JavaScript Vanilla. Para testar em uma cópia do repositório, execute na raiz, com Python 3 instalado:

```sh
python3 -m http.server 8000
```

Abra [localhost:8000](http://localhost:8000/). O servidor local permite testar os caminhos absolutos usados pelo site, como `/blog/` e `/ferramentas/`.

## Verificações e publicação

- O [workflow de qualidade](.github/workflows/quality.yml) usa Node.js 22 para verificar a sintaxe JavaScript, validar catálogo e sitemap, incluindo versões localizadas, e auditar conteúdo, links internos, imagens e SEO.
- O [checklist de QA](docs/QA-CHECKLIST.md) cobre testes manuais de navegação, responsividade, ferramentas e consentimento.
- O GitHub Pages publica os arquivos estáticos da raiz de `main`, sem etapa de build. O [CNAME](CNAME) define o domínio `antrolab.com.br`.
- Para sugerir uma correção em um artigo ou relatar um problema em uma ferramenta, use a [página de contato](https://antrolab.com.br/contato/) e inclua o endereço da página.

## Publicar alterações do catálogo

Depois de atualizar os catálogos, execute `node scripts/publish-static.mjs` e inclua os HTMLs e o sitemap regenerados no commit. O comando atualiza os seis destaques de cada idioma e as páginas de arquivo com 60 entradas. Ao reduzir o número de páginas, revise os arquivos obsoletos e os redirecionamentos antes de publicar.

Valide com `node scripts/validate-site.mjs`, `node scripts/validate-localized-site.mjs`, `node scripts/audit-sitewide-seo.mjs` e `node scripts/check-runtime.mjs`. A auditoria profunda grava relatórios em reports/. A correção de links antigos agora depende da opção explícita `--fix`.

A publicidade fica desativada nas páginas de processamento das ferramentas e nos arquivos de navegação. Eventos de uso medem a ação e a ferramenta sem enviar conteúdo de arquivo, textos ou o termo da busca nos eventos personalizados. O evento article_end_view registra visibilidade do fim do artigo e não comprova leitura integral.
