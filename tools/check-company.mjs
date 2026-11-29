/**
 * Lista tudo que ainda está como `*_DEFAULT` (dados da empresa, URLs dos produtos, endereço do site).
 * Uso:   npm run company:check            (sai com código 1 se houver pendências: use antes do deploy)
 *        npm run company:check -- --warn  (só lista, sem falhar)
 */
import { COMPANY, CONTACT, SOCIAL } from "../src/config/company.ts";
import { PRODUCTS } from "../src/data/products.ts";
import { findPlaceholders, isPlaceholder } from "../src/lib/placeholder.ts";

const siteUrl = process.env.SITE_URL ?? "https://SITE_URL_DEFAULT";

const pending = [
  ...findPlaceholders({ COMPANY, CONTACT, SOCIAL }),
  ...findPlaceholders(
    Object.fromEntries(PRODUCTS.map(({ slug, url, project }) => [slug, { url, stack: project.stack, results: project.results }])),
    "PRODUCTS",
  ),
  ...(isPlaceholder(siteUrl) ? [`SITE_URL = ${siteUrl}`] : []),
];

if (pending.length === 0) {
  console.log("Nenhuma pendência: todos os dados da empresa estão preenchidos.");
} else {
  console.log(`Pendências (${pending.length}):`);
  for (const item of pending) console.log(`  - ${item}`);
  if (!process.argv.includes("--warn")) process.exit(1);
}
