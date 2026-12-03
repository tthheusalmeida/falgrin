/**
 * Abertura da página, em três tempos (progresso `e` de 0 a 1):
 *  1. (e de 0 a ENTRY_SPLIT) o falcão entra pela esquerda, em início de mergulho, e muda para o mergulho em alta
 *     velocidade, rasgando a tela preta na horizontal, pela linha do meio; passa por inteiro, até sumir na direita. O
 *     ataque dura até o fim dessa parte;
 *  2. (até ENTRY_APPEAR) a tela se abre e o falcão fica fora de cena por um momento;
 *  3. ele surge do fundo, pequeno e transparente, e desce em diagonal, do alto à esquerda, em posição de ataque (asas recolhidas, bico
 *     na direção do voo), freando até o lugar onde fica; ao frear abre as asas (preparação de ataque), assume a diagonal do hero
 *     e, ao terminar a entrada, passa a bater as asas.
 * Funções puras (sem DOM), para poderem ser testadas.
 */
import { clamp01, smoothstep } from "./pose.ts";

/** Quando o falcão termina de cruzar a tela. */
export const ENTRY_SPLIT = 0.11;
/** Quando ele começa a surgir do fundo (entre um momento e outro ele fica fora de cena). */
export const ENTRY_APPEAR = 0.2;
/** Até que ponto da volta do fundo (0 a 1) ele vem em posição de ataque. */
export const APPROACH_ATTACK_UNTIL = 0.55;
/** De onde ele surge no fundo, em relação ao lugar final (unidades da tela: x para a esquerda, y para cima). */
export const APPROACH_OFFSET = { x: 1.25, y: 0.75 } as const;
/** Duração total da abertura, em segundos: o cruzamento dura cerca de meio segundo e a volta do fundo é longa. */
export const ENTRY_SECONDS = 4.5;

export interface EntryState {
  x: number;
  y: number;
  z: number;
  opacity: number;
  /** Comportamento do falcão (lib/behaviors.ts) neste instante. */
  behavior: string;
  /** Na primeira parte o bico segue a linha do voo; depois vale a pose da abertura (de lado, olhando para a direita). */
  crossing: boolean;
  /** Na volta do fundo: 0 de bico para a tela (de frente), 1 já virado de lado, na pose final. */
  turn: number;
}

export function entryState(e: number, base: { x: number; y: number }): EntryState {
  const t = clamp01(e);
  if (t < ENTRY_SPLIT) {
    const u = t / ENTRY_SPLIT;
    // acelera no mergulho: começa mais devagar e sai muito rápido; vai de fora da tela a fora da tela, pela linha do meio
    return { x: -1.5 + 3.1 * Math.pow(u, 1.8), y: 0, z: 0, opacity: 1, behavior: u < 0.22 ? "stoop-start" : "dive", crossing: true, turn: 1 };
  }
  if (t < ENTRY_APPEAR) return { x: 1.6, y: 0, z: 0, opacity: 0, behavior: "dive", crossing: true, turn: 1 };
  const u = (t - ENTRY_APPEAR) / (1 - ENTRY_APPEAR);
  // vem rápido do fundo e desacelera até parar no lugar (curva cúbica: a maior parte da distância é feita no começo)
  const grow = 1 - Math.pow(1 - u, 3);
  // não vem de frente: surge no fundo, no alto à esquerda, e desce em diagonal para o lugar dele, de bico para onde vai
  const away = 1 - grow;
  return {
    x: base.x - APPROACH_OFFSET.x * away,
    y: base.y + APPROACH_OFFSET.y * away,
    z: -30 * away,
    opacity: smoothstep(u / 0.45),
    // em posição de ataque (asas recolhidas, bico para a tela) enquanto vem; ao frear abre as asas e assume a pose de preparação
    behavior: u < APPROACH_ATTACK_UNTIL ? "dive" : "attack-prep",
    crossing: false,
    // só vira para a diagonal do hero quando já está quase parado
    turn: smoothstep((u - 0.6) / 0.38),
  };
}

/** Quanto do rasgo (0 a 1, da esquerda para a direita) já foi feito: acompanha o falcão e, depois que ele sai, termina de rasgar. */
export function cutReach(e: number, base: { x: number; y: number }): number {
  const { x, crossing } = entryState(e, base);
  return crossing ? clamp01((x + 1) / 2 + 0.03) : 1;
}

const noise = (i: number, salt: number): number => {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * As duas metades da cobertura como `clip-path`: a de cima e a de baixo se encontram na linha do meio. `reach` é o quanto
 * já foi rasgado (0 a 1, da esquerda para a direita) e `open` o quanto as metades já se afastaram (0 a 1). A borda do
 * rasgo é irregular, como papel rasgado.
 */
export function cutPolygons(reach: number, open: number, points = 48): { upper: string; lower: string } {
  const upper: string[] = [];
  const lower: string[] = [];
  for (let i = 0; i <= points; i++) {
    const t = i / points;
    const torn = smoothstep((reach - t) / 0.1);
    const gapUpper = torn * (1.2 + 2.6 * noise(i, 1)) + open * 55;
    const gapLower = torn * (1.2 + 2.6 * noise(i, 2)) + open * 55;
    const x = (t * 100).toFixed(2);
    upper.push(`${x}% ${Math.max(-1, 50 - gapUpper).toFixed(2)}%`);
    lower.push(`${x}% ${Math.min(101, 50 + gapLower).toFixed(2)}%`);
  }
  return {
    upper: `polygon(0% 0%,100% 0%,${upper.reverse().join(",")})`,
    lower: `polygon(0% 100%,100% 100%,${lower.reverse().join(",")})`,
  };
}
