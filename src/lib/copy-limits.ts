/** Limites de tamanho dos textos da home: textos curtos são lidos, textos longos são pulados. */

export const countWords = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;

export interface CopyField {
  /** Caminho legível do campo, para a mensagem de erro. */
  path: string;
  text: string;
  maxWords: number;
}

/** Lista os campos que passam do limite de palavras. */
export function findOverLimit(fields: readonly CopyField[]): string[] {
  return fields.flatMap(({ path, text, maxWords }) => {
    const words = countWords(text);
    return words > maxWords ? [`${path}: ${words} palavras (máximo ${maxWords})`] : [];
  });
}
