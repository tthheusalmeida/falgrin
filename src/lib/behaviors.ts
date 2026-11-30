/**
 * Biblioteca de comportamentos do falcão-peregrino (F01 a F23): cada um é um conjunto de valores do rig, uma
 * orientação sugerida para mostrá-lo isolado (`view`) e, quando há, um perfil de varredura da cabeça (`scan`).
 * A caçada completa é uma sequência de comportamentos; as transições são amortecidas, nunca trocas de pose.
 */
import type { Pose } from "./pose.ts";
import { withRig, type RigState } from "./rig-state.ts";

export type BehaviorKind = "loop" | "transition" | "oneshot";

export interface Scan {
  /** Amplitude do giro da cabeça (rad) e altura média do olhar (rad, negativo olha para baixo). */
  amp: number;
  pitch: number;
  /** Tempo entre um olhar e outro (s): [mínimo, máximo]. */
  every: readonly [number, number];
}

export interface Behavior {
  id: string;
  code: string;
  label: string;
  kind: BehaviorKind;
  rig: RigState;
  scan?: Scan;
  /** Orientação para mostrá-lo isolado (em voo, a orientação vem da coreografia da página). */
  view: Partial<Pose>;
}

const PI = Math.PI;
const FRONT = PI - 0.45; // de frente para a câmera, de três quartos

const define = (id: string, code: string, label: string, kind: BehaviorKind, rig: Partial<RigState>, view: Partial<Pose> = {}, scan?: Scan): Behavior => ({
  id,
  code,
  label,
  kind,
  rig: withRig(rig),
  view,
  scan,
});

/** Poleiro: asas recolhidas, pernas firmes, corpo ereto. */
const PERCH = { spreadL: 0.04, spreadR: 0.04, sweep: 1, flap: 0, legReach: 0.8, toeOpen: 0, tailPitch: -0.3, tailFan: 0.1, curve: 0.5 };
const PERCH_VIEW: Partial<Pose> = { rx: 1.45, ry: FRONT, rz: 0.05, f: 0.3, spread: 1, flap: 0, land: 0 };

