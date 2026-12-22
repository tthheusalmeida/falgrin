/**
 * Validação do site construído (dist/). Rode `npm run build` antes.
 *   1. Estático: toda página tem título, descrição, canonical, um <h1>, imagens com alt, sem {{tokens}};
 *      todo link e recurso interno (e âncora #id) existe em dist/.
 *   2. Navegador (Edge) em celular, tablet e desktop: sem erro de console, sem rolagem horizontal,
 *      acessibilidade (axe-core: critical e serious) com movimento reduzido para medir o contraste final.
 *   3. Interações: menu móvel, botão de voltar ao topo, formulário (erros, sucesso, anti-robô) e abas de produto.
 * Saída: resumo no terminal; código 1 se algo falhar. Capturas ficam em .validate/.
 */
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { createRequire } from "node:module";
import { launchBrowser } from "./lib/browser.mjs";
import { serve } from "./lib/static-server.mjs";

const require = createRequire(import.meta.url);
const DIST = resolve("dist");
const failures = [];
const fail = (where, message) => failures.push(`${where}: ${message}`);
const ok = (message) => console.log(`  ok  ${message}`);

if (!existsSync(DIST)) {
  console.error("dist/ não existe: rode `npm run build` primeiro.");
  process.exit(1);
}

/* ---------- 1. estático ---------- */
function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith(".html") ? [path] : [];
  });
}

const pages = htmlFiles(DIST);
const urlOf = (file) => "/" + relative(DIST, file).split(sep).join("/").replace(/index\.html$/, "");
const pageHtml = new Map(pages.map((file) => [urlOf(file), readFileSync(file, "utf8")]));
const ids = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

function resolveInternal(from, href) {
  const [path, hash] = href.split("#");
  const clean = path.split("?")[0];
  const target = clean === "" ? from : clean.startsWith("/") ? clean : new URL(clean, "http://x" + from).pathname;
  return { target, hash };
}

console.log("\n[1/3] Conferência estática");
for (const [url, html] of pageHtml) {
  const here = url === "/404.html" ? "/404.html" : url;
  if (!/<title>[^<]{5,}<\/title>/.test(html)) fail(here, "sem <title>");
  if (!/<meta name="description" content="[^"]{20,}"/.test(html)) fail(here, "sem meta description");
  if (!/<link rel="canonical"/.test(html)) fail(here, "sem canonical");
  if (!/<meta property="og:image" content="https?:\/\/[^"]+"/.test(html)) fail(here, "sem og:image absoluta");
  if (!/<meta property="og:image:alt" content="[^"]{10,}"/.test(html)) fail(here, "sem og:image:alt");
  for (const block of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(block[1]); } catch { fail(here, "JSON-LD inválido"); }
  }
  if (!/<html lang="pt-BR"/.test(html)) fail(here, "sem lang=pt-BR");
  const h1s = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1s !== 1) fail(here, `esperava 1 <h1>, achou ${h1s}`);
  if (/\{\{\w+\}\}/.test(html)) fail(here, "token {{...}} sem substituir");
  // `alt=""` (decorativa) sai como `alt` sem valor no HTML minificado; só a ausência do atributo é erro
  for (const img of html.matchAll(/<img\b[^>]*>/g)) if (!/\salt(=|\s|>)/.test(img[0])) fail(here, `imagem sem alt: ${img[0].slice(0, 80)}`);

  for (const match of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const value = match[1];
    if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(value)) continue;
    const { target, hash } = resolveInternal(url, value);
    const asPage = pageHtml.get(target.endsWith("/") ? target : target + "/") ?? pageHtml.get(target);
    const asFile = existsSync(join(DIST, target)) && statSync(join(DIST, target)).isFile();
    if (!asPage && !asFile) fail(here, `link/recurso interno quebrado: ${value}`);
    else if (hash && asPage && !ids(asPage).has(hash)) fail(here, `âncora inexistente: ${value}`);
  }
}
ok(`${pages.length} páginas conferidas (SEO, alt, links internos, âncoras)`);
for (const file of ["sitemap-index.xml", "robots.txt", ".htaccess", "favicon.svg", "og/og-default.png"]) {
  if (existsSync(join(DIST, file))) ok(`${file} presente`);
  else fail("dist", `${file} ausente`);
}

