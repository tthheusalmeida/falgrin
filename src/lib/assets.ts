import type { ImageMetadata } from "astro";

/**
 * Resolve imagens de `src/assets/` a partir do caminho relativo usado nos dados
 * (ex.: "products/homelab/icon.png" ou "founder/me.webp"), para o conteúdo não importar arquivos.
 */
const modules = import.meta.glob<{ default: ImageMetadata }>("../assets/**/*.{png,jpg,jpeg,webp}", { eager: true });

export function resolveAsset(path: string): ImageMetadata {
  const entry = modules[`../assets/${path}`] ?? modules[`../assets/products/${path}`];
  if (!entry) throw new Error(`Imagem não encontrada em src/assets: ${path}`);
  return entry.default;
}
