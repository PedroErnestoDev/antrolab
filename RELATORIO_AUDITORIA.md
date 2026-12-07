# Relatório de auditoria — AntroLab

**Data:** 06/12/2026  
**Repositório:** https://github.com/PedroErnestoDev/antrolab  
**Branch de trabalho:** `audit/antrolab-media-cleanup-2026-12-06`  
**Escopo inventariado:** 1.306 arquivos de conteúdo com extensões HTML/Markdown/JSX similares dentro de `blog/`.

## Critério aplicado

Foram removidos blocos de imagem externos cuja licença comercial/editorial não estava comprovada pelo próprio código, URL ou legenda. A hospedagem em CDN, loja ou domínio de fabricante, isoladamente, não comprova autorização de reutilização. Para evitar manter mídia sem base documental, a limpeza também removeu as referências correspondentes em `og:image`, `twitter:image` e `image` do JSON-LD. Textos, títulos, estilos e demais componentes foram preservados.

## Imagens removidas

### `blog/apple-watch-se-3-vs-melhores-smartwatches-mesma-faixa-preco/index.html`

1. **REMOVIDA** — `https://i5.walmartimages.com/seo/Apple-Watch-SE-Midnight-GPS-Cellular-S-M-44mm_38633545-2429-43a5-a7e0-013e4d918ff0.9affa5c1d489916b8ecdd607b4ddd327.jpeg`  
   - Alt: Apple Watch SE 3 com caixa de alumínio meia-noite e pulseira esportiva preta  
   - Legenda: Apple Watch SE 3. Imagem ilustrativa do produto; consulte a ficha técnica oficial da Apple .  
   - Motivo: imagem externa de loja/CDN/portal ou asset de fabricante sem licença/termo de uso editorial explícito comprovado no artigo.
2. **REMOVIDA** — `https://static01.galaxus.com/productimages/3/4/6/7/4/6/4/2/4/7/1/9/4/4/2/8/3/0/7/019933ad-b655-768e-907f-5146395f5b2e_sea.jpeg`  
   - Alt: Apple Watch SE 3 estelar com tela Retina Sempre Ativa e pulseira clara  
   - Legenda: Apple Watch SE 3. Consulte os detalhes técnicos no suporte oficial da Apple .  
   - Motivo: imagem externa de loja/CDN/portal ou asset de fabricante sem licença/termo de uso editorial explícito comprovado no artigo.
3. **REMOVIDA** — `https://images.samsung.com/hk_en/galaxy-watch8/feature/galaxy-watch8-band-sport-band-tb-graphite.jpg?imbypass=true`  
   - Alt: Samsung Galaxy Watch8 grafite com pulseira esportiva e tela circular  
   - Legenda: Samsung Galaxy Watch8. Imagem de produto da Samsung; veja a apresentação oficial da linha .  
   - Motivo: imagem externa de loja/CDN/portal ou asset de fabricante sem licença/termo de uso editorial explícito comprovado no artigo.
4. **REMOVIDA** — `https://trackbetter.com/cdn/shop/files/Garmin-Venu-3-Black-1_3a521915-2547-4078-9724-5279c464ffbf.jpg?v=1732586685`  
   - Alt: Garmin Venu 3 preto com tela AMOLED e monitoramento de frequência cardíaca  
   - Legenda: Garmin Venu 3. Imagem ilustrativa do modelo; confira a página oficial da Garmin para especificações e suporte.  
   - Motivo: imagem externa de loja/CDN/portal ou asset de fabricante sem licença/termo de uso editorial explícito comprovado no artigo.
5. **REMOVIDA** — `https://publicwatch.com/cdn/shop/files/download-2024-10-08T182822.540.png?v=1729132165`  
   - Alt: Huawei Watch GT 5 Pro de titânio com mostrador azul e pulseira metálica  
   - Legenda: Huawei Watch GT 5 Pro. Imagem de produto; confira as especificações oficiais da Huawei .  
   - Motivo: imagem externa de loja/CDN/portal ou asset de fabricante sem licença/termo de uso editorial explícito comprovado no artigo.
