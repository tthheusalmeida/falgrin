/**
 * O falcão detalhado (peregrino): a cor de cada região, o material e a luz. Só cores da marca: grafite, marfim e ouro.
 */
import * as THREE from "three";
import type { DetailedStyle } from "../../../lib/falcon-variants.ts";

export const C = {
  ivory: new THREE.Color("#F4EFE4"),
  pearl: new THREE.Color("#DDD6C6"),
  bone: new THREE.Color("#C9C2B0"),
  graphite: new THREE.Color("#2B2B30"),
  slate: new THREE.Color("#4A4B53"),
  ink: new THREE.Color("#0A0A0C"),
  gold: new THREE.Color("#F2B51C"),
  deepGold: new THREE.Color("#B7820F"),
};

/** Classes de pena: cada uma pode ter cor própria em cima e embaixo. */
export type FeatherClass = "primary" | "secondary" | "tertial" | "greater" | "median" | "lesser" | "tail";

export interface Lighting {
  key: number;
  fill: number;
  rim: number;
  rimColor: THREE.Color;
  env: number;
  exposure: number;
}

export interface StyleDef {
  id: DetailedStyle;
  /** Superfícies facetadas: poucas divisões e sombreamento chapado. */
  flat: boolean;
  featherSegments: number;
  bodyRings: number;
  bodySides: number;
  material: { metalness: number; roughness: number; clearcoat: number; clearcoatRoughness: number; envMapIntensity: number };
  /** Brilho dourado no eixo e na ponta das penas (Obsidiana). */
  glow: number;
  /** Cor de cada região do corpo. */
  body: { back: THREE.Color; belly: THREE.Color; hood: THREE.Color; bar: THREE.Color; barStrength: number };
  /** Bico, cera, patas e anel do olho. */
  accent: { beak: THREE.Color; tip: THREE.Color; cere: THREE.Color; feet: THREE.Color; talon: THREE.Color; eyeRing: THREE.Color };
  /** Cor da face de cima e de baixo de cada classe de pena. */
  top: Record<FeatherClass, THREE.Color>;
  under: Record<FeatherClass, THREE.Color>;
  /** Variação aleatória de brilho entre penas, para não parecerem clonadas. */
  jitter: number;
  /** Facetado: sorteia cada pena entre estas cores. */
  mosaic?: THREE.Color[];
  lighting: Lighting;
}

const all = (color: THREE.Color): Record<FeatherClass, THREE.Color> => ({ primary: color, secondary: color, tertial: color, greater: color, median: color, lesser: color, tail: color });

export const STYLES: Record<DetailedStyle, StyleDef> = {
  peregrino: {
    id: "peregrino",
    flat: false,
    featherSegments: 10,
    bodyRings: 56,
    bodySides: 30,
    material: { metalness: 0.05, roughness: 0.62, clearcoat: 0, clearcoatRoughness: 0.5, envMapIntensity: 0.6 },
    glow: 0,
    body: { back: C.graphite, belly: C.ivory, hood: C.ink, bar: C.graphite, barStrength: 0.8 },
    accent: { beak: C.slate, tip: C.ink, cere: C.gold, feet: C.gold, talon: C.ink, eyeRing: C.gold },
    top: { primary: C.ink, secondary: C.graphite, tertial: C.slate, greater: C.graphite, median: C.slate, lesser: C.slate, tail: C.slate },
    under: { primary: C.bone, secondary: C.pearl, tertial: C.pearl, greater: C.ivory, median: C.ivory, lesser: C.ivory, tail: C.pearl },
    jitter: 0.1,
    lighting: { key: 1.9, fill: 0.9, rim: 3.4, rimColor: C.gold, env: 0.5, exposure: 1.05 },
  },
};
