import type * as THREE from "three";
import type { RigState } from "../../lib/rig-state.ts";
import type { Lighting } from "./model/styles.ts";

export interface FalconRig {
  group: THREE.Group;
  /** Reposiciona todas as peças a cada quadro conforme os controles do rig (asas, cabeça, cauda, pernas, garras). */
  update(time: number, state: Readonly<RigState>): void;
  /** Luz própria da versão (ouro pede mais reflexo, obsidiana mais contraluz). */
  lighting?: Lighting;
  /** Opacidade do falcão inteiro (0 a 1). */
  setOpacity(value: number): void;
  dispose(): void;
}