6. **REMOVIDA** — `https://amazfit.hk/cdn/shop/files/A2430Black-3.png?v=1750835486&width=1500`  
   - Alt: Amazfit Balance 2 preto com tela AMOLED redonda e métricas esportivas  
   - Legenda: Amazfit Balance 2. Imagem de produto; consulte a página oficial da Amazfit Brasil .  
   - Motivo: imagem externa de loja/CDN/portal ou asset de fabricante sem licença/termo de uso editorial explícito comprovado no artigo.

### `blog/melhores-smartwatches-baratos-alternativas-redmi-watch-5-active/index.html`

1. **REMOVIDA** — `https://img.global.news.samsung.com/br/wp-content/uploads/2024/02/Imagem1-3.jpg`  
   - Alt: Samsung Galaxy Fit3 em três cores, com tela AMOLED  
   - Legenda: Samsung Galaxy Fit3. Imagem de divulgação da Samsung .  
   - Motivo: imagem externa de loja/CDN/portal ou asset de fabricante sem licença/termo de uso editorial explícito comprovado no artigo.
2. **REMOVIDA** — `https://i02.appmifile.com/21_operator_sg/11/09/2024/f8a50098a7b836091ff2615e7a72360f.jpg`  
   - Alt: Redmi Watch 5 Active preto e prata com tela quadrada de 2 polegadas  
   - Legenda: Redmi Watch 5 Active. Imagem de divulgação da Xiaomi Brasil .  
   - Motivo: imagem externa de loja/CDN/portal ou asset de fabricante sem licença/termo de uso editorial explícito comprovado no artigo.
3. **REMOVIDA** — `https://img.global.news.samsung.com/br/wp-content/uploads/2024/02/Imagem1-3.jpg`  
   - Alt: Pulseira Samsung Galaxy Fit3 com tela AMOLED e estrutura de alumínio  
   - Legenda: Galaxy Fit3 — divulgação oficial da Samsung .  
   - Motivo: imagem externa de loja/CDN/portal ou asset de fabricante sem licença/termo de uso editorial explícito comprovado no artigo.
4. **REMOVIDA** — `https://consumer.huawei.com/dam/content/dam/huawei-cbg-site/common/mkt/pdp/wearables/band10/images/hero/huawei-band-10-kv-xs.jpg`  
   - Alt: Huawei Band 10 em diferentes cores com tela AMOLED  
   - Legenda: Huawei Band 10. Imagem de divulgação da Huawei .  
   - Motivo: imagem externa de loja/CDN/portal ou asset de fabricante sem licença/termo de uso editorial explícito comprovado no artigo.
5. **REMOVIDA** — `https://img.al-style.kz/77889_1.jpg`  
   - Alt: Xiaomi Smart Band 10 preta com tela AMOLED vertical  
   - Legenda: Xiaomi Smart Band 10. Consulte as especificações oficiais da Xiaomi .  
   - Motivo: imagem externa de loja/CDN/portal ou asset de fabricante sem licença/termo de uso editorial explícito comprovado no artigo.
6. **REMOVIDA** — `https://i05.appmifile.com/870_item_es/09/10/2024/e8dbe7f5cb45b7e7e3ad96c77612a956.png`  
   - Alt: Redmi Watch 5 Lite dourado claro com tela AMOLED e pulseira clara  
   - Legenda: Redmi Watch 5 Lite. Imagem de produto Xiaomi; confira a ficha técnica oficial .  
   - Motivo: imagem externa de loja/CDN/portal ou asset de fabricante sem licença/termo de uso editorial explícito comprovado no artigo.

### `blog/qual-console-comprar-para-jogar-gta-6-ps5-xbox-series/index.html`

1. **REMOVIDA** — `https://www.maxgaming.no/bilder/artiklar/liten/28753_S.jpg`  
   - Alt: Console PlayStation 5 Slim com controle DualSense  
   - Legenda: PlayStation 5 Slim. Imagem ilustrativa do produto. Consulte a página oficial do PlayStation 5 .  
   - Motivo: imagem externa de loja/CDN/portal ou asset de fabricante sem licença/termo de uso editorial explícito comprovado no artigo.
