/**
 * Captura cada seção da home (viewport do tamanho informado) em .validate/sec-<id>-<largura>.png
 * Uso: node tools/shoot-sections.mjs [largura altura]
 */
import { launchBrowser } from "./lib/browser.mjs";
import { serve } from "./lib/static-server.mjs";

const [width = "1440", height = "900"] = process.argv.slice(2);
const server = await serve("dist");
const browser = await launchBrowser();
const page = await (await browser.newContext({ viewport: { width: Number(width), height: Number(height) } })).newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto(server.url + "/", { waitUntil: "networkidle" });
const ids = await page.$$eval("main section[id], main article[id]", (els) => els.map((el) => el.id));
for (const id of ids) {
  await page.evaluate((target) => document.getElementById(target).scrollIntoView({ behavior: "instant", block: "start" }), id);
  await page.waitForTimeout(id === "metodologia" ? 5200 : 1400);
  await page.screenshot({ path: `.validate/sec-${id}-${width}.png` });
}
console.log("seções:", ids.join(", "));
if (errors.length) console.log("ERROS NO CONSOLE:\n" + errors.join("\n"));
await browser.close();
server.close();
