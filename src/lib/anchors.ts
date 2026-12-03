/** Ids das âncoras de cada serviço e produto na home (usados no menu, nas seções e na abertura da linha). */
export const serviceAnchor = (id: string): string => `servicos-${id}`;
export const productAnchor = (slug: string): string => `produtos-${slug}`;

/** Id contido em um hash de URL (`#servicos-x`), ou null se vazio ou malformado. */
export function idFromHash(hash: string): string | null {
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  if (raw === "") return null;
  try {
    return decodeURIComponent(raw);
  } catch {
    return null;
  }
}
