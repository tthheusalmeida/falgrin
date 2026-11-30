/**
 * Animador do falcão: leva o rig, de forma amortecida, ao comportamento atual (lib/behaviors.ts) e soma as camadas
 * que não dependem do comportamento fixo: a cabeça varre o ambiente por conta própria (independente do tronco),
 * o peito respira e a cauda faz pequenas correções. Também executa sequências (a caçada completa).
 */
import { BEHAVIORS, DEFAULT_BEHAVIOR, getBehavior, type Behavior, type BehaviorId, type SequenceStep } from "../../lib/behaviors.ts";
import { NEUTRAL_RIG, dampRig, withRig, type RigState } from "../../lib/rig-state.ts";

/** Quanto tempo cada tipo de comportamento leva para "assentar" (s): transições são mais ágeis que ciclos. */
const TAU = { loop: 0.55, transition: 0.4, oneshot: 0.18 } as const;

/** No poleiro o falcão alterna, num ciclo de 15 s: repouso, observação (cabeça), espreguiçar as asas e repouso de novo. */
const PERCH_IDS = new Set<string>(["perching", "idle"]);
const PERCH_CYCLE = 15;

export class FalconAnimator {
  private pulseId: string | null = null;
  private pulseLeft = 0;
  private perchClock = 0;
  private readonly current: RigState = withRig();
  private behavior: Behavior = getBehavior(DEFAULT_BEHAVIOR);
  private sequence: { steps: readonly SequenceStep[]; index: number; left: number; done?: () => void } | null = null;
  private readonly look = { yaw: 0, pitch: 0, targetYaw: 0, targetPitch: 0, next: 0 };
  /** Estado entregue ao rig no quadro (rig + camadas procedurais). */
  private readonly out: RigState = withRig();

  /** Comportamento em execução (o da sequência, se houver). */
  get activeId(): BehaviorId {
    return this.behavior.id;
  }

  get playing(): boolean {
    return this.sequence !== null;
  }

  setBehavior(id: string): void {
    if (this.sequence) return; // uma sequência em andamento manda
    this.behavior = getBehavior(id);
  }

  /** Vai direto ao comportamento, sem transição (movimento reduzido e primeiro quadro). */
  snapTo(id: string): void {
    this.behavior = getBehavior(id);
    Object.assign(this.current, this.behavior.rig);
  }

  playSequence(steps: readonly SequenceStep[], done?: () => void): void {
    if (steps.length === 0) return;
    this.sequence = { steps, index: 0, left: steps[0].hold, done };
    this.behavior = getBehavior(steps[0].id);
  }

  stopSequence(): void {
    this.sequence = null;
  }

  /** Impõe um comportamento por `seconds` (ex.: a decolagem na abertura) e depois volta ao que a página pede. */
  pulse(id: string, seconds: number): void {
    this.pulseId = id;
    this.pulseLeft = seconds;
  }

  update(dt: number, time: number): Readonly<RigState> {
    if (this.sequence) {
      this.sequence.left -= dt;
      if (this.sequence.left <= 0) {
        const next = this.sequence.index + 1;
        if (next >= this.sequence.steps.length) {
          const { done } = this.sequence;
          this.sequence = null;
          done?.();
        } else {
          this.sequence.index = next;
          this.sequence.left = this.sequence.steps[next].hold;
          this.behavior = getBehavior(this.sequence.steps[next].id);
        }
      }
    }

    // comportamento efetivo: pulso (decolagem), ciclo do poleiro ou o pedido
    let effective = this.behavior;
    if (this.pulseLeft > 0 && this.pulseId) {
      this.pulseLeft -= dt;
      effective = getBehavior(this.pulseId);
    } else if (PERCH_IDS.has(effective.id)) {
      this.perchClock += dt;
      const phase = this.perchClock % PERCH_CYCLE;
      if (phase >= 6) effective = getBehavior(phase < 10 ? "scanning" : phase < 12.5 ? "stretch" : "idle");
    } else {
      this.perchClock = 0;
    }

    dampRig(this.current, effective.rig, dt, TAU[effective.kind]);
    Object.assign(this.out, this.current);

    // cabeça: olhares curtos e precisos, em sequência; independe do que o tronco faz
    const { scan } = effective;
    const look = this.look;
    if (scan && time >= look.next) {
      look.targetYaw = (Math.random() * 2 - 1) * scan.amp;
      look.targetPitch = scan.pitch + (Math.random() * 2 - 1) * scan.amp * 0.35;
      look.next = time + scan.every[0] + Math.random() * (scan.every[1] - scan.every[0]);
    }
    if (!scan) {
      look.targetYaw = 0;
      look.targetPitch = 0;
    }
    const k = 1 - Math.exp(-dt / 0.09); // olhar rápido: a cabeça "salta" para o ponto
    look.yaw += (look.targetYaw - look.yaw) * k;
    look.pitch += (look.targetPitch - look.pitch) * k;
    this.out.headYaw += look.yaw;
    this.out.headPitch += look.pitch;

    // cauda: correções pequenas e lentas enquanto o corpo não está em linha reta de mergulho
    const calm = 1 - this.current.stretch;
    this.out.tailYaw += Math.sin(time * 0.7) * 0.07 * calm;
    this.out.tailPitch += Math.sin(time * 0.53 + 1.3) * 0.05 * calm;
    return this.out;
  }
}

export { BEHAVIORS, NEUTRAL_RIG };
