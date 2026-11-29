import type { APIRoute } from "astro";

/** robots.txt gerado no build, para o endereço do sitemap acompanhar o domínio (SITE_URL). */
export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL("sitemap-index.xml", site).href;
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${sitemap}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
