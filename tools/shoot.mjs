/**
 * Captura telas do site construído (dist/) para conferência visual.
 * Uso: node tools/shoot.mjs <caminho> <nome> [largura altura] [--full] [--scroll=<px>] [--to=<seletor css>]
 * Saída: .validate/<nome>.png
 */
import { launchBrowser } from "./lib/browser.mjs";
import { serve } from "./lib/static-server.mjs";

const args = process.argv.slice(2);
const flags = args.filter((arg) => arg.startsWith("--"));
const [path = "/", name = "shot", width = "1440", height = "900"] = args.filter((arg) => !arg.startsWith("--"));
const scrollFlag = flags.find((flag) => flag.startsWith("--scroll="));
const toFlag = flags.find((flag) => flag.startsWith("--to="));

const server = await serve("dist");
const browser = await launchBrowser();
const context = await browser.newContext({ viewport: { width: Number(width), height: Number(height) } });
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
page.on("console", (message) => message.type() === "error" && errors.push(message.text()));

await page.goto(server.url + path, { waitUntil: "networkidle" });
if (toFlag) await page.evaluate((selector) => document.querySelector(selector)?.scrollIntoView({ behavior: "instant", block: "start" }), toFlag.slice(5));
if (scrollFlag) await page.evaluate((y) => window.scrollTo(0, y), Number(scrollFlag.split("=")[1]));
if (flags.includes("--full")) {
  // percorre a página para disparar as revelações antes da captura
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    window.scrollTo(0, 0);
  });
}
await page.waitForTimeout(2800);
await page.screenshot({ path: `.validate/${name}.png`, fullPage: flags.includes("--full") });
if (errors.length) console.log("ERROS NO CONSOLE:\n" + errors.join("\n"));
await browser.close();
server.close();
console.log(`ok .validate/${name}.png`);
