/** Corpo, cabeça, bico e patas do falcão: perfis revolucionados e tubos ao longo de curvas, com cor por região. */
import * as THREE from "three";
import type { StyleDef } from "./styles.ts";

const smooth = (edge0: number, edge1: number, value: number): number => {
  const t = THREE.MathUtils.clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Seções do corpo, do bico à cauda: [z, meia-largura, meia-altura, centro y]. */
const SECTIONS: readonly (readonly [number, number, number, number])[] = [
  [-0.93, 0.0, 0.0, 0.05],
  [-0.9, 0.08, 0.08, 0.05],
  [-0.84, 0.16, 0.16, 0.06],
  [-0.74, 0.215, 0.21, 0.065],
  [-0.6, 0.2, 0.2, 0.055],
  [-0.46, 0.185, 0.185, 0.035],
  [-0.3, 0.245, 0.245, 0.0],
  [-0.05, 0.315, 0.31, -0.02],
  [0.25, 0.285, 0.27, -0.02],
  [0.6, 0.2, 0.185, 0.0],
  [0.95, 0.115, 0.1, 0.015],
  [1.2, 0.0, 0.0, 0.02],
];

const toVec = (values: readonly (readonly [number, number, number, number])[], pick: (row: readonly [number, number, number, number]) => [number, number, number]) =>
  new THREE.CatmullRomCurve3(values.map((row) => new THREE.Vector3(...pick(row))), false, "catmullrom", 0.5);

/** Pinta um ponto do corpo conforme a região: dorso, ventre, capuz, "bigode" do falcão e barras do peito. */
function paintBody(style: StyleDef, x: number, y: number, z: number, hh: number, cy: number): THREE.Color {
  const { back, belly, hood, bar, barStrength } = style.body;
  const yr = (y - cy) / Math.max(hh, 0.001); // -1 ventre, +1 dorso
  const head = smooth(-0.44, -0.6, z);
  const bellyAmount = smooth(0.15 + 0.5 * head, -0.35 + 0.5 * head, yr);
  const color = back.clone().lerp(belly, bellyAmount);

  // capuz escuro: topo da cabeça e nuca
  const cap = head * smooth(-0.1, 0.3, yr) + smooth(-0.22, -0.46, z) * smooth(0.25, 0.65, yr) * 0.7;
  color.lerp(hood, Math.min(1, cap));

  // faixa malar (o "bigode"): desce do olho pela bochecha
  const stripe = Math.exp(-Math.pow((Math.abs(x) - 0.17) / 0.034, 2)) * Math.exp(-Math.pow((z + 0.73) / 0.075, 2)) * smooth(0.02, -0.06, y - cy);
  color.lerp(hood, Math.min(1, stripe * 1.4));

  // barras finas no peito e nos flancos
  const zone = smooth(-0.32, -0.18, z) * smooth(0.85, 0.55, z);
  const phase = z * 36 + Math.sin(x * 20) * 0.5;
  const bars = smooth(0.35, 0.75, Math.sin(phase)) * zone * smooth(0.3, 0.7, bellyAmount) * barStrength;
  color.lerp(bar, bars);
  return color;
}

export function bodyGeometry(style: StyleDef): THREE.BufferGeometry {
  const shape = toVec(SECTIONS, ([z, hw, hh]) => [z, hw, hh]);
  const center = toVec(SECTIONS, ([, , , cy]) => [cy, 0, 0]);
  const rings = style.bodyRings;
  const sides = style.bodySides;
  const exponent = style.flat ? 2 : 2.35;

  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i < rings; i++) {
    const t = i / (rings - 1);
    const { x: z, y: hw, z: hh } = shape.getPoint(t);
    const cy = center.getPoint(t).x;
    for (let j = 0; j < sides; j++) {
      const angle = (j / sides) * Math.PI * 2;
      const ca = Math.cos(angle);
      const sa = Math.sin(angle);
      const x = hw * Math.sign(ca) * Math.pow(Math.abs(ca), 2 / exponent);
      const y = cy + hh * Math.sign(sa) * Math.pow(Math.abs(sa), 2 / exponent);
      positions.push(x, y, z);
      const color = paintBody(style, x, y, z, hh, cy);
      colors.push(color.r, color.g, color.b);
    }
  }
  for (let i = 0; i < rings - 1; i++) {
    for (let j = 0; j < sides; j++) {
      const a = i * sides + j;
      const b = i * sides + ((j + 1) % sides);
      const c = a + sides;
      const d = b + sides;
      indices.push(a, b, c, b, d, c);
    }
  }

  let geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  if (style.flat) {
    geometry = geometry.toNonIndexed();
    mosaicColors(geometry, style);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** Facetado: cada triângulo recebe uma cor do mosaico, mantendo o capuz escuro. */
function mosaicColors(geometry: THREE.BufferGeometry, style: StyleDef): void {
  const palette = style.mosaic ?? [style.body.back];
  const position = geometry.getAttribute("position");
  const color = geometry.getAttribute("color") as THREE.BufferAttribute;
  for (let tri = 0; tri < position.count / 3; tri++) {
    const i = tri * 3;
    const z = (position.getZ(i) + position.getZ(i + 1) + position.getZ(i + 2)) / 3;
    const y = (position.getY(i) + position.getY(i + 1) + position.getY(i + 2)) / 3;
    const base = new THREE.Color(color.getX(i), color.getY(i), color.getZ(i));
    const dark = base.r < 0.2;
    const pick = dark ? base : palette[Math.abs(tri * 7 + Math.floor(z * 9) + (y > 0 ? 3 : 0)) % palette.length];
    for (let k = 0; k < 3; k++) color.setXYZ(i + k, pick.r, pick.g, pick.b);
  }
}

/** Tubo ao longo de uma curva, com raio e cor variáveis (bico, mandíbula, patas, dedos). */
export function tubeAlong(points: THREE.Vector3[], radius: (t: number) => [number, number], sides: number, rings: number, color: (t: number) => THREE.Color, flat = false): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.5);
  const frames = curve.computeFrenetFrames(rings - 1, false);
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i < rings; i++) {
    const t = i / (rings - 1);
    const center = curve.getPoint(t);
    const [rx, ry] = radius(t);
    const normal = frames.normals[i];
    const binormal = frames.binormals[i];
    const paint = color(t);
    for (let j = 0; j < sides; j++) {
      const angle = (j / sides) * Math.PI * 2;
      const dx = Math.cos(angle) * rx;
      const dy = Math.sin(angle) * ry;
      positions.push(center.x + normal.x * dx + binormal.x * dy, center.y + normal.y * dx + binormal.y * dy, center.z + normal.z * dx + binormal.z * dy);
      colors.push(paint.r, paint.g, paint.b);
    }
  }
  for (let i = 0; i < rings - 1; i++) {
    for (let j = 0; j < sides; j++) {
      const a = i * sides + j;
      const b = i * sides + ((j + 1) % sides);
      const c = a + sides;
      const d = b + sides;
      indices.push(a, b, c, b, d, c);
    }
  }
  let geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  if (flat) geometry = geometry.toNonIndexed();
  geometry.computeVertexNormals();
  return geometry;
}

