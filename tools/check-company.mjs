/**
 * Lista tudo que ainda está como `*_DEFAULT` (dados da empresa, URLs dos produtos, endereço do site).
 * Uso:   npm run company:check            (sai com código 1 se houver pendências: use antes do deploy)
 *        npm run company:check -- --warn  (só lista, sem falhar)
 */
import { COMPANY, CONTACT, SOCIAL } from "../src/config/company.ts";
import { PRODUCTS } from "../src/data/products.ts";
import { readdirSync, readFileSync } from "node:fs";
import { findPlaceholders, isPlaceholder, PLACEHOLDER_SUFFIX } from "../src/lib/placeholder.ts";

// campos pendentes nos documentos legais (preços, prazos etc. escritos direto no texto)
const LEGAL_DIR = new URL("../src/content/legal/", import.meta.url);
const legalPending = readdirSync(LEGAL_DIR)
  .filter((file) => file.endsWith(".md"))
  .flatMap((file) => {
    const tokens = new Set(readFileSync(new URL(file, LEGAL_DIR), "utf8").match(new RegExp("[A-Z0-9_]+" + PLACEHOLDER_SUFFIX, "g")) ?? []);
    return [...tokens].map((token) => `legal/${file} = ${token}`);
  });

const siteUrl = process.env.SITE_URL ?? "https://SITE_URL_DEFAULT";

const pending = [
  ...findPlaceholders({ COMPANY, CONTACT, SOCIAL }),
  ...findPlaceholders(
    Object.fromEntries(PRODUCTS.map(({ slug, url, project }) => [slug, { url, stack: project.stack, results: project.results }])),
    "PRODUCTS",
  ),
  ...legalPending,
  ...(isPlaceholder(siteUrl) ? [`SITE_URL = ${siteUrl}`] : []),
];

if (pending.length === 0) {
  console.log("Nenhuma pendência: todos os dados da empresa estão preenchidos.");
} else {
  console.log(`Pendências (${pending.length}):`);
  for (const item of pending) console.log(`  - ${item}`);
  if (!process.argv.includes("--warn")) process.exit(1);
}
