// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";
import remarkCompanyTokens from "./tools/remark-company-tokens.mjs";

/**
 * Saída 100% estática (pasta `dist/`), pronta para subir por FTP na Hostinger.
 * O endereço do site vem da variável SITE_URL; enquanto o domínio não existe, vale o *_DEFAULT
 * (e `npm run company:check` barra o deploy com isso).
 */
const SITE_URL = process.env.SITE_URL ?? "https://SITE_URL_DEFAULT";

export default defineConfig({
  site: SITE_URL,
  output: "static",
  trailingSlash: "always",
  build: { format: "directory", inlineStylesheets: "auto" },
  compressHTML: true,
  devToolbar: { enabled: false },
  markdown: { remarkPlugins: [remarkCompanyTokens] },
  integrations: [sitemap({ filter: (page) => !page.includes("/404") })],
});
