/** Pose do falcão na tela e a interpolação entre quadros-chave (a coreografia da rolagem). */
export interface Pose {
  /** Posição no espaço da tela: -1 (esquerda/baixo) a 1 (direita/cima). */
  x: number;
  y: number;
  /** Profundidade: 0 é o plano do conteúdo, negativo é ao fundo (menor e mais escuro), positivo chega perto da câmera. */
  z: number;
  /** Envergadura como fração da largura da tela, no plano z = 0. */
  f: number;
  /** Inclinação do nariz (+ sobe), guinada (π de frente para a câmera, 0 de costas) e curva (rolagem), em radianos. */
  rx: number;
  ry: number;
  rz: number;
  /** Giro no plano da tela, para seguir uma trajetória desenhada. */
  rs: number;
  /** 0 = asas recolhidas (mergulho), 1 = asas abertas. */
  spread: number;
  /** Intensidade da batida de asas (0 planando, 1 batendo forte). */
  flap: number;
  /** 0 = em voo, 1 = pousando: patas à frente, cauda aberta e asas em freio. */
  land: number;
}

export interface Keyframe extends Pose {
  /** Instante no trajeto, de 0 a 1. */
  t: number;
  /** Comportamento do falcão neste trecho (lib/behaviors.ts); vale até o próximo quadro que indicar outro. */
  behavior?: string;
}

export const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));
export const smoothstep = (value: number): number => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

export const POSE_FIELDS: readonly (keyof Pose)[] = ["x", "y", "z", "f", "rx", "ry", "rz", "rs", "spread", "flap", "land"];

/** Pose neutra: falcão de três quartos, de frente para a câmera, asas abertas, planando. */
export const REST_POSE: Pose = { x: 0, y: 0, z: 0, f: 0.4, rx: 0.5, ry: 2.75, rz: 0.15, rs: 0, spread: 1, flap: 0.2, land: 0 };

/** Cria um quadro-chave só com o que muda em relação à pose neutra. */
export const key = (t: number, values: Partial<Pose> & { behavior?: string }): Keyframe => ({ ...REST_POSE, ...values, t });

/** Comportamento no instante `t`: o do último quadro (até esse instante) que indica um; antes de todos, o do primeiro. */
export function behaviorAt(frames: readonly Keyframe[], t: number): string | undefined {
  const at = clamp01(t);
  let found: string | undefined;
  for (const frame of frames) {
    if (frame.t > at) break;
    if (frame.behavior) found = frame.behavior;
  }
  return found ?? frames.find((frame) => frame.behavior)?.behavior;
}

/** Pose no instante `t` (0 a 1) entre os quadros-chave, com suavização em cada trecho. */
export function samplePose(frames: readonly Keyframe[], t: number): Pose {
  if (frames.length === 0) throw new Error("samplePose precisa de ao menos um quadro-chave");
  const at = clamp01(t);
  const first = frames[0];
  const last = frames[frames.length - 1];
  if (at <= first.t) return pickPose(first);
  if (at >= last.t) return pickPose(last);
  const next = frames.findIndex((frame) => frame.t >= at);
  const from = frames[next - 1];
  const to = frames[next];
  const local = smoothstep((at - from.t) / (to.t - from.t));
  const pose = {} as Pose;
  for (const field of POSE_FIELDS) pose[field] = mix(from[field], to[field], local);
  return pose;
}

function pickPose(frame: Keyframe): Pose {
  const pose = {} as Pose;
  for (const field of POSE_FIELDS) pose[field] = frame[field];
  return pose;
}

/**
 * Pose no instante `t` por uma curva contínua (cúbica monótona) pelos quadros-chave: o falcão não para e arranca
 * em cada quadro, não passa do ponto (sem "quicar") e chega ao último quadro com velocidade zero, assentando.
 */
export function sampleFlow(frames: readonly Keyframe[], t: number): Pose {
  if (frames.length === 0) throw new Error("sampleFlow precisa de ao menos um quadro-chave");
  const at = clamp01(t);
  const first = frames[0];
  const last = frames[frames.length - 1];
  if (at <= first.t) return pickPose(first);
  if (at >= last.t) return pickPose(last);
  const next = frames.findIndex((frame) => frame.t >= at);
  const pose = {} as Pose;
  for (const field of POSE_FIELDS) {
    const slope = (i: number): number => (frames[i + 1][field] - frames[i][field]) / (frames[i + 1].t - frames[i].t);
    const tangent = (i: number): number => {
      if (i === frames.length - 1) return 0;
      if (i === 0) return slope(0);
      const before = slope(i - 1);
      const after = slope(i);
      if (before * after <= 0) return 0;
      const wBefore = frames[i + 1].t - frames[i].t;
      const wAfter = frames[i].t - frames[i - 1].t;
      return ((wBefore + wAfter) * before * after) / (wBefore * before + wAfter * after);
    };
    const a = frames[next - 1];
    const b = frames[next];
    const h = b.t - a.t;
    const s = (at - a.t) / h;
    const s2 = s * s;
    const s3 = s2 * s;
    pose[field] = (2 * s3 - 3 * s2 + 1) * a[field] + (s3 - 2 * s2 + s) * h * tangent(next - 1) + (-2 * s3 + 3 * s2) * b[field] + (s3 - s2) * h * tangent(next);
  }
  return pose;
}

/** Diferença entre dois ângulos pelo caminho mais curto, em (-π, π]. */
export const angleDelta = (from: number, to: number): number => {
  const turn = (((to - from) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
  return turn;
};

/**
 * Orientação (inclinação `rx` e guinada `ry`) de um falcão que voa para a frente, a partir da velocidade no mundo
 * (x para a direita, y para cima, z para a câmera). O bico aponta para onde ele vai; se o voo for quase direto
 * para a câmera ou para longe, inclina um pouco para o lado indicado por `side` (-1 esquerda, 1 direita), para
 * nunca mostrar só o peito ou só a cauda.
 */
export function headingFromVelocity(vx: number, vy: number, vz: number, side: -1 | 1): { rx: number; ry: number } | null {
  const length = Math.hypot(vx, vy, vz);
  if (length < 1e-6) return null;
  const minSide = 0.4 * length;
  const x = Math.abs(vx) < minSide ? side * minSide : vx;
  const total = Math.hypot(x, vy, vz);
  return { rx: Math.asin(Math.max(-1, Math.min(1, (vy / total) * 0.9))), ry: Math.atan2(-x, -vz) };
}