/* ---------- 2. navegador ---------- */
const server = await serve(DIST);
const browser = await launchBrowser();
const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const VIEWPORTS = [
  { name: "celular", width: 390, height: 844 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "desktop", width: 1440, height: 900 },
];
const paths = [...pageHtml.keys()].filter((url) => url !== "/404.html").concat("/pagina-inexistente/");

console.log("\n[2/3] Navegador (console, rolagem horizontal, acessibilidade)");
for (const viewport of VIEWPORTS) {
  const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, reducedMotion: "reduce" });
  for (const path of paths) {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => message.type() === "error" && !message.text().includes("404") && errors.push(message.text()));
    await page.goto(server.url + path, { waitUntil: "networkidle" });
    const label = `${viewport.name} ${path}`;
    errors.forEach((error) => fail(label, `erro de console: ${error}`));

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 0) fail(label, `rolagem horizontal de ${overflow}px`);

    await page.addScriptTag({ content: axeSource });
    const violations = await page.evaluate(async () => {
      const result = await window.axe.run(document, { resultTypes: ["violations"] });
      return result.violations.filter((v) => v.impact === "critical" || v.impact === "serious").map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.slice(0, 3).map((n) => n.target.join(" ")) }));
    });
    violations.forEach((v) => fail(label, `axe ${v.impact} ${v.id}: ${v.nodes.join(" | ")}`));
    await page.close();
  }
  await context.close();
  ok(`${viewport.name} (${viewport.width}px): ${paths.length} páginas`);
}

/* ---------- 3. interações ---------- */
console.log("\n[3/3] Interações");

{
  // menu móvel
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto(server.url + "/", { waitUntil: "networkidle" });
  const toggle = page.locator("[data-menu-toggle]");
  await toggle.click();
  const opened = (await toggle.getAttribute("aria-expanded")) === "true" && (await page.locator("#site-nav").isVisible());
  opened ? ok("menu móvel abre") : fail("menu móvel", "não abriu");
  await page.keyboard.press("Escape");
  (await toggle.getAttribute("aria-expanded")) === "false" ? ok("menu móvel fecha com Esc") : fail("menu móvel", "Esc não fechou");
  await toggle.click();
  await page.locator("#site-nav a", { hasText: "Serviços" }).click();
  await page.waitForTimeout(600);
  (await toggle.getAttribute("aria-expanded")) === "false" ? ok("menu móvel fecha ao escolher um item") : fail("menu móvel", "não fechou ao navegar");
  await context.close();
}

{
  // botão de voltar ao topo
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(server.url + "/", { waitUntil: "networkidle" });
  const button = page.locator("[data-back-to-top]");
  (await button.getAttribute("data-visible")) === null ? ok("voltar ao topo escondido no início") : fail("voltar ao topo", "visível no topo");
  await page.evaluate(() => window.scrollTo(0, 1200));
  await page.waitForTimeout(1200); // com WebGL por software (WEBGL=1) a página demora mais para responder
  (await button.getAttribute("data-visible")) !== null ? ok("voltar ao topo aparece após rolar") : fail("voltar ao topo", "não apareceu");
  (await button.getAttribute("data-complete")) === null ? ok("anel ainda não completo no meio da página") : fail("voltar ao topo", "completo cedo demais");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(1200); // com WebGL por software (WEBGL=1) a página demora mais para responder
  (await button.getAttribute("data-complete")) !== null ? ok("botão muda de cor ao chegar ao fim") : fail("voltar ao topo", "não completou no fim");
  await button.click();
  await page.waitForFunction(() => window.scrollY < 5, null, { timeout: 5000 }).then(() => ok("clique volta ao topo")).catch(() => fail("voltar ao topo", "não voltou ao topo"));
  await context.close();
}

