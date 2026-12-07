# Pendências para revisar

Itens removidos ou deixados vazios de propósito. Quando a informação existir, volte a incluí-la.

## Dados vazios (não aparecem no site)
- `SOCIAL.linkedin` e `SOCIAL.instagram` (`src/config/company.ts`): a empresa ainda não tem perfis. Somem do rodapé e do JSON-LD (`sameAs`).
- `PRODUCTS.homelab.url` e `PRODUCTS.mente-coletiva.url` (`src/data/products.ts`): preencher quando os sites dos produtos subirem. Enquanto vazios, o botão da home fica desativado e o rodapé mostra "site em breve".

## Termos de Serviço (`src/content/legal/termos-de-servico.md`)
Trechos retirados por não haver definição; reincluir quando houver (idealmente com revisão jurídica):
- Seção 3: requisitos adicionais de utilização.
- Seção 6: metas de disponibilidade.
- Seção 7: planos e preços, prazos de vigência e renovação, formas de pagamento.
- Seção 8: condições de assinatura (cobrança recorrente, reajuste, arrependimento). Hoje remete ao site do produto.
- Seção 9: como cancelar. Hoje remete ao site do produto.
- Seção 12: limitações de responsabilidade adicionais.
- Seção 13: canais e horários de suporte.
- Seção 15: condições de suspensão de acesso.

## Site
- `SITE_URL`: `https://falgrin.com.br`, definido na variável `SITE_URL` do GitHub (CI/CD). Para build local, use `SITE_URL=https://falgrin.com.br`.
- Revisão jurídica de todos os documentos legais e e-mail definitivo da empresa (hoje provisório).
