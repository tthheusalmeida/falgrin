# CLAUDE.md — falgrin

Site institucional da Falgrin (Astro 7, saída estática para FTP na Hostinger). Visão geral e comandos em `README.md`; publicação em `docs/deploy-hostinger.md`.

## Regras
- Saída 100% estática: nada de SSR, adaptadores ou servidor. O que precisar de back-end fica de fora (o formulário abre o WhatsApp com a mensagem pronta).
- Textos em português (pt-BR); código e commits em inglês (Conventional Commits).
- Dados da empresa só em `src/config/company.ts`; pendências sempre como `<NOME>_DEFAULT`. Nunca inventar CNPJ, clientes, métricas, depoimentos, certificações ou funcionalidades. `npm run company:check` lista o que falta.
- Conteúdo separado da apresentação: textos em `src/data/` e `src/content/legal/`; componentes só renderizam.
- Componentes com uma responsabilidade; lógica testável em `src/lib/` (sem DOM); comportamento do navegador em `src/scripts/` (um módulo por assunto, ligado em `main.ts`).
- Medidas em `rem` (bordas finas em `px`), seções em `dvh`/`dvw`, cores e espaços só pelos tokens de `src/styles/tokens.css`. Sem Google Fonts nem scripts de terceiros.
- Dourado só para ação e destaque; evitar gradientes, neon e efeitos pesados. Toda animação respeita `prefers-reduced-motion`.
- Todo código novo com lógica vem com teste (`when <situação>, should <resultado>`). Antes de entregar: `npm test`, `npm run check`, `npm run build` e `npm run validate`.
- Documentos legais são **modelos sujeitos a revisão jurídica**; não afirmar conformidade.
- Commit só quando pedido; **push e upload (FTP) só com aprovação explícita do usuário**.

## Estado (2026-11-29)
- Home (cada produto leva ao seu próprio site; sem páginas internas de produto), 7 documentos legais, 404, SEO (sitemap, robots, Open Graph, JSON-LD) e `.htaccess` prontos; validação automática passando.
- Pendências antes de publicar: ver `npm run company:check` (dados da empresa, URLs dos produtos, campos dos Termos de Serviço), `SITE_URL`, revisão jurídica e e-mail da empresa (hoje provisório).
- Mente Coletiva: capturas só da landing; falta print real do app (exige Docker + Firebase).
