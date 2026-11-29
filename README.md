# Falgrin

Site institucional da **Falgrin de Falcão Peregrino**: produtos próprios (HomeLab e Mente Coletiva), serviços de software, IA aplicada e consultoria.

**Astro 7, saída 100% estática** (`dist/`), pronta para subir por FTP na Hostinger. Sem framework de UI: CSS próprio com tokens em `rem`, ~10 KB de JavaScript no total e build de ~2 s.

## Comandos

```
npm install
npm run dev              # desenvolvimento em localhost:4321
npm run build            # gera dist/
npm run preview          # serve dist/ localmente
npm test                 # testes unitários (node:test, sem dependência extra)
npm run check            # tipos (astro check)
npm run validate         # valida dist/: links, SEO, acessibilidade (axe), interações, 3 tamanhos de tela
npm run versions:sync    # lê a última tag (vX.Y.Z) dos repositórios dos produtos (roda sozinho antes do build)
npm run company:check    # lista o que ainda está como *_DEFAULT (barra o deploy)
npm run logo:build       # vetoriza o símbolo (design/source/) e gera as variantes SVG
npm run icons:build      # favicon, apple-touch e imagem de compartilhamento (Open Graph)
```

`validate` e `icons:build` usam o Microsoft Edge já instalado (via `playwright-core`), sem baixar navegador.

## Onde editar

| O quê | Arquivo |
| --- | --- |
| Razão social, CNPJ, endereço, e-mails, WhatsApp, redes | `src/config/company.ts` |
| Produtos (textos, status, versão, URL, capturas) | `src/data/products.ts` |
| Serviços, FAQ, textos de marca e metodologia, fundador | `src/data/*.ts` |
| Documentos legais (Markdown, com `{{tokens}}` da empresa) | `src/content/legal/*.md` |
| Cores, fontes, espaços, curvas de movimento | `src/styles/tokens.css` |

**Regra dos dados pendentes:** tudo que ainda não existe vale `<NOME>_DEFAULT` e aparece assim, visível, no site. `npm run company:check` lista as pendências e falha enquanto houver alguma.

## Estrutura

```
src/
  config/        dados da empresa e do site (únicos lugares)
  data/          conteúdo tipado: produtos, serviços, marca, FAQ, fundador, navegação
  content/legal/ documentos legais em Markdown
  lib/           lógica pura e testada (formulário, WhatsApp, scroll, placeholders)
  scripts/       comportamento no navegador, um módulo por responsabilidade
  components/    ui (botão, ícone…), falcon (símbolo, linhas de voo), layout, sections, product, contact
  layouts/       base e legal
  pages/         home, produtos/[slug], [legal], 404, robots.txt
  styles/        tokens, fontes, base, layout, motion
tools/           scripts de build, vetorização, validação
tests/           testes unitários
design/source/   logo original (PNG)
```

## Identidade e movimento

Preto `#080808`, grafite `#181818`, branco e dourado `#F2B51C` (o dourado é de ação: botões, linhas, indicadores). O símbolo do falcão é inline e tem versão reversa para fundo escuro. O movimento segue as fases do voo: observar (quieto), mergulhar (rápido e preciso) e pousar (suave). Tudo respeita `prefers-reduced-motion`.

## Deploy

Veja [`docs/deploy-hostinger.md`](docs/deploy-hostinger.md). Nada é publicado automaticamente.
