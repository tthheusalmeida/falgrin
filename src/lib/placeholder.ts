/**
 * Convenção do projeto: todo dado pendente vale `<NOME>_DEFAULT` (mesma regra do homelab-web).
 * Um único lugar decide o que é pendência, e `npm run company:check` usa isso para barrar o deploy.
 */
export const PLACEHOLDER_SUFFIX = "_DEFAULT";

export function isPlaceholder(value: unknown): value is string {
  return typeof value === "string" && value.includes(PLACEHOLDER_SUFFIX);
}

/** Percorre objetos e listas e devolve o caminho de cada valor ainda pendente (ex.: `company.cnpj`). */
export function findPlaceholders(source: unknown, path = ""): string[] {
  if (isPlaceholder(source)) return [`${path} = ${source}`];
  if (Array.isArray(source)) return source.flatMap((item, index) => findPlaceholders(item, `${path}[${index}]`));
  if (source !== null && typeof source === "object") {
    return Object.entries(source).flatMap(([key, value]) => findPlaceholders(value, path ? `${path}.${key}` : key));
  }
  return [];
}

/** Pendente (`*_DEFAULT`) ou deixado vazio de propósito: nos dois casos a interface não mostra o dado. */
export function isUnset(value: unknown): boolean {
  return value === undefined || value === null || (typeof value === "string" && value.trim() === "") || isPlaceholder(value);
}
