/**
 * Cena 3D do falcão: um canvas fixo sobre o conteúdo, com o falcão, névoa para dar profundidade e as luzes dele. A coreografia (onde o falcão está a cada instante)
 * vem de fora via `setPose`; aqui só se desenha.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { VariantId } from "../../lib/falcon-variants.ts";
import { HUNT, getBehavior, type BehaviorId } from "../../lib/behaviors.ts";
import { POSE_FIELDS, REST_POSE, clamp01, type Pose } from "../../lib/pose.ts";
import { FalconAnimator } from "./animator.ts";
import { PALETTE } from "./geometry.ts";
import { buildDetailedFalcon } from "./model/falcon.ts";
import { STYLES } from "./model/styles.ts";
import type { FalconRig } from "./rig.ts";

const FOV = 32;
const CAMERA_DISTANCE = 9;
const MODEL_SPAN = 6.9; // envergadura do modelo com as asas abertas, em unidades

export interface FalconScene {
  setVariant(id: Exclude<VariantId, "original">): void;
  setPose(pose: Pose): void;
  /** Comportamento do falcão (lib/behaviors.ts) que a coreografia da página pede neste trecho. */
  setBehavior(id: string): void;
  /** Mostra um comportamento isolado, na posição de abertura e com a orientação própria dele; `null` volta a obedecer a página. */
  showcase(id: BehaviorId | null, home?: { x: number; y: number; f: number }): void;
  /** Impõe um comportamento por alguns segundos (a decolagem na abertura) e depois volta ao que a página pede. */
  pulse(id: string, seconds: number): void;
  /** Toca a caçada completa na posição de abertura; `onEnd` quando termina. */
  playHunt(onEnd?: () => void, home?: { x: number; y: number; f: number }): void;
  /** Comportamento em exibição agora (o da sequência, se estiver tocando). */
  activeBehavior(): string;
  /** Opacidade do falcão (0 a 1): na abertura ele surge do fundo, aos poucos. */
  setOpacity(value: number): void;
  /** Quanto o conteúdo está rolando (px/s). */
  setScrollVelocity(value: number): void;
  setPointer(x: number, y: number): void;
  /** 0 a 1: abertura da entrada (asas se abrindo, falcão crescendo). */
  setIntro(value: number): void;
  setActive(active: boolean): void;
  /** Posição do falcão na tela, de -1 a 1, e se ele está visível. */
  screenPosition(): { x: number; y: number; visible: boolean; size: number };
  renderOnce(): void;
  dispose(): void;
}