{
  // formulário
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.addInitScript(() => {
    window.__opened = [];
    window.open = (url) => (window.__opened.push(url), {});
  });
  await page.goto(server.url + "/?interesse=Automa%C3%A7%C3%A3o#contato", { waitUntil: "networkidle" });
  (await page.locator("#cf-interest").inputValue()) === "Automação" ? ok("?interesse= pré-seleciona o tipo de interesse") : fail("formulário", "interesse não pré-selecionado");

  await page.locator("form[data-contact-form] button[type=submit]").click();
  const errorCount = await page.locator("[data-error-for]:not(:empty)").count();
  errorCount >= 4 ? ok(`envio vazio mostra ${errorCount} erros`) : fail("formulário", `esperava erros, achou ${errorCount}`);
  (await page.evaluate(() => document.activeElement?.id)) === "cf-name" ? ok("foco vai ao primeiro campo inválido") : fail("formulário", "foco não foi ao primeiro erro");

  await page.fill("#cf-name", "Ana Souza");
  await page.fill("#cf-email", "ana@empresa.com.br");
  await page.fill("#cf-message", "Preciso automatizar o fechamento mensal da empresa.");
  await page.check("input[name=privacy]");
  await page.locator("form[data-contact-form] button[type=submit]").click();
  await page.waitForSelector("[data-contact-result]:not([hidden])");
  const opened = await page.evaluate(() => window.__opened);
  opened.length === 1 && opened[0].startsWith("https://wa.me/5538999460104?text=") ? ok("envio válido abre o WhatsApp com a mensagem") : fail("formulário", `WhatsApp não abriu corretamente: ${JSON.stringify(opened)}`);
  const text = decodeURIComponent(opened[0] ?? "");
  text.includes("Interesse: Automação") && text.includes("Ana Souza") ? ok("mensagem traz nome e interesse") : fail("formulário", "mensagem incompleta");
  (await page.locator("[data-result-mail]").getAttribute("href"))?.startsWith("mailto:") ? ok("alternativa por e-mail disponível") : fail("formulário", "sem mailto");

  await page.click("[data-result-reset]");
  await page.fill("#cf-name", "Robô");
  await page.fill("#cf-email", "robo@spam.com");
  await page.selectOption("#cf-interest", "Outros");
  await page.fill("#cf-message", "Mensagem automática de teste de spam.");
  await page.check("input[name=privacy]");
  await page.evaluate(() => (document.querySelector("#cf-website").value = "http://spam.example"));
  await page.locator("form[data-contact-form] button[type=submit]").click();
  await page.waitForSelector("[data-contact-result]:not([hidden])");
  (await page.evaluate(() => window.__opened.length)) === 1 ? ok("campo-isca preenchido não abre o WhatsApp") : fail("formulário", "robô conseguiu abrir o WhatsApp");
  await context.close();
}

{
  // abas de produto
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(server.url + "/", { waitUntil: "networkidle" });
  const media = page.locator("[data-media]:has([role=tab])").first(); // nem todo produto tem abas
  const tabs = media.locator("[role=tab]");
  await tabs.nth(0).focus();
  await page.keyboard.press("ArrowRight");
  const selected = await tabs.nth(1).getAttribute("aria-selected");
  const visible = await media.locator("[data-panel]:not([hidden])").count();
  selected === "true" && visible === 1 ? ok("abas de produto: seta direita troca o painel") : fail("abas", "troca de painel falhou");
  const src = await media.locator("[data-panel]:not([hidden]) video").getAttribute("src");
  src === null ? ok("com movimento reduzido o vídeo não carrega sozinho") : fail("abas", "vídeo carregou com movimento reduzido");
  // não existe página interna de produto: o botão leva ao site do produto ou fica desativado até ele existir
  const productPages = [...pageHtml.keys()].filter((url) => url.startsWith("/produtos/"));
  productPages.length === 0 ? ok("sem páginas internas de produto") : fail("produtos", `páginas internas inesperadas: ${productPages.join(", ")}`);
  const buttons = page.locator(".showcase__actions .btn");
  const total = await buttons.count();
  for (let i = 0; i < total; i++) {
    const href = await buttons.nth(i).getAttribute("href");
    const disabled = await buttons.nth(i).isDisabled().catch(() => false);
    href?.startsWith("https://") || disabled ? ok(`botão do produto ${i + 1}: ${href ?? "desativado (site em breve)"}`) : fail("produtos", `botão ${i + 1} sem site e sem estar desativado`);
  }
  await context.close();
}

await browser.close();
server.close();

console.log("");
if (failures.length) {
  console.log(`FALHAS (${failures.length}):`);
  failures.forEach((item) => console.log(`  x ${item}`));
  process.exit(1);
}
console.log("Tudo validado.");
