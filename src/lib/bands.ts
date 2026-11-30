/**
 * Faixas vazias do site: o espaço entre o fim do texto de uma seção e o começo do texto da seguinte (onde fica o
 * divisor com o losango). É só nelas, e no pouso, que o falcão voa fora da Metodologia. Funções puras.
 */
export interface BandInput {
  /** Posição (px, na página) do topo da seção que começa, onde está o divisor. */
  top: number;
  /** Espaço livre abaixo do fim do texto da seção anterior e acima do começo do texto desta (px). */
  freeAbove: number;
  freeBelow: number;
}

export interface Band {
  /** Centro da faixa (px, na página) e meia altura (px). */
  center: number;
  half: number;
}

const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

/** Faixa que cabe no vazio: deixa uma folga de cada lado para as asas não tocarem o texto. */
export function bandOf({ top, freeAbove, freeBelow }: BandInput): Band {
  const up = clamp(freeAbove, 40, 160) - 24;
  const down = clamp(freeBelow, 60, 300) - 36;
  return { center: top + (down - up) / 2, half: Math.max(36, (up + down) / 2) };
}

/** Rolagem em que a faixa começa a aparecer (embaixo da tela) e em que sai (por cima), com o centro dela em `vh`. */
export function bandScroll(center: number, vh: number): { start: number; end: number } {
  return { start: center - 1.08 * vh, end: center + 0.08 * vh };
}

/** Posição vertical na tela (de 1, no topo, a -1, embaixo) de um ponto da página, com a rolagem `scroll`. */
export function pageToNdc(pageY: number, scroll: number, vh: number): number {
  return 1 - (2 * (pageY - scroll)) / vh;
}