export function createFalconScene(canvas: HTMLCanvasElement, options: { animate: boolean }): FalconScene {
  const mobile = window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x050505, 13, 40); // o que está ao fundo escurece e some
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = environment;

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80);
  camera.position.set(0, 0, CAMERA_DISTANCE);

  const key = new THREE.DirectionalLight(0xfff1dc, 1.6);
  key.position.set(-3, 5, 6);
  const fill = new THREE.DirectionalLight(0x9fb4ff, 0.5);
  fill.position.set(5, -1, 3);
  const rim = new THREE.DirectionalLight(PALETTE.gold, 1.8);
  rim.position.set(2, 2.5, -5);
  const hemisphere = new THREE.HemisphereLight(0xffffff, 0x1a1a1f, 0.18);
  scene.add(key, fill, rim, hemisphere);

  const setLighting = (lighting: { key: number; fill: number; rim: number; rimColor: THREE.Color; env: number; exposure: number }): void => {
    key.intensity = lighting.key;
    fill.intensity = lighting.fill;
    rim.intensity = lighting.rim;
    rim.color.copy(lighting.rimColor);
    scene.environmentIntensity = lighting.env;
    renderer.toneMappingExposure = lighting.exposure;
  };
  setLighting(STYLES.peregrino.lighting);

  // ----- o falcão
  const pivot = new THREE.Group(); // posição e escala na tela
  const orient = new THREE.Group(); // inclinação, guinada e curva
  orient.rotation.order = "YXZ";
  pivot.add(orient);
  scene.add(pivot);

  let rig: FalconRig | null = null;
  let variant: Exclude<VariantId, "original"> | null = null;
  let pose: Pose = { ...REST_POSE };
  const shown: Pose = { ...REST_POSE }; // pose que vai para a tela (igual a `pose`, salvo no modo de demonstração)
  const animator = new FalconAnimator();
  let sceneBehavior = "display";
  let showcaseId: BehaviorId | null = null;
  let huntOn = false;
  let home = { x: 0.45, y: 0, f: 0.4 };
  let intro = options.animate ? 0 : 1;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  let velocity = 0;
  let opacity = 1;
  let drawn = false;
  let active = true;
  let frameId = 0;
  let elapsed = 0;
  let lastNow = performance.now();
  let halfH = 1;
  let halfW = 1;
  const screen = { x: 0, y: 0, visible: false, size: 0 };

  const visibleHalf = (depth: number): number => Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * depth;

  function resize(): void {
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    halfH = visibleHalf(CAMERA_DISTANCE);
    halfW = halfH * camera.aspect;
  }
  resize();
  window.addEventListener("resize", resize);

  function applyPose(time: number, delta: number): void {
    // o ponteiro inclina o falcão de leve, como se ele reparasse em quem olha
    pointer.sx += (pointer.x - pointer.sx) * 0.05;
    pointer.sy += (pointer.y - pointer.sy) * 0.05;

    // demonstração: a pose segue a orientação do comportamento (amortecida); senão, a que a página pediu
    const showing = huntOn ? animator.activeId : showcaseId;
    if (showing) {
      const target: Pose = { ...REST_POSE, ...home, ...getBehavior(showing).view };
      const k = options.animate ? 1 - Math.exp(-delta / 0.5) : 1;
      for (const field of POSE_FIELDS) shown[field] += (target[field] - shown[field]) * k;
    } else {
      Object.assign(shown, pose);
    }
    const view = shown;
    // fora da tela não há o que recalcular nem desenhar (ele só aparece nas faixas vazias e no pouso)
    const inView = rig !== null && Math.abs(view.x) < 1.7 && Math.abs(view.y) < 1.7 && view.z > -26 && view.z < 7;

    const eased = 1 - Math.pow(1 - clamp01(intro), 3);
    const settled = 1 - clamp01(view.land); // pousado, nada balança: ele fica firme em cima da palavra
    const bob = Math.sin(time * 0.9) * 0.05 * settled;
    const span = Math.min(view.f * halfW * 2, halfH * 2 * 1.3);
    const scale = (span / MODEL_SPAN) * (0.55 + 0.45 * eased);
    const depthFactor = (CAMERA_DISTANCE - view.z) / CAMERA_DISTANCE; // mantém a posição na tela ao variar a profundidade

    pivot.position.set(view.x * halfW * depthFactor, view.y * halfH * depthFactor + bob, view.z);
    pivot.scale.setScalar(scale);
    pivot.rotation.z = view.rs;
    orient.rotation.set(view.rx + pointer.sy * 0.1 * settled, view.ry + pointer.sx * 0.22 * settled + (1 - eased) * 0.8, view.rz - pointer.sx * 0.1 * settled + Math.sin(time * 0.6) * 0.03 * settled);

    // comportamento: o que o showcase/sequência manda, senão o da coreografia da página
    if (!animator.playing) {
      const wanted = showcaseId ?? sceneBehavior;
      if (options.animate) animator.setBehavior(wanted);
      else animator.snapTo(wanted);
    }
    const base = animator.update(options.animate ? delta : 0, time);
    // a pose da página (abertura, mergulho, pouso) também age sobre as asas e as pernas
    const open = view.spread * (0.3 + 0.7 * eased);
    const rigState = {
      ...base,
      spreadL: base.spreadL * open,
      spreadR: base.spreadR * open,
      // a batida é só do comportamento: nem a pose da página nem a velocidade da rolagem a aceleram
      flap: options.animate ? base.flap : 0,
      legReach: Math.max(base.legReach, view.land),
    };
    if (inView) rig?.update(options.animate ? time : 0.4, rigState);

    screen.x = view.x;
    screen.y = view.y;
    screen.size = view.f * (CAMERA_DISTANCE / Math.max(1, CAMERA_DISTANCE - view.z)); // envergadura aparente, em frações da largura
    screen.visible = inView;
    pivot.visible = inView;
  }

  function frame(): void {
    frameId = requestAnimationFrame(frame);
    if (!active) return;
    const now = performance.now();
    const delta = Math.min((now - lastNow) / 1000, 0.05);
    lastNow = now;
    elapsed += delta;
    velocity *= 0.92;
    applyPose(elapsed, delta);
    // desenha enquanto o falcão está na tela e mais uma vez ao sair (para limpar o quadro); depois, nada
    if (screen.visible || drawn) {
      renderer.render(scene, camera);
      drawn = screen.visible;
    }
  }

  function renderOnce(): void {
    applyPose(0.4, 0);
    renderer.render(scene, camera);
  }

  if (options.animate) frameId = requestAnimationFrame(frame);

  return {
    setVariant(id) {
      if (id === variant) return;
      variant = id;
      if (rig) {
        orient.remove(rig.group);
        rig.dispose();
      }
      rig = buildDetailedFalcon("peregrino");
      rig.setOpacity(opacity);
      orient.add(rig.group);
      setLighting(rig.lighting ?? STYLES.peregrino.lighting);
      if (!options.animate) renderOnce();
    },
    setPose(next) {
      pose = next;
      if (!options.animate) renderOnce();
    },
    setBehavior(id) {
      if (id === sceneBehavior) return;
      sceneBehavior = id;
    },
    showcase(id, next) {
      showcaseId = id;
      if (next) home = next;
      if (!options.animate) renderOnce();
    },
    pulse(id, seconds) {
      animator.pulse(id, seconds);
    },
    playHunt(onEnd, next) {
      if (next) home = next;
      huntOn = true;
      animator.playSequence(HUNT, () => {
        huntOn = false;
        onEnd?.();
      });
    },
    activeBehavior: () => animator.activeId,
    setOpacity(value) {
      opacity = value;
      rig?.setOpacity(value);
    },
    setScrollVelocity(value) {
      velocity = value;
    },
    setPointer(x, y) {
      pointer.x = x;
      pointer.y = y;
    },
    setIntro(value) {
      intro = value;
    },
    setActive(value) {
      active = value;
      if (value) lastNow = performance.now();
    },
    screenPosition: () => ({ ...screen }),
    renderOnce,
    dispose() {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      rig?.dispose();
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
