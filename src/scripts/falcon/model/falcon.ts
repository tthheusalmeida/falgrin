/**
 * O falcão detalhado. Convenções: bico para -Z, asas ao longo de ±X, "para cima" é +Y.
 *
 * Anatomia (cada peça é uma pena ou parte real do animal):
 *  - asa: terciárias e secundárias no antebraço, dez primárias na "mão", e três fileiras de coberteiras por cima;
 *  - cauda: doze retrizes em leque com coberteiras em cima e embaixo;
 *  - cabeça com capuz, faixa malar, olho com anel e sobrancelha, bico em gancho com cera;
 *  - pernas com "calças" de penas, tarsos e dedos com garras, que se estendem no pouso e fecham na captura.
 *
 * Controles independentes (lib/rig-state.ts), aplicados em `update`:
 *  - asa esquerda e direita separadas (abertura, elevação), mão varrida e pulso dobrado, leque das primárias,
 *    curvatura e batida assimétrica (descida forte, subida com a asa flexionada, ponta atrasada);
 *  - cauda: leque, elevação e giro; tronco: alongamento (mergulho) e respiração;
 *  - cabeça: giro, inclinação e rolagem independentes do tronco, com o pescoço deformando suavemente;
 *  - pernas: recolhidas a estendidas; garras: fechadas a abertas.
 * As penas são InstancedMesh (um desenho por tipo, com cores próprias em cima e embaixo).
 */
import * as THREE from "three";
import type { DetailedStyle } from "../../../lib/falcon-variants.ts";
import { NEUTRAL_RIG, type RigState } from "../../../lib/rig-state.ts";
import type { FalconRig } from "../rig.ts";
import { TOE_BASE, beakGeometries, bodyGeometry, footGeometries } from "./body.ts";
import { featherGeometry, featherGlowTexture, featherTexture } from "./feather.ts";
import { C, STYLES, type FeatherClass } from "./styles.ts";

const rad = THREE.MathUtils.degToRad;
const lerp = THREE.MathUtils.lerp;
const clamp = THREE.MathUtils.clamp;
const smooth = (t: number): number => t * t * (3 - 2 * t);

/** Articulações da asa direita (a esquerda é o espelho em X): ombro, pulso e ponta da "mão", abertas e recolhidas. */
const OPEN = { S: new THREE.Vector3(0.26, 0.1, -0.28), W: new THREE.Vector3(1.4, 0.13, 0.06), H: new THREE.Vector3(2.05, 0.11, 0.3) };
const FOLD = { S: new THREE.Vector3(0.26, 0.1, -0.28), W: new THREE.Vector3(0.5, 0.12, 0.3), H: new THREE.Vector3(0.62, 0.1, 0.75) };
const ARM = 0.52; // fração do trajeto ombro->ponta que é antebraço (o resto é mão)
const TAIL_ROOT = new THREE.Vector3(0, 0.0, 0.95);
/** Onde a cabeça se liga ao tronco: o pivô da cabeça e do pescoço. */
const NECK = new THREE.Vector3(0, 0.03, -0.42);

const along = (joints: typeof OPEN, s: number, target: THREE.Vector3): THREE.Vector3 =>
  s < ARM ? target.lerpVectors(joints.S, joints.W, s / ARM) : target.lerpVectors(joints.W, joints.H, (s - ARM) / (1 - ARM));

/** Ângulo (a partir de +Z, para fora) em cada ponto da asa. */
const angleAt = (s: number, open: boolean): number => {
  if (open) return s < ARM ? lerp(rad(4), rad(33), s / ARM) : lerp(rad(35), rad(71), (s - ARM) / (1 - ARM));
  return lerp(rad(3), rad(11), s);
};

/** Comprimento da pena de voo em cada ponto: secundárias ~1, primárias crescendo até a 9ª e encurtando na 10ª. */
const flightLength = (s: number): number => {
  if (s < ARM) return lerp(0.8, 1.0, s / ARM);
  const t = (s - ARM) / (1 - ARM);
  return t < 0.82 ? lerp(0.97, 1.36, t / 0.82) : lerp(1.36, 1.14, (t - 0.82) / 0.18);
};

