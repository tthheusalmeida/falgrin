/** Divide um texto em palavras e espaços, nessa ordem, sem perder nenhum caractere (para animar palavra por palavra). */
export function splitWordTokens(text: string): { value: string; isSpace: boolean }[] {
  return text
    .split(/(\s+)/)
    .filter((part) => part.length > 0)
    .map((value) => ({ value, isSpace: /^\s+$/.test(value) }));
}

/**
 * Agrupa palavras em linhas a partir da posição vertical de cada uma (offsetTop): palavras com quase a mesma altura
 * ficam na mesma linha. Devolve, por linha, os índices das palavras (para revelar o texto linha por linha).
 */
export function groupByLine(tops: readonly number[], tolerance = 4): number[][] {
  const lines: { top: number; indices: number[] }[] = [];
  tops.forEach((top, index) => {
    const line = lines.find((candidate) => Math.abs(candidate.top - top) <= tolerance);
    if (line) line.indices.push(index);
    else lines.push({ top, indices: [index] });
  });
  return lines.sort((a, b) => a.top - b.top).map((line) => line.indices);
}
