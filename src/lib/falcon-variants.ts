/** As versões do falcão: o SVG da marca (também o reserva, sem WebGL) e o peregrino em 3D. */
export const VARIANTS = [
  { id: "original", label: "Original", note: "A marca em SVG, como hoje." },
  { id: "peregrino", label: "Peregrino", note: "Cores reais do falcão: grafite, marfim barrado e detalhes em ouro." },
] as const;

export type VariantId = (typeof VARIANTS)[number]["id"];
/** Versões que usam o modelo 3D detalhado. */
export type DetailedStyle = Exclude<VariantId, "original">;

export const DEFAULT_VARIANT: VariantId = "peregrino";

export const isVariantId = (value: unknown): value is VariantId => VARIANTS.some((variant) => variant.id === value);
export const isDetailed = (id: VariantId): id is DetailedStyle => id !== "original";

/** Primeiro candidato válido (ex.: endereço, depois o que ficou salvo); senão, o padrão. */
export function pickVariant(...candidates: unknown[]): VariantId {
  return candidates.find(isVariantId) ?? DEFAULT_VARIANT;
}
