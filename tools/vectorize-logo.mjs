/**
 * Vetoriza o símbolo do falcão (design/source/falgrin-logo-original.png) em duas camadas:
 *   - tinta (o preto da silhueta, com os furos do olho e do bico)
 *   - dourado (a crista e o peito), levemente expandido para ficar por baixo da tinta, sem frestas.
 *
 * Saídas:
 *   src/assets/brand/falcon-paths.json   caminhos + viewBox (usados pelo componente FalconMark.astro)
 *   public/brand/*.svg                   variantes prontas (fundo escuro, fundo claro, favicon)
 *
 * Uso: npm run logo:build
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { PNG } = require("pngjs");
const { Potrace } = require("potrace");

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = resolve(ROOT, "design/source/falgrin-logo-original.png");
const PAD = 10;
const GOLD_GROW = 2;

const COLORS = {
  gold: "#F2B51C",
  inkOnDark: "#F4F1EA",
  inkOnLight: "#080808",
};

/** Lê o PNG e devolve as máscaras (1 = pixel da camada) já recortadas ao conteúdo. */
function buildMasks() {
  const png = PNG.sync.read(readFileSync(SOURCE));
  const { width, height, data } = png;
  const ink = new Uint8Array(width * height);
  const gold = new Uint8Array(width * height);
  let x0 = width, y0 = height, x1 = 0, y1 = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const [r, g, b, a] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2], data[i * 4 + 3]];
      if (a < 128) continue;
      const luminance = (r + g + b) / 3;
      const isGold = r > 150 && r - b > 90 && g > 100;
      if (isGold) gold[i] = 1;
      else if (luminance < 110) ink[i] = 1;
      if (isGold || luminance < 110) {
        x0 = Math.min(x0, x); x1 = Math.max(x1, x);
        y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
    }
  }
  return { width, height, ink, gold: grow(gold, width, height, GOLD_GROW), box: { x0, y0, x1, y1 } };
}

/** Dilatação simples (quadrada) para o dourado passar por baixo da tinta. */
function grow(mask, width, height, radius) {
  const out = new Uint8Array(mask.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!mask[y * width + x]) continue;
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < width && ny < height) out[ny * width + nx] = 1;
        }
      }
    }
  }
  return out;
}

/** Máscara -> PNG preto sobre branco, recortado, que é o formato que o potrace entende. */
function maskToPng(mask, width, box) {
  const x0 = box.x0 - PAD, y0 = box.y0 - PAD;
  const w = box.x1 - box.x0 + 1 + PAD * 2;
  const h = box.y1 - box.y0 + 1 + PAD * 2;
  const out = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sx = x + x0, sy = y + y0;
      const on = sx >= 0 && sy >= 0 && sx < width && mask[sy * width + sx] === 1;
      const o = (y * w + x) * 4;
      const v = on ? 0 : 255;
      out.data[o] = out.data[o + 1] = out.data[o + 2] = v;
      out.data[o + 3] = 255;
    }
  }
  return { buffer: PNG.sync.write(out), w, h };
}

function trace(buffer) {
  return new Promise((ok, fail) => {
    const tracer = new Potrace({ turdSize: 14, alphaMax: 1.05, optCurve: true, optTolerance: 0.6, threshold: 128 });
    tracer.loadImage(buffer, (error) => {
      if (error) return fail(error);
      const svg = tracer.getSVG();
      const d = [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]).join(" ");
      ok(d);
    });
  });
}

/** Mantém a precisão em 1 casa para o arquivo ficar leve. */
function compact(d) {
  return d.replace(/-?\d+\.\d+/g, (n) => String(Math.round(parseFloat(n) * 10) / 10));
}

function variantSvg({ viewBox, goldPath, inkPath, ink, label }) {
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" role="img" aria-label="${label}">` +
    `<path fill="${COLORS.gold}" fill-rule="evenodd" d="${goldPath}"/>` +
    `<path fill="${ink}" fill-rule="evenodd" d="${inkPath}"/></svg>\n`
  );
}

const masks = buildMasks();
const inkPng = maskToPng(masks.ink, masks.width, masks.box);
const goldPng = maskToPng(masks.gold, masks.width, masks.box);
const [inkPath, goldPath] = (await Promise.all([trace(inkPng.buffer), trace(goldPng.buffer)])).map(compact);
const viewBox = `0 0 ${inkPng.w} ${inkPng.h}`;

mkdirSync(resolve(ROOT, "public/brand"), { recursive: true });
mkdirSync(resolve(ROOT, "src/assets/brand"), { recursive: true });

writeFileSync(
  resolve(ROOT, "src/assets/brand/falcon-paths.json"),
  JSON.stringify({ viewBox, width: inkPng.w, height: inkPng.h, gold: goldPath, ink: inkPath }) + "\n",
);

const label = "Falgrin: falcão em voo";
writeFileSync(resolve(ROOT, "public/brand/falgrin-mark-dark.svg"), variantSvg({ viewBox, goldPath, inkPath, ink: COLORS.inkOnDark, label }));
writeFileSync(resolve(ROOT, "public/brand/falgrin-mark-light.svg"), variantSvg({ viewBox, goldPath, inkPath, ink: COLORS.inkOnLight, label }));

// favicon: o símbolo (invertido) sobre um quadrado preto de cantos arredondados
const side = 64;
const markWidth = 52;
const scale = markWidth / inkPng.w;
const offsetX = (side - markWidth) / 2;
const offsetY = (side - inkPng.h * scale) / 2;
writeFileSync(
  resolve(ROOT, "public/favicon.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${side} ${side}"><rect width="${side}" height="${side}" rx="14" fill="#080808"/>` +
    `<g transform="translate(${offsetX} ${offsetY.toFixed(2)}) scale(${scale.toFixed(5)})">` +
    `<path fill="${COLORS.gold}" fill-rule="evenodd" d="${goldPath}"/><path fill="${COLORS.inkOnDark}" fill-rule="evenodd" d="${inkPath}"/></g></svg>\n`,
);

console.log(`símbolo vetorizado: ${viewBox} · tinta ${inkPath.length} B · dourado ${goldPath.length} B`);
