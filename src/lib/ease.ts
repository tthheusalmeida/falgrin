/** Curvas de aceleração (0 a 1 → 0 a 1) para os tweens do navegador. Sem DOM, para poder testar. */
export type Ease = (t: number) => number;

const power =
  (n: number) =>
  (t: number): number =>
    Math.pow(t, n);

export const EASE = {
  none: ((t) => t) as Ease,
  /** Começa devagar: entra na velocidade. */
  in2: power(2) as Ease,
  /** Termina devagar: chega suave ao destino. */
  out2: ((t) => 1 - Math.pow(1 - t, 2)) as Ease,
  out3: ((t) => 1 - Math.pow(1 - t, 3)) as Ease,
  /** Devagar nas duas pontas. */
  inOut3: ((t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)) as Ease,
};

export const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));
