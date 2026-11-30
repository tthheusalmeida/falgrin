/** Abre o Microsoft Edge já instalado no Windows via playwright-core (sem baixar navegador). */
import { chromium } from "playwright-core";
import { existsSync } from "node:fs";

const CANDIDATES = [
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
];

export function launchBrowser() {
  const executablePath = CANDIDATES.find((path) => existsSync(path));
  if (!executablePath) throw new Error("Nenhum Edge/Chrome encontrado para os testes visuais.");
  // WEBGL=1 liga o WebGL por software (SwiftShader) para validar também o falcão 3D
  const args = process.env.WEBGL ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] : [];
  return chromium.launch({ executablePath, headless: true, args });
}