interface Slot {
  cls: FeatherClass;
  pointed: boolean;
  kind: "wing" | "tail";
  side: 1 | -1;
  index: number;
  /** Posição relativa dentro da classe (0 a 1), para o leque das primárias. */
  u: number;
  openBase: THREE.Vector3;
  foldBase: THREE.Vector3;
  openAngle: number;
  foldAngle: number;
  length: number;
  width: number;
  droop: number;
  reach: number;
  phase: number;
  fan?: number;
}

export function buildDetailedFalcon(styleId: DetailedStyle): FalconRig {
  const style = STYLES[styleId];
  const disposables: { dispose(): void }[] = [];
  const materials: THREE.Material[] = [];
  const track = <T extends { dispose(): void }>(item: T): T => {
    disposables.push(item);
    if (item instanceof THREE.Material) materials.push(item);
    return item;
  };
  const group = new THREE.Group();
  const inner = new THREE.Group(); // recebe o alongamento do tronco e a respiração
  group.add(inner);
  const random = seeded(styleId.length * 977 + 13);

  // ------------------------------------------------------------------ penas (posições)
  const pointedSlots: Slot[] = [];
  const roundedSlots: Slot[] = [];
  const add = (slot: Omit<Slot, "index">): void => {
    const list = slot.pointed ? pointedSlots : roundedSlots;
    list.push({ ...slot, index: list.length });
  };

  const wingFeather = (cls: FeatherClass, pointed: boolean, s: number, u: number, lengthScale: number, width: number, forward: number, lift: number, droop: number, reach: number): void => {
    for (const side of [1, -1] as const) {
      const openBase = along(OPEN, s, new THREE.Vector3());
      const foldBase = along(FOLD, s, new THREE.Vector3());
      openBase.z -= forward;
      foldBase.z -= forward * 0.6;
      openBase.y += lift;
      foldBase.y += lift;
      add({
        cls,
        pointed,
        kind: "wing",
        side,
        u,
        openBase,
        foldBase,
        openAngle: angleAt(s, true) + (random() - 0.5) * 0.03,
        foldAngle: angleAt(s, false),
        length: flightLength(s) * lengthScale,
        width,
        droop,
        reach,
        phase: random() * Math.PI * 2,
      });
    }
  };

  // terciárias, secundárias (antebraço) e primárias (mão)
  for (let i = 0; i < 3; i++) wingFeather("tertial", false, i * 0.022, i / 2, 0.82, 0.3, 0, i * 0.003, -0.04, 0.02);
  for (let i = 0; i < 12; i++) wingFeather("secondary", false, 0.07 + (i / 11) * (ARM - 0.07), i / 11, 1, 0.27, 0, 0.004 + i * 0.002, -0.05, 0.08 + 0.4 * (i / 11));
  for (let i = 0; i < 10; i++) wingFeather("primary", true, ARM + 0.012 + (i / 9) * (1 - ARM - 0.02), i / 9, 1, 0.2 - 0.045 * (i / 9), 0, 0.02 + i * 0.002, -0.05, 0.55 + 0.45 * (i / 9));
  // coberteiras: três fileiras, cada uma mais curta e mais à frente
  const coverts: [FeatherClass, number, number, number, number, number][] = [
    ["greater", 22, 0.5, 0.2, 0.1, 0.045],
    ["median", 22, 0.34, 0.17, 0.2, 0.07],
    ["lesser", 26, 0.22, 0.13, 0.31, 0.095],
  ];
  for (const [cls, count, lengthScale, width, forward, lift] of coverts) {
    for (let i = 0; i < count; i++) {
      const s = 0.015 + (i / (count - 1)) * 0.97;
      wingFeather(cls, false, s, 0.5, lengthScale, width, forward, lift, -0.03, 0.05 + 0.9 * s);
    }
  }

  // cauda: doze retrizes em leque, coberteiras por cima e por baixo
  const tailCount = 12;
  for (let i = 0; i < tailCount; i++) {
    const centered = (i / (tailCount - 1) - 0.5) * 2;
    add({
      cls: "tail",
      pointed: false,
      kind: "tail",
      side: 1,
      u: 0.5,
      openBase: TAIL_ROOT.clone().add(new THREE.Vector3(centered * 0.05, 0, 0)),
      foldBase: TAIL_ROOT.clone(),
      openAngle: centered,
      foldAngle: centered,
      length: 1.0 - Math.abs(centered) * 0.13,
      width: 0.25,
      droop: -0.02,
      reach: 0,
      phase: random() * Math.PI * 2,
      fan: centered,
    });
  }
  for (let i = 0; i < 10; i++) {
    const centered = (i / 9 - 0.5) * 2;
    for (const under of [false, true]) {
      add({
        cls: under ? "tertial" : "greater",
        pointed: false,
        kind: "tail",
        side: 1,
        u: 0.5,
        openBase: TAIL_ROOT.clone().add(new THREE.Vector3(centered * 0.07, under ? -0.045 : 0.045, -0.3)),
        foldBase: TAIL_ROOT.clone().add(new THREE.Vector3(centered * 0.04, under ? -0.045 : 0.045, -0.3)),
        openAngle: centered * 0.9,
        foldAngle: centered * 0.9,
        length: 0.42,
        width: 0.2,
        droop: under ? -0.08 : 0.02,
        reach: 0,
        phase: random() * Math.PI * 2,
        fan: centered,
      });
    }
  }

  // ------------------------------------------------------------------ materiais e malhas instanciadas
  const topTexture = track(featherTexture({ barred: false, contrast: 0.8 }));
  const underTexture = track(featherTexture({ barred: true, contrast: 0.7 }));
  const glowTexture = style.glow > 0 ? track(featherGlowTexture()) : null;

  const material = (side: THREE.Side, map: THREE.Texture, glow: boolean): THREE.MeshStandardMaterial => {
    const m = style.material;
    const parameters: THREE.MeshPhysicalMaterialParameters = {
      map,
      bumpMap: map,
      bumpScale: 0.6,
      metalness: m.metalness,
      roughness: m.roughness,
      envMapIntensity: m.envMapIntensity,
      side,
      flatShading: style.flat,
    };
    if (glow && glowTexture) {
      parameters.emissive = C.gold;
      parameters.emissiveMap = glowTexture;
      parameters.emissiveIntensity = 1.6 * style.glow;
    }
    if (m.clearcoat > 0) return track(new THREE.MeshPhysicalMaterial({ ...parameters, clearcoat: m.clearcoat, clearcoatRoughness: m.clearcoatRoughness }));
    return track(new THREE.MeshStandardMaterial(parameters));
  };

  const meshes: { slots: Slot[]; top: THREE.InstancedMesh; under: THREE.InstancedMesh }[] = [];
  const makeMeshes = (slots: Slot[], pointed: boolean): void => {
    if (slots.length === 0) return;
    const geometry = track(featherGeometry(pointed, style.featherSegments, style.flat));
    const top = new THREE.InstancedMesh(geometry, material(THREE.FrontSide, topTexture, true), slots.length);
    const under = new THREE.InstancedMesh(geometry, material(THREE.BackSide, underTexture, false), slots.length);
    under.instanceMatrix = top.instanceMatrix; // as duas faces compartilham as posições
    top.frustumCulled = false;
    under.frustumCulled = false;
    slots.forEach((slot, i) => {
      const jitter = 1 + (random() - 0.5) * 2 * style.jitter;
      const topColor = style.top[slot.cls].clone();
      const underColor = style.under[slot.cls].clone();
      top.setColorAt(i, topColor.multiplyScalar(jitter));
      under.setColorAt(i, underColor.multiplyScalar(jitter));
    });
    inner.add(top, under);
    meshes.push({ slots, top, under });
  };
  makeMeshes(pointedSlots, true);
  makeMeshes(roundedSlots, false);

  // ------------------------------------------------------------------ corpo (com pescoço deformável)
  const bodyMaterial = (): THREE.MeshStandardMaterial => {
    const m = style.material;
    const parameters: THREE.MeshPhysicalMaterialParameters = { vertexColors: true, metalness: m.metalness, roughness: m.roughness, envMapIntensity: m.envMapIntensity, flatShading: style.flat };
    return m.clearcoat > 0
      ? track(new THREE.MeshPhysicalMaterial({ ...parameters, clearcoat: m.clearcoat, clearcoatRoughness: m.clearcoatRoughness }))
      : track(new THREE.MeshStandardMaterial(parameters));
  };
  const solid = bodyMaterial();
  const body = track(bodyGeometry(style));
  inner.add(new THREE.Mesh(body, solid));

  // pele do pescoço: cada vértice da frente do corpo gira com a cabeça na proporção do seu peso (0 no tronco, 1 na cabeça)
  const bodyPosition = body.getAttribute("position") as THREE.BufferAttribute;
  const bodyNormal = body.getAttribute("normal") as THREE.BufferAttribute;
  const restPosition = Float32Array.from(bodyPosition.array as ArrayLike<number>);
  const restNormal = Float32Array.from(bodyNormal.array as ArrayLike<number>);
  const skinned: { index: number; weight: number }[] = [];
  for (let i = 0; i < bodyPosition.count; i++) {
    const z = restPosition[i * 3 + 2];
    const weight = smooth(clamp((-0.28 - z) / 0.3, 0, 1));
    if (weight > 0) skinned.push({ index: i, weight });
  }

  // ------------------------------------------------------------------ cabeça (bico, olhos, sobrancelhas): grupo rígido no pescoço
  const head = new THREE.Group();
  head.position.copy(NECK);
  inner.add(head);
  const addToHead = (object: THREE.Object3D): void => {
    object.position.sub(NECK);
    head.add(object);
  };

  const { upper, lower } = beakGeometries(style);
  addToHead(new THREE.Mesh(track(upper), solid));
  addToHead(new THREE.Mesh(track(lower), solid));

  const eyeMaterial = track(new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.08, metalness: 0.2 }));
  const ringMaterial = track(new THREE.MeshStandardMaterial({ color: style.accent.eyeRing, metalness: 0.7, roughness: 0.3 }));
  const eyeGeometry = track(new THREE.SphereGeometry(0.058, style.flat ? 7 : 20, style.flat ? 5 : 14));
  const ringGeometry = track(new THREE.TorusGeometry(0.066, 0.008, 8, style.flat ? 8 : 24));
  const browGeometry = track(new THREE.SphereGeometry(0.06, 10, 8));
  for (const side of [1, -1]) {
    const eye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    eye.position.set(0.178 * side, 0.115, -0.78);
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.position.copy(eye.position);
    ring.rotation.y = (Math.PI / 2) * side + 0.18 * side;
    const brow = new THREE.Mesh(browGeometry, solid);
    brow.position.set(0.17 * side, 0.185, -0.79);
    brow.scale.set(1.1, 0.34, 1.6);
    brow.rotation.set(0.1, 0, -0.35 * side);
    addToHead(eye);
    addToHead(ring);
    addToHead(brow);
  }

  // ------------------------------------------------------------------ pernas e garras
  const feet = footGeometries(style);
  const legMaterial = bodyMaterial();
  const thighGeometry = track(new THREE.SphereGeometry(0.15, style.flat ? 6 : 16, style.flat ? 5 : 12));
  const thighMaterial = track(new THREE.MeshStandardMaterial({ color: style.body.belly, roughness: 0.7, metalness: style.material.metalness * 0.6, flatShading: style.flat }));
  const legs: THREE.Group[] = [];
  const toes: { pivot: THREE.Group; back: boolean }[] = [];
  for (const side of [1, -1]) {
    const leg = new THREE.Group();
    leg.position.set(0.15 * side, -0.24, 0.3);
    leg.add(new THREE.Mesh(track(feet.leg), legMaterial));
    feet.toes.forEach((toe, index) => {
      // cada dedo gira em torno da base; a garra vai junto com ele
      const pivot = new THREE.Group();
      pivot.position.copy(TOE_BASE);
      pivot.add(new THREE.Mesh(track(toe), legMaterial), new THREE.Mesh(track(feet.talons[index]), legMaterial));
      leg.add(pivot);
      toes.push({ pivot, back: feet.back[index] });
    });
    inner.add(leg);
    legs.push(leg);
    const thigh = new THREE.Mesh(thighGeometry, thighMaterial);
    thigh.position.set(0.17 * side, -0.14, 0.32);
    thigh.scale.set(0.9, 1.15, 1.5);
    inner.add(thigh);
  }


  // ------------------------------------------------------------------ animação
  const matrix = new THREE.Matrix4();
  const direction = new THREE.Vector3();
  const rightAxis = new THREE.Vector3();
  const upAxis = new THREE.Vector3();
  const position = new THREE.Vector3();
  const rel = new THREE.Vector3();
  const worldUp = new THREE.Vector3(0, 1, 0);
  const euler = new THREE.Euler(0, 0, 0, "YXZ");
  const headRotation = new THREE.Quaternion();
  const axis = new THREE.Vector3();
  const vertex = new THREE.Vector3();
  const lastHead = { pitch: NaN, yaw: NaN, roll: NaN, neck: NaN };

  /** Gira os vértices do pescoço e da cabeça com o peso de cada um (Rodrigues) e recalcula o que mudou. */
  const skinNeck = (pitch: number, yaw: number, roll: number, neck: number): void => {
    const still = (a: number, b: number): boolean => Math.abs(a - b) < 0.002;
    if (still(lastHead.pitch, pitch) && still(lastHead.yaw, yaw) && still(lastHead.roll, roll) && still(lastHead.neck, neck)) return;
    Object.assign(lastHead, { pitch, yaw, roll, neck });
    euler.set(pitch, yaw, roll, "YXZ");
    headRotation.setFromEuler(euler);
    const angle = 2 * Math.acos(clamp(headRotation.w, -1, 1));
    const sin = Math.sqrt(Math.max(1 - headRotation.w * headRotation.w, 0));
    if (sin < 1e-5) axis.set(0, 1, 0);
    else axis.set(headRotation.x / sin, headRotation.y / sin, headRotation.z / sin);
    const positions = bodyPosition.array as Float32Array;
    const normals = bodyNormal.array as Float32Array;
    for (const { index, weight } of skinned) {
      const o = index * 3;
      const theta = angle * weight;
      const cos = Math.cos(theta);
      const s = Math.sin(theta);
      vertex.set(restPosition[o] - NECK.x, restPosition[o + 1] - NECK.y, restPosition[o + 2] - NECK.z);
      rotateAround(vertex, axis, cos, s);
      positions[o] = vertex.x + NECK.x;
      positions[o + 1] = vertex.y + NECK.y;
      positions[o + 2] = vertex.z + NECK.z + neck * 0.06 * weight;
      vertex.set(restNormal[o], restNormal[o + 1], restNormal[o + 2]);
      rotateAround(vertex, axis, cos, s);
      normals[o] = vertex.x;
      normals[o + 1] = vertex.y;
      normals[o + 2] = vertex.z;
    }
    bodyPosition.needsUpdate = true;
    bodyNormal.needsUpdate = true;
    head.rotation.copy(euler);
    head.position.set(NECK.x, NECK.y, NECK.z + neck * 0.06);
  };

  // A fase da batida é somada quadro a quadro (e não `tempo × frequência`): assim, mudar de comportamento nunca
  // dá um salto de fase, que apareceria como um tremor rápido de asas. A cadência é a mesma em todo voo.
  let phase = 0;
  let lastTime = 0;

  const update = (time: number, rig: Readonly<RigState>): void => {
    const dt = clamp(time - lastTime, 0, 0.1);
    lastTime = time;
    phase += dt * rig.flapRate * Math.PI * 2;
    const flapAmp = 0.02 + 0.6 * rig.flap;
    // batida assimétrica, mas suave: descida um pouco mais longa e forte, subida com a asa flexionada
    const wave = Math.sin(phase) + (rig.downBias - 0.5) * 0.3 * Math.sin(2 * phase);
    const upstroke = (0.5 + 0.5 * Math.cos(phase)) ** 2;

    for (const { slots, top, under } of meshes) {
      for (const slot of slots) {
        if (slot.kind === "wing") {
          const isRight = slot.side === 1;
          const open = clamp(isRight ? rig.spreadR : rig.spreadL, 0, 1);
          const lift = isRight ? rig.liftR : rig.liftL;
          const hand = clamp((slot.reach - 0.35) / 0.5, 0, 1); // 0 no antebraço, 1 na ponta da mão
          const flex = clamp(rig.handFlex + upstroke * rig.flap * (0.3 + 0.5 * rig.downBias), 0, 1);

          position.lerpVectors(slot.foldBase, slot.openBase, open);
          let angle = lerp(slot.foldAngle, slot.openAngle, open);
          // mão varrida para trás (diamante do mergulho) e pulso dobrado
          position.lerp(slot.foldBase, rig.sweep * 0.6 * hand);
          angle = lerp(angle, slot.foldAngle, rig.sweep * 0.5 * hand);
          position.y -= flex * 0.22 * hand;
          position.lerp(slot.foldBase, flex * 0.25 * hand);
          angle -= flex * 0.12 * hand;
          if (slot.cls === "primary") angle += (slot.u - 0.5) * (rig.fan - 0.5) * 0.5;
          const droop = slot.droop - rig.curve * 0.18 * slot.reach - flex * 0.12 * hand;
          direction.set(Math.sin(angle), droop, Math.cos(angle));

          // batida: gira em torno do ombro; a ponta atrasa e ondula; asa recolhida quase não bate
          const amp = flapAmp * (0.15 + 0.85 * open);
          const lag = Math.sin(phase - slot.reach * 1.3) * slot.reach * 0.38 * (amp + 0.04);
          const roll = lift + amp * wave + lag;
          const cos = Math.cos(roll);
          const sin = Math.sin(roll);
          rel.copy(position).sub(OPEN.S);
          position.set(OPEN.S.x + rel.x * cos - rel.y * sin, OPEN.S.y + rel.x * sin + rel.y * cos, position.z);
          direction.set(direction.x * cos - direction.y * sin, direction.x * sin + direction.y * cos, direction.z);
          direction.x += Math.sin(time * 0.9 + slot.phase) * 0.012 * slot.reach * open;
          direction.y += Math.sin(time * 0.7 + slot.phase) * 0.01 * slot.reach * open;
        } else {
          // cauda: leque, elevação e giro; acompanha a batida em contrapeso
          const fan = slot.fan ?? 0;
          const spreadAngle = lerp(rad(3), rad(38), rig.tailFan);
          const angle = fan * spreadAngle + rig.tailYaw * 0.5;
          position.copy(slot.openBase);
          direction.set(Math.sin(angle), slot.droop + rig.tailPitch * 0.5 - 0.05 * wave * (rig.flap + 0.1), Math.cos(angle));
        }

        position.x *= slot.side;
        direction.x *= slot.side;
        direction.normalize();
        rightAxis.crossVectors(direction, worldUp).normalize();
        upAxis.crossVectors(rightAxis, direction).normalize();
        matrix.makeBasis(rightAxis.multiplyScalar(slot.width), direction.multiplyScalar(slot.length), upAxis);
        matrix.setPosition(position);
        top.setMatrixAt(slot.index, matrix);
      }
      top.instanceMatrix.needsUpdate = true;
      under.instanceMatrix.needsUpdate = true;
    }

    // cabeça e pescoço
    skinNeck(rig.headPitch, rig.headYaw, rig.headRoll, rig.neck);

    // tronco: alongado e estreito no mergulho; o peito respira
    const breathe = 1 + rig.breath * 0.014 * Math.sin(time * 1.7);
    inner.scale.set((1 - 0.14 * rig.stretch) * breathe, (1 - 0.14 * rig.stretch) * breathe, 1 + 0.24 * rig.stretch);

    // pernas: recolhidas para trás em voo, estendidas à frente e para baixo; garras fecham e abrem
    const reach = smooth(clamp(rig.legReach, 0, 1));
    for (const leg of legs) leg.rotation.x = lerp(-1.5, 0.5, reach);
    for (const { pivot, back } of toes) pivot.rotation.x = back ? lerp(0.95, 0.05, rig.toeOpen) : lerp(-0.95, -0.05, rig.toeOpen);

  };

  update(0, { ...NEUTRAL_RIG, flap: 0, breath: 0 });
  const setOpacity = (value: number): void => {
    for (const material of materials) {
      const transparent = value < 1;
      if (material.transparent !== transparent) material.needsUpdate = true;
      material.transparent = transparent;
      material.opacity = value;
    }
  };
  return { group, update, lighting: style.lighting, setOpacity, dispose: () => disposables.forEach((item) => item.dispose()) };
}

/** Rotação de Rodrigues de `vector` em torno de `axis` (unitário), com cos e sin já calculados. */
function rotateAround(vector: THREE.Vector3, axis: THREE.Vector3, cos: number, sin: number): void {
  const dot = axis.dot(vector);
  const cx = axis.y * vector.z - axis.z * vector.y;
  const cy = axis.z * vector.x - axis.x * vector.z;
  const cz = axis.x * vector.y - axis.y * vector.x;
  vector.set(vector.x * cos + cx * sin + axis.x * dot * (1 - cos), vector.y * cos + cy * sin + axis.y * dot * (1 - cos), vector.z * cos + cz * sin + axis.z * dot * (1 - cos));
}

/** Sorteio repetível: cada versão sempre tem as mesmas variações de pena. */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}
