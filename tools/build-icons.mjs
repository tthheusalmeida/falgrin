/**
 * Gera os PNGs de identidade a partir do SVG do símbolo: favicon 48, apple-touch 180 e a imagem
 * de compartilhamento (Open Graph, 1200x630). Usa o Edge instalado, sem baixar navegador.
 * Uso: npm run icons:build   (rode `npm run logo:build` antes se o símbolo mudou)
 */
import { readFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { launchBrowser } from "./lib/browser.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// embutidas em base64: páginas montadas com setContent não carregam arquivos locais
const fontUrl = (file) => `data:font/woff2;base64,${readFileSync(resolve(ROOT, "public/fonts", file)).toString("base64")}`;
const faviconSvg = readFileSync(resolve(ROOT, "public/favicon.svg"), "utf8");
const markSvg = readFileSync(resolve(ROOT, "public/brand/falgrin-mark-dark.svg"), "utf8");

const FONTS = `
  @font-face { font-family: Sora; font-weight: 100 800; src: url(${fontUrl("sora-latin.woff2")}); }
  @font-face { font-family: Inter; font-weight: 400 800; src: url(${fontUrl("inter-latin.woff2")}); }
  @font-face { font-family: "JetBrains Mono"; font-weight: 400 500; src: url(${fontUrl("jetbrains-mono-latin.woff2")}); }`;

const ogHtml = `<!doctype html><meta charset="utf-8"><style>${FONTS}
  * { box-sizing: border-box; margin: 0 }
  body { inline-size: 1200px; block-size: 630px; background: #080808; color: #fff; font-family: Inter; position: relative; overflow: hidden }
  .glow { position: absolute; inset: 0; background: radial-gradient(640px 420px at 78% 50%, rgb(242 181 28 / .12), transparent 70%) }
  .mark { position: absolute; inset-inline-end: 56px; inset-block-start: 150px; inline-size: 540px }
  .copy { position: absolute; inset-inline-start: 72px; inset-block-start: 0; block-size: 630px; display: flex; flex-direction: column; justify-content: center; gap: 22px }
  .brand { font-family: Sora; font-weight: 700; font-size: 34px; letter-spacing: .3em }
  .tag { font-family: "JetBrains Mono"; font-size: 15px; letter-spacing: .18em; text-transform: uppercase; color: #F2B51C }
  h1 { font-family: Sora; font-weight: 600; font-size: 64px; line-height: 1.06; letter-spacing: -.03em }
  h1 em { font-style: normal; color: #F2B51C }
  .line { inline-size: 88px; block-size: 3px; background: #F2B51C }
</style><div class="glow"></div><div class="mark">${markSvg}</div>
<div class="copy"><p class="brand">FALGRIN</p><div class="line"></div>
<h1>Tecnologia<br>com <em>visão</em>.<br>Soluções<br>com <em>precisão</em>.</h1>
<p class="tag">Software · IA aplicada · Produtos próprios</p></div>`;

const iconHtml = (size) =>
  `<!doctype html><style>*{margin:0}body{inline-size:${size}px;block-size:${size}px}svg{inline-size:100%;block-size:100%;display:block}</style>${faviconSvg}`;

mkdirSync(resolve(ROOT, "public/og"), { recursive: true });
const browser = await launchBrowser();

async function render(html, width, height, out) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: resolve(ROOT, out), omitBackground: false });
  await page.close();
  console.log(`gerado ${out}`);
}

await render(iconHtml(48), 48, 48, "public/favicon-48.png");
await render(iconHtml(180), 180, 180, "public/apple-touch-icon.png");
await render(ogHtml, 1200, 630, "public/og/og-default.png");
await browser.close();