2. **REMOVIDA** — `https://www.maxgaming.no/bilder/artiklar/liten/28753_S.jpg`  
   - Alt: PlayStation 5 Slim branco com controle DualSense  
   - Legenda: PS5 Slim com leitor. A disponibilidade de leitor e capacidade depende da versão anunciada.  
   - Motivo: imagem externa de loja/CDN/portal ou asset de fabricante sem licença/termo de uso editorial explícito comprovado no artigo.
3. **REMOVIDA** — `https://www.maxgaming.dk/bilder/artiklar/zoom/32225_1.jpg?m=1726735961`  
   - Alt: Console PlayStation 5 Pro branco com controle DualSense  
   - Legenda: PS5 Pro. A unidade de disco é vendida separadamente para este modelo.  
   - Motivo: imagem externa de loja/CDN/portal ou asset de fabricante sem licença/termo de uso editorial explícito comprovado no artigo.
4. **REMOVIDA** — `https://assets.xboxservices.com/assets/07/a9/07a93846-20c6-4ccd-9b0a-88718a99f894.png?n=389964_Hero-Gallery-0_A2_857x676.png`  
   - Alt: Xbox Series S branco com controle sem fio  
   - Legenda: Xbox Series S. Imagem oficial da Microsoft Xbox .  
   - Motivo: imagem externa de loja/CDN/portal ou asset de fabricante sem licença/termo de uso editorial explícito comprovado no artigo.
5. **REMOVIDA** — `https://cms-assets.xboxservices.com/assets/70/73/7073f8d2-dfa2-48e8-b8dc-54525fcc45ea.png?n=HMC-Series-X_BuyBox_02_Image_829x799.png`  
   - Alt: Xbox Series X preto com controle sem fio  
   - Legenda: Xbox Series X. Imagem oficial da Microsoft Xbox .  
   - Motivo: imagem externa de loja/CDN/portal ou asset de fabricante sem licença/termo de uso editorial explícito comprovado no artigo.

## Imagens mantidas

Nenhuma imagem inline foi mantida nos três artigos alterados. As imagens removidas não tinham comprovação documental de licença compatível com a reutilização no AntroLab. Não foram substituídas por imagens aleatórias.

## Arquivos alterados

- `blog/apple-watch-se-3-vs-melhores-smartwatches-mesma-faixa-preco/index.html` — removidos 6 blocos `figure` e metadados de imagem associados.
- `blog/melhores-smartwatches-baratos-alternativas-redmi-watch-5-active/index.html` — removidos 6 blocos `figure` e metadados de imagem associados.
- `blog/qual-console-comprar-para-jogar-gta-6-ps5-xbox-series/index.html` — removidos 5 blocos `figure` e metadados de imagem associados.

## Alertas de texto e fontes

- A remoção de imagens não valida automaticamente os direitos autorais do texto.
- A inspeção do código permite identificar citações explícitas e atribuições ausentes, mas não comprova plágio textual sem comparação integral com fontes externas.
- Nos artigos comparativos, números de autonomia, sensores, compatibilidade, especificações e preços devem apontar para páginas oficiais dos fabricantes ou fontes primárias, com data de consulta para preços.
- Não foi feita reescrita editorial nem alteração dos textos para evitar modificar estilo e estrutura.
- **Limitação de escopo:** os 1.306 arquivos foram inventariados pela árvore do repositório; a limpeza detalhada executada nesta rodada incidiu sobre os três artigos com blocos de imagem identificados na inspeção dos arquivos de maior porte. Este relatório não certifica que os outros 1.303 arquivos estejam livres de mídias ou problemas de atribuição.

## Antes do merge/push

Revise os diffs e confirme visualmente as páginas. Se o relatório não for desejado no site, apague `RELATORIO_AUDITORIA.md` antes de integrar a branch à publicação.