export const BEHAVIORS: readonly Behavior[] = [
  define("idle", "F01", "Repouso / respiração", "loop", { ...PERCH, breath: 1 }, PERCH_VIEW, { amp: 0.22, pitch: -0.05, every: [1.8, 3.4] }),
  define("scanning", "F02", "Observação (cabeça)", "loop", { ...PERCH, breath: 0.7 }, PERCH_VIEW, { amp: 0.8, pitch: -0.1, every: [0.5, 1.3] }),
  define("stretch", "F03", "Espreguiçar as asas", "oneshot", { spreadL: 1, spreadR: 1, liftL: 0.95, liftR: 0.95, sweep: 0, fan: 0.9, flap: 0, legReach: 0.8, toeOpen: 0, tailFan: 0.85, tailPitch: -0.2, breath: 0.6 }, { ...PERCH_VIEW, rx: 1.3 }),
  define("takeoff", "F04", "Decolagem", "transition", { liftL: 0.2, liftR: 0.2, flap: 0.9, downBias: 0.85, legReach: 0.35, toeOpen: 0.9, tailFan: 0.75, stretch: 0.1, headPitch: 0.25, sweep: 0.1 }, { rx: 1.0, ry: FRONT, rz: 0, f: 0.4 }),
  define("flapping", "F05", "Voo com batimento", "loop", { flap: 0.7, downBias: 0.78, handFlex: 0.1, sweep: 0.15, tailFan: 0.3, stretch: 0.08, headPitch: 0.05 }, { rx: 0.6, ry: FRONT, f: 0.42 }),
  define("slow", "F06", "Voo de deslocamento lento", "loop", { flap: 0.5, downBias: 0.6, sweep: 0.1, tailFan: 0.45 }, { rx: 0.5, ry: FRONT, f: 0.42 }, { amp: 0.5, pitch: -0.1, every: [1.2, 2.4] }),
  define("gliding", "F07", "Voo planado", "loop", { flap: 0.02, sweep: 0.35, curve: 0.3, tailFan: 0.35, fan: 0.4, stretch: 0.1 }, { rx: 0.45, ry: FRONT, f: 0.44 }, { amp: 0.15, pitch: -0.05, every: [2, 4] }),
  define("soaring", "F08", "Voo de sustentação", "loop", { flap: 0.04, sweep: 0, fan: 0.85, curve: 0.15, tailFan: 0.65, liftL: 0.06, liftR: 0.06 }, { rx: 0.5, ry: FRONT, f: 0.46 }, { amp: 0.5, pitch: -0.12, every: [1.2, 2.6] }),
  define("bank-left", "F09", "Curva à esquerda", "transition", { spreadL: 0.78, spreadR: 1, liftL: -0.3, liftR: 0.4, sweep: 0.15, tailFan: 0.6, tailYaw: 0.35, headYaw: 0.4, flap: 0.05 }, { rx: 0.45, ry: FRONT, rz: -0.6, f: 0.44 }),
  define("bank-right", "F10", "Curva à direita", "transition", { spreadL: 1, spreadR: 0.78, liftL: 0.4, liftR: -0.3, sweep: 0.15, tailFan: 0.6, tailYaw: -0.35, headYaw: -0.4, flap: 0.05 }, { rx: 0.45, ry: FRONT, rz: 0.6, f: 0.44 }),
  define("searching", "F11", "Busca aérea", "loop", { flap: 0.45, downBias: 0.6, sweep: 0.1, tailFan: 0.5, tailYaw: 0.1 }, { rx: 0.5, ry: FRONT, f: 0.42 }, { amp: 0.75, pitch: -0.35, every: [0.7, 1.5] }),
  define("target-lock", "F12", "Alvo fixado", "transition", { flap: 0.15, sweep: 0.2, stretch: 0.15, headPitch: -0.4, tailFan: 0.4, neck: 0.2 }, { rx: 0.2, ry: FRONT, f: 0.42 }),
  define("attack-prep", "F13", "Preparação do ataque", "transition", { spreadL: 0.75, spreadR: 0.75, sweep: 0.5, stretch: 0.35, flap: 0.05, tailFan: 0.15, headPitch: -0.15, toeOpen: 0, neck: 0.3 }, { rx: -0.45, ry: FRONT, f: 0.4 }),
  define("stoop-start", "F14", "Início do mergulho", "transition", { spreadL: 0.35, spreadR: 0.35, sweep: 0.85, handFlex: 0.3, stretch: 0.6, flap: 0, tailFan: 0.05, headPitch: 0.25, toeOpen: 0, neck: 0.4 }, { rx: -1.0, ry: FRONT, f: 0.4 }),
  define("dive", "F15", "Mergulho em alta velocidade", "loop", { spreadL: 0.08, spreadR: 0.08, sweep: 1, handFlex: 0.4, stretch: 1, flap: 0, tailFan: 0, headPitch: 0.5, toeOpen: 0, neck: 0.5, curve: 0 }, { rx: -1.5, ry: PI, f: 0.4 }),
  define("dive-adjust", "F16", "Mergulho com correção", "loop", { spreadL: 0.3, spreadR: 0.12, liftL: 0.2, sweep: 0.9, handFlex: 0.3, stretch: 0.8, flap: 0, tailFan: 0.15, tailYaw: 0.3, headYaw: -0.25, headPitch: 0.4, toeOpen: 0, neck: 0.4 }, { rx: -1.3, ry: PI, rz: 0.5, f: 0.4 }),
  define("pull-out", "F17", "Recuperação do mergulho", "transition", { spreadL: 0.85, spreadR: 0.85, sweep: 0.35, stretch: 0.3, flap: 0.25, tailFan: 0.85, tailPitch: 0.3, headPitch: 0.3, legReach: 0.15 }, { rx: 0.35, ry: PI, f: 0.44 }),
  define("talons-out", "F18", "Garras estendidas", "transition", { spreadL: 0.7, spreadR: 0.7, sweep: 0.3, stretch: 0.2, flap: 0.2, tailFan: 0.85, tailPitch: 0.3, headPitch: -0.25, legReach: 1, toeOpen: 1 }, { rx: 0.3, ry: PI, f: 0.42 }),
  define("strike", "F19", "Golpe de impacto", "oneshot", { spreadL: 0.45, spreadR: 0.45, sweep: 0.5, stretch: 0.45, flap: 0, tailFan: 0.5, headPitch: -0.1, legReach: 1, toeOpen: 1 }, { rx: -0.3, ry: PI, f: 0.4 }),
  define("approach", "F20", "Aproximação para pouso", "transition", { liftL: 0.25, liftR: 0.25, sweep: 0, flap: 0.45, tailFan: 1, tailPitch: -0.35, legReach: 0.85, toeOpen: 0.8, headPitch: -0.2 }, { rx: 1.0, ry: FRONT, f: 0.4 }),
  define("landing", "F21", "Pouso", "transition", { liftL: 0.5, liftR: 0.5, sweep: 0, flap: 0.8, downBias: 0.5, tailFan: 1, tailPitch: -0.4, legReach: 1, toeOpen: 0.9, headPitch: -0.15 }, { rx: 1.25, ry: FRONT, f: 0.36 }),
  define("perching", "F22", "Repouso em poleiro", "loop", { ...PERCH, breath: 0.9 }, PERCH_VIEW, { amp: 0.4, pitch: -0.08, every: [1.2, 2.6] }),
  define("display", "F23", "Pose de abertura (de lado, asas armadas)", "loop", { spreadL: 1, spreadR: 1, liftL: 1.05, liftR: 1.05, sweep: 0.3, fan: 0.8, curve: 0.35, flap: 0, tailFan: 0.55, tailPitch: 0.05, legReach: 0.1, toeOpen: 0.1, breath: 0.8 }, { rx: 0.1, ry: 1.9, rz: 0, f: 0.5 }, { amp: 0.18, pitch: -0.05, every: [2.2, 4] }),
];

export type BehaviorId = (typeof BEHAVIORS)[number]["id"];

export const DEFAULT_BEHAVIOR: BehaviorId = "soaring";

const byId = new Map(BEHAVIORS.map((behavior) => [behavior.id, behavior]));

export const isBehaviorId = (value: unknown): value is BehaviorId => typeof value === "string" && byId.has(value);
export const getBehavior = (id: string | undefined): Behavior => byId.get(id ?? DEFAULT_BEHAVIOR) ?? (byId.get(DEFAULT_BEHAVIOR) as Behavior);

export interface SequenceStep {
  id: BehaviorId;
  /** Quanto tempo o comportamento dura antes do próximo (s). */
  hold: number;
}

/** A caçada, sem presa: busca, alvo, preparação, mergulho, correção, garras, golpe e recuperação, até voltar a planar. */
export const HUNT: readonly SequenceStep[] = [
  { id: "searching", hold: 4 },
  { id: "target-lock", hold: 2 },
  { id: "attack-prep", hold: 1.6 },
  { id: "stoop-start", hold: 1.8 },
  { id: "dive", hold: 2.6 },
  { id: "dive-adjust", hold: 1.4 },
  { id: "talons-out", hold: 1.1 },
  { id: "strike", hold: 0.9 },
  { id: "pull-out", hold: 1.8 },
  { id: "soaring", hold: 2.5 },
];
