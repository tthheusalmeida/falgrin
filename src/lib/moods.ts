/**
 * Clima do cenário de fundo em cada seção: onde está a luz, a cor dela, a névoa e a escala do movimento.
 * O fundo passa de um clima ao seguinte conforme a rolagem (`moodAt`).
 */
export type Rgb = readonly [number, number, number];

export interface Mood {
  /** Posição da luz na tela (-1 a 1). */
  light: readonly [number, number];
  /** Cor da luz e da névoa (0 a 1). */
  color: Rgb;
  fog: Rgb;
  /** Força da luz, quantidade de névoa e tamanho das nuvens de névoa. */
  intensity: number;
  fogAmount: number;
  scale: number;
}

const GOLD: Rgb = [0.95, 0.71, 0.11];
const DEEP_GOLD: Rgb = [0.72, 0.5, 0.06];
const IVORY: Rgb = [0.96, 0.94, 0.89];
const SMOKE: Rgb = [0.11, 0.11, 0.15];
const WARM_SMOKE: Rgb = [0.15, 0.12, 0.09];

export const MOODS: Record<string, Mood> = {
  inicio: { light: [0.55, 0.3], color: GOLD, fog: SMOKE, intensity: 0.5, fogAmount: 0.35, scale: 1.2 },
  sobre: { light: [-0.65, 0.5], color: IVORY, fog: SMOKE, intensity: 0.32, fogAmount: 0.45, scale: 1.0 },
  produtos: { light: [0.0, 0.85], color: GOLD, fog: SMOKE, intensity: 0.42, fogAmount: 0.3, scale: 0.9 },
  servicos: { light: [0.75, -0.2], color: DEEP_GOLD, fog: WARM_SMOKE, intensity: 0.4, fogAmount: 0.5, scale: 1.1 },
  metodologia: { light: [0.0, -0.7], color: GOLD, fog: SMOKE, intensity: 0.55, fogAmount: 0.25, scale: 1.4 },
  diferenciais: { light: [-0.55, 0.6], color: IVORY, fog: SMOKE, intensity: 0.36, fogAmount: 0.5, scale: 1.0 },
  fundador: { light: [0.6, 0.5], color: GOLD, fog: WARM_SMOKE, intensity: 0.38, fogAmount: 0.35, scale: 0.9 },
  faq: { light: [0.0, 0.95], color: IVORY, fog: SMOKE, intensity: 0.16, fogAmount: 0.3, scale: 1.0 },
  contato: { light: [-0.45, -0.5], color: GOLD, fog: WARM_SMOKE, intensity: 0.6, fogAmount: 0.4, scale: 1.2 },
};

const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const smooth = (t: number): number => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

export function mixMood(a: Mood, b: Mood, t: number): Mood {
  return {
    light: [mix(a.light[0], b.light[0], t), mix(a.light[1], b.light[1], t)],
    color: mixRgb(a.color, b.color, t),
    fog: mixRgb(a.fog, b.fog, t),
    intensity: mix(a.intensity, b.intensity, t),
    fogAmount: mix(a.fogAmount, b.fogAmount, t),
    scale: mix(a.scale, b.scale, t),
  };
}

export interface SectionCenter {
  id: string;
  /** Posição de rolagem em que o centro da tela coincide com o centro da seção. */
  center: number;
}

/** Clima na posição de rolagem `position`: mistura os climas das duas seções vizinhas. Centros em ordem crescente. */
export function moodAt(sections: readonly SectionCenter[], position: number, moods: Record<string, Mood> = MOODS): Mood {
  const known = sections.filter((section) => moods[section.id]);
  if (known.length === 0) return MOODS.inicio;
  if (position <= known[0].center) return moods[known[0].id];
  const last = known[known.length - 1];
  if (position >= last.center) return moods[last.id];
  const next = known.findIndex((section) => section.center > position);
  const from = known[next - 1];
  const to = known[next];
  return mixMood(moods[from.id], moods[to.id], smooth((position - from.center) / (to.center - from.center)));
}