const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);

/** Bico superior em gancho (cera dourada na base, ponta escura) e mandíbula inferior. */
export function beakGeometries(style: StyleDef): { upper: THREE.BufferGeometry; lower: THREE.BufferGeometry } {
  const sides = style.flat ? 6 : 16;
  const rings = style.flat ? 8 : 24;
  const upper = tubeAlong(
    [V(0, 0.05, -0.9), V(0, 0.058, -0.99), V(0, 0.05, -1.07), V(0, 0.02, -1.13), V(0, -0.03, -1.145), V(0, -0.085, -1.11)],
    (t) => [0.072 * (1 - 0.82 * t) * (t > 0.85 ? 1 - (t - 0.85) * 5 : 1) + 0.004, 0.085 * (1 - 0.8 * t) * (t > 0.85 ? 1 - (t - 0.85) * 5 : 1) + 0.004],
    sides,
    rings,
    (t) => (t < 0.26 ? style.accent.cere : t > 0.82 ? style.accent.tip : style.accent.beak),
    style.flat,
  );
  const lower = tubeAlong(
    [V(0, 0.005, -0.88), V(0, 0.0, -0.97), V(0, -0.012, -1.04), V(0, -0.02, -1.085)],
    (t) => [0.052 * (1 - 0.7 * t) + 0.004, 0.034 * (1 - 0.7 * t) + 0.004],
    sides,
    Math.floor(rings * 0.6),
    (t) => (t < 0.3 ? style.accent.cere : style.accent.beak),
    style.flat,
  );
  return { upper, lower };
}

/** Uma pata: tarso dourado apontando para baixo (-Y) e quatro dedos com garras, três à frente e um atrás. */
/** Ponto onde o tarso termina e os dedos nascem: o pivô de cada dedo (as geometrias dos dedos e garras são relativas a ele). */
export const TOE_BASE = new THREE.Vector3(0, -0.4, -0.01);

export function footGeometries(style: StyleDef): { leg: THREE.BufferGeometry; toes: THREE.BufferGeometry[]; talons: THREE.BufferGeometry[]; back: boolean[] } {
  const sides = style.flat ? 5 : 10;
  const leg = tubeAlong([V(0, 0, 0), V(0, -0.14, 0.005), V(0, -0.28, 0), V(0, -0.4, -0.01)], (t) => [0.034 - 0.008 * t, 0.034 - 0.008 * t], sides, 10, () => style.accent.feet, style.flat);
  const toes: THREE.BufferGeometry[] = [];
  const talons: THREE.BufferGeometry[] = [];
  // direções dos dedos em relação ao fim do tarso (o dedo traseiro aponta para +Z)
  const directions: [number, number][] = [
    [-0.55, -1],
    [0, -1],
    [0.55, -1],
    [0, 1],
  ];
  directions.forEach(([spreadX, forward], index) => {
    const length = index === 3 ? 0.13 : 0.2;
    const dir = new THREE.Vector3(spreadX * 0.6, -0.12, forward).normalize();
    const base = V(0, -0.4, -0.01);
    const mid = base.clone().addScaledVector(dir, length * 0.55).add(V(0, -0.015, 0));
    const end = base.clone().addScaledVector(dir, length).add(V(0, -0.05, 0));
    toes.push(tubeAlong([base, mid, end], (t) => [0.024 - 0.008 * t, 0.022 - 0.007 * t], sides, 6, () => style.accent.feet, style.flat));
    const tip = end.clone().addScaledVector(dir, 0.1).add(V(0, -0.075, 0));
    talons.push(tubeAlong([end, end.clone().addScaledVector(dir, 0.05).add(V(0, -0.02, 0)), tip], (t) => [0.02 * (1 - t) + 0.002, 0.02 * (1 - t) + 0.002], 6, 6, () => style.accent.talon, style.flat));
  });
  // dedos e garras viram relativos ao pivô, para poderem fechar e abrir girando em torno dele
  [...toes, ...talons].forEach((geometry) => geometry.translate(-TOE_BASE.x, -TOE_BASE.y, -TOE_BASE.z));
  return { leg, toes, talons, back: directions.map(([, forward]) => forward > 0) };
}
