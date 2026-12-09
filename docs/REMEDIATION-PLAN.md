# AntroLab — plano de qualidade e pendências operacionais

## Correções automatizadas nesta branch

- O catálogo ignora páginas com noindex e páginas de redirecionamento.
- Os metadados de imagem são incluídos no JSON do catálogo; o navegador não baixa o HTML de cada artigo para descobrir uma capa.
- O JSON do catálogo é minificado para reduzir bytes transferidos.
- Páginas cujo slug termina em -criterios-para-escolher-a-melhor-solucao são retiradas do índice, do catálogo e do sitemap até revisão editorial individual.
- A curadoria preserva páginas em noindex, em vez de reindexá-las automaticamente.
- O workflow valida catálogo, sitemap, canonical e imagens sem ALT.
- O carregamento de anúncios é desativado em páginas institucionais e páginas 404.
- A auditoria de mídia identifica fontes externas que exigem prova de licença.
- O artigo ZIP/RAR foi reescrito para corresponder ao título, com comparação técnica, limitações e fontes primárias.

## Ações que dependem de dados ou decisões do proprietário

1. ads.txt: obter o identificador exato de publisher e a linha oficial fornecida pelo Adsterra/AdSense. Não publicar linhas presumidas.
2. Canal privado LGPD: fornecer um endereço de e-mail operacional sob domínio controlado pelo responsável. O canal público de Issues do GitHub não deve receber solicitações com dados pessoais.
3. Identificação do controlador: confirmar nome/razão social e canal de contato do responsável pelo tratamento antes de completar a política de privacidade.
4. Licenças de imagens: consultar reports/media-license-review.json, guardar comprovantes de licença/autorização e substituir fontes sem autorização comercial demonstrável.
5. Search Console: após publicação, reenviar sitemap e acompanhar Páginas, rastreamento e ações manuais. A automação não pode acessar nem alterar a propriedade do Search Console.
6. AdSense/Adsterra: confirmar consentimento, inventário e categorias no painel dos fornecedores; a auditoria estática não confirma entrega real nem aprovação.
7. Redirecionamentos permanentes: GitHub Pages não oferece regras HTTP 301 configuráveis por arquivo. Para redirects reais, usar Cloudflare Redirect Rules ou outro serviço de edge, com mapeamento validado das URLs antigas.

## Política editorial para artigos em revisão

As páginas em quarentena continuam acessíveis por seus endereços diretos e usam noindex,follow. Não foram apagadas nem redirecionadas, preservando o conteúdo para revisão. Só devem voltar ao índice depois de receber conteúdo original, útil, específico, atualizado e verificado por um editor.

## Limites

Testes automatizados verificam estrutura e consistência. Não substituem revisão factual, teste real em navegadores/dispositivos, auditoria jurídica de licenças, medição de Core Web Vitals ou validação dos painéis de terceiros.
