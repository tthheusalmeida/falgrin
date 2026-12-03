/**
 * Qualidade gráfica adaptável (sem DOM): três níveis, do mais bonito (0) ao mais leve (2).
 * Começa pelo que o aparelho informa (núcleos, memória, tela pequena) e só desce: se a média dos quadros ficar lenta
 * numa janela de medição, passa ao nível seguinte. Nunca sobe de volta, para não ficar oscilando.
 */
export type Tier = 0 | 1 | 2;

export interface TierSettings {
  /** Teto da densidade de pixels do falcão. */
  falconPixelRatio: number;
  /** Intervalo mínimo entre quadros do falcão (ms); 0 = no ritmo da tela. */
  falconMinMs: number;
  /** Fração da tela em que o fundo é desenhado. */
  backdropScale: number;
  /** Intervalo mínimo entre quadros do fundo (ms). */
  backdropMinMs: number;
}

const DESKTOP: readonly TierSettings[] = [
  { falconPixelRatio: 1.75, falconMinMs: 0, backdropScale: 0.5, backdropMinMs: 30 },
  { falconPixelRatio: 1.25, falconMinMs: 20, backdropScale: 0.35, backdropMinMs: 40 },
  { falconPixelRatio: 1, falconMinMs: 32, backdropScale: 0.25, backdropMinMs: 50 },
];

const MOBILE: readonly TierSettings[] = [
  { falconPixelRatio: 1.5, falconMinMs: 0, backdropScale: 0.4, backdropMinMs: 33 },
  { falconPixelRatio: 1.25, falconMinMs: 20, backdropScale: 0.3, backdropMinMs: 40 },
  { falconPixelRatio: 1, falconMinMs: 32, backdropScale: 0.22, backdropMinMs: 50 },
];

export const settingsFor = (tier: Tier, mobile: boolean): TierSettings => (mobile ? MOBILE : DESKTOP)[tier];

/** Nível inicial pelo que o aparelho diz de si (`undefined` quando o navegador não informa). */
export function initialTier(device: { cores?: number; memoryGb?: number; mobile: boolean }): Tier {
  const { cores, memoryGb, mobile } = device;
  if ((memoryGb !== undefined && memoryGb <= 2) || (cores !== undefined && cores <= 2)) return 2;
  if ((memoryGb !== undefined && memoryGb <= 4) || (cores !== undefined && cores <= 4) || mobile) return 1;
  return 0;
}

/** Média de tempo por quadro (ms) acima da qual o nível desce: ~40 quadros por segundo. */
export const SLOW_FRAME_MS = 25;
const WINDOW_FRAMES = 90;
const SKIP_FRAMES = 20;

/** Mede os quadros reais do navegador e diz quando é hora de descer de nível. */
export function createQualityMeter(start: Tier): { push(frameMs: number): Tier | null; tier(): Tier; reset(): void } {
  let tier = start;
  let sum = 0;
  let count = 0;
  let skip = SKIP_FRAMES;
  return {
    tier: () => tier,
    reset() {
      sum = 0;
      count = 0;
      skip = SKIP_FRAMES;
    },
    push(frameMs) {
      if (tier === 2) return null;
      if (skip > 0) {
        skip--;
        return null;
      }
      sum += Math.min(frameMs, 100); // uma pausa longa (aba escondida, carregamento) não condena o aparelho
      count++;
      if (count < WINDOW_FRAMES) return null;
      const average = sum / count;
      sum = 0;
      count = 0;
      if (average <= SLOW_FRAME_MS) return null;
      tier = (tier + 1) as Tier;
      skip = SKIP_FRAMES; // depois da troca de resolução, o primeiro instante não conta
      return tier;
    },
  };
}
