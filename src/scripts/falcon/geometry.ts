/** Peças do falcão em geometria: pena (lâmina curva e afilada) e corpo (perfil revolucionado). */
import * as THREE from "three";

export const PALETTE = {
  ivory: new THREE.Color("#F4EFE4"),
  pearl: new THREE.Color("#DDD6C6"),
  graphite: new THREE.Color("#2B2B30"),
  slate: new THREE.Color("#4A4B53"),
  gold: new THREE.Color("#F2B51C"),
};

export type FeatherColor = (t: number, u: number) => THREE.Color;

const scratch = new THREE.Color();

/**
 * Uma pena: eixo ao longo de +Y, largura em X, "para cima" em +Z.
 * Largura máxima perto do primeiro terço e ponta afiada; as barbas varrem para trás e a lâmina curva para baixo.
 */
export function featherGeometry(length: number, width: number, bend: number, segments: number, color: FeatherColor): THREE.BufferGeometry {
  const rows = segments + 1;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  for (let row = 0; row < rows; row++) {
    const t = row / segments;
    const half = width * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + 0.88 * t)), 0.6) * (1 - 0.2 * t);
    const y = t * length;
    const z = -bend * t * t * length;
    const ridge = 0.035 * half + 0.004;
    const sweep = 0.4 * half;
    // esquerda, eixo (levemente elevado) e direita
    positions.push(-half, y - sweep, z, 0, y, z + ridge, half, y - sweep, z);
    for (const u of [0, 0.5, 1]) {
      const c = color(t, u);
      colors.push(c.r, c.g, c.b);
    }
  }
  for (let row = 0; row < segments; row++) {
    const a = row * 3;
    const b = a + 3;
    indices.push(a, a + 1, b, a + 1, b + 1, b, a + 1, a + 2, b + 1, a + 2, b + 2, b + 1);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** Perfil do corpo (z, raio): do bico à cauda. Revolucionado, vira o tronco com a cabeça. */
const BODY_PROFILE: readonly (readonly [number, number])[] = [
  [-1.02, 0.0],
  [-0.96, 0.03],
  [-0.9, 0.075],
  [-0.84, 0.15],
  [-0.74, 0.19],
  [-0.62, 0.17],
  [-0.46, 0.24],
  [-0.2, 0.33],
  [0.15, 0.3],
  [0.55, 0.19],
  [0.9, 0.08],
  [1.05, 0.0],
];

export function bodyGeometry(radialSegments: number, color: FeatherColor): THREE.BufferGeometry {
  // LatheGeometry gira em torno de Y: (raio, y). Depois y vira -z e o corpo fica deitado, bico para -Z.
  const points = BODY_PROFILE.map(([z, radius]) => new THREE.Vector2(radius, -z));
  const geometry = new THREE.LatheGeometry(points, radialSegments);
  geometry.rotateX(-Math.PI / 2);
  geometry.scale(1.2, 1, 1);

  const position = geometry.getAttribute("position");
  const colors: number[] = [];
  for (let i = 0; i < position.count; i++) {
    const z = position.getZ(i);
    const t = (z + 1.05) / 2.1;
    const c = color(t, position.getY(i) > 0 ? 1 : 0);
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function beakGeometry(): THREE.BufferGeometry {
  const geometry = new THREE.ConeGeometry(0.05, 0.22, 5);
  geometry.rotateX(-Math.PI / 2); // aponta para -Z
  geometry.translate(0, -0.015, -1.0);
  return geometry;
}

/** Cor por posição na pena: base escura que clareia até o marfim e ponta dourada nas primárias. */
export const flightColor =
  (base: THREE.Color, tip: THREE.Color, tipFrom: number): FeatherColor =>
  (t, u) => {
    const edge = Math.abs(u - 0.5) * 2;
    scratch.copy(PALETTE.slate).lerp(base, Math.min(1, Math.max(0, (t - 0.02) / 0.5)));
    scratch.lerp(PALETTE.pearl, edge * 0.25);
    if (t > tipFrom) scratch.lerp(tip, Math.min(1, (t - tipFrom) / (1 - tipFrom)));
    return scratch;
  };

export const bodyColor: FeatherColor = (t, u) => {
  scratch.copy(PALETTE.ivory);
  if (t < 0.2) scratch.lerp(PALETTE.graphite, 0.75); // capuz escuro da cabeça
  else if (t < 0.28) scratch.lerp(PALETTE.graphite, 0.75 * (1 - (t - 0.2) / 0.08));
  if (u > 0.5) scratch.multiplyScalar(0.78); // dorso um pouco mais escuro que o peito
  return scratch;
};
