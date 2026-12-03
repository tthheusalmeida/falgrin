# CLAUDE.md — falgrin

Site institucional da Falgrin (Astro 7, saída estática para FTP na Hostinger). Visão geral e comandos em `README.md`; publicação em `docs/deploy-hostinger.md`.

## Regras
- Saída 100% estática: nada de SSR, adaptadores ou servidor (o 3D e as animações rodam no navegador). O que precisar de back-end fica de fora (o formulário abre o WhatsApp com a mensagem pronta).
- Textos em português (pt-BR); código e commits em inglês (Conventional Commits).
- Dados da empresa só em `src/config/company.ts`; pendências sempre como `<NOME>_DEFAULT`. Nunca inventar CNPJ, clientes, métricas, depoimentos, certificações ou funcionalidades. `npm run company:check` lista o que falta.
- Conteúdo separado da apresentação: textos em `src/data/` e `src/content/legal/`; componentes só renderizam.
- Componentes com uma responsabilidade; lógica testável em `src/lib/` (sem DOM); comportamento do navegador em `src/scripts/` (um módulo por assunto, ligado em `main.ts`).
- Medidas em `rem` (bordas finas em `px`), seções em `dvh`/`dvw`, cores e espaços só pelos tokens de `src/styles/tokens.css`. Sem Google Fonts, CDN nem scripts de terceiros: **Three.js é permitido**, mas só empacotado pelo npm (build próprio), carregado depois da página. **Sem GSAP**: o que dá para fazer em CSS (transições, `animation-timeline`, `position: sticky`) é feito em CSS; o que precisa de código usa `src/scripts/ticker.ts` e `tween.ts`.
- Dourado só para ação e destaque; evitar neon e brilho exagerado. O site **usa um falcão 3D (Three.js) e animações de texto e de seção (CSS)**, que são a identidade dele; o que fica proibido é efeito gratuito e pesado. Toda animação respeita `prefers-reduced-motion` (sem WebGL, com economia de dados ou com movimento reduzido: falcão 3D parado ou SVG, sem coreografia).
- Falcão 3D (`src/scripts/falcon/`, doc em `docs/experimento-3d.md`): fora da Metodologia ele só voa onde **não há texto** (abertura, faixas vazias entre seções e o pouso no canto do formulário); o bico sempre aponta para onde ele vai, nos dois sentidos da rolagem. Lógica (rumo, faixas, abertura, comportamentos) em `src/lib/`, testada; o que é do navegador em `src/scripts/falcon/`. A versão SVG continua como reserva.
- Performance do 3D e das animações: a qualidade desce sozinha (`src/lib/quality.ts`: resolução, teto de quadros e fundo mais leves) quando o aparelho não acompanha; animar só `transform` e `opacity`; não desenhar nem recalcular o falcão fora da tela; não ler layout (`getBoundingClientRect`) a cada quadro, usar cache; sem `will-change` permanente em muitos elementos; fundo em 30 quadros por segundo. Mudou algo aqui, confira com `WEBGL=1 npm run validate`.
- Todo código novo com lógica vem com teste (`when <situação>, should <resultado>`). Antes de entregar: `npm test`, `npm run check`, `npm run build` e `npm run validate`.
- Documentos legais são **modelos sujeitos a revisão jurídica**; não afirmar conformidade.
- Commit só quando pedido; **push e upload (FTP) só com aprovação explícita do usuário**.

## Estado (2026-11-30)
- Branch `experiment/3d-gsap`: home com falcão 3D peregrino, abertura em que ele rasga a tela, voos nas faixas vazias, pouso no formulário e animações de texto e seções em CSS, sem GSAP (nada disso foi publicado ainda).
- Home (cada produto leva ao seu próprio site; sem páginas internas de produto), 7 documentos legais, 404, SEO (sitemap, robots, Open Graph, JSON-LD) e `.htaccess` prontos; validação automática passando.
- Pendências antes de publicar: ver `npm run company:check` (dados da empresa, URLs dos produtos, campos dos Termos de Serviço), `SITE_URL`, revisão jurídica e e-mail da empresa (hoje provisório).
- Mente Coletiva: capturas só da landing; falta print real do app (exige Docker + Firebase).
