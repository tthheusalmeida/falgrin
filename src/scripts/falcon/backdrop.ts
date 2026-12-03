/**
 * Cenário de fundo: um canvas atrás de todo o conteúdo que desenha névoa em movimento e um facho de luz num único
 * shader de tela cheia. A luz, a cor e a névoa vêm do "clima" da seção (lib/moods.ts).
 * Renderiza em metade da resolução (é névoa, não precisa de nitidez) e para quando a aba está oculta.
 */
import * as THREE from "three";
import { settingsFor, type Tier } from "../../lib/quality.ts";
import type { Mood } from "../../lib/moods.ts";

export interface Backdrop {
  setMood(mood: Mood): void;
  /** Quanto a página já rolou (em alturas de tela), para a névoa andar junto. */
  setScroll(value: number): void;
  setActive(active: boolean): void;
  /** Muda o nível de qualidade (resolução e ritmo do fundo). */
  setTier(tier: Tier): void;
  dispose(): void;
}

export function createBackdrop(canvas: HTMLCanvasElement, options: { animate: boolean; startTier?: Tier }): Backdrop {
  const mobile = window.innerWidth < 768;
  let quality = settingsFor(options.startTier ?? 0, mobile);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "low-power" });
  renderer.setClearColor(0x050505, 1);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const uniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uLight: { value: new THREE.Vector2(0.5, 0.3) },
    uColor: { value: new THREE.Vector3(0.95, 0.71, 0.11) },
    uFog: { value: new THREE.Vector3(0.11, 0.11, 0.15) },
    uIntensity: { value: 0.5 },
    uFogAmount: { value: 0.35 },
    uScale: { value: 1.2 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    depthTest: false,
    depthWrite: false,
    vertexShader: /* glsl */ `
      void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform float uTime, uScroll, uIntensity, uFogAmount, uScale;
      uniform vec2 uRes, uLight;
      uniform vec3 uColor, uFog;

      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
      }
      float fbm(vec2 p) {
        float v = 0.0, a = 0.5;
        for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; }
        return v;
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / uRes;
        vec2 p = (uv * 2.0 - 1.0) * vec2(uRes.x / uRes.y, 1.0);

        // névoa em duas camadas que andam em sentidos diferentes (e com a rolagem)
        vec2 q = p * uScale;
        float n1 = fbm(q + vec2(uTime * 0.025, uScroll * 0.35));
        float n2 = fbm(q * 2.1 - vec2(uTime * 0.018, uScroll * 0.6) + 5.0);
        float mist = smoothstep(0.32, 0.92, n1 * 0.68 + n2 * 0.32);

        // luz: brilho radial suave (sem facho, para não riscar a tela)
        vec2 lp = uLight * vec2(uRes.x / uRes.y, 1.0);
        vec2 d = p - lp;
        float r = length(d);
        float glow = exp(-r * 1.5);
        vec3 col = vec3(0.016, 0.016, 0.02);
        col += uColor * (glow * 0.95) * uIntensity * (0.45 + mist * 0.9);
        col += uFog * mist * uFogAmount;

        // vinheta e grão leve
        col *= 1.0 - 0.55 * dot(uv - 0.5, uv - 0.5) * 2.0;
        col += (hash(gl_FragCoord.xy + uTime) - 0.5) * 0.012;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const triangle = new THREE.BufferGeometry();
  triangle.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const mesh = new THREE.Mesh(triangle, material);
  mesh.frustumCulled = false;
  scene.add(mesh);

  const resize = (): void => {
    const scale = quality.backdropScale;
    const width = Math.max(1, Math.floor(window.innerWidth * scale));
    const height = Math.max(1, Math.floor(window.innerHeight * scale));
    renderer.setPixelRatio(1);
    renderer.setSize(width, height, false);
    uniforms.uRes.value.set(width, height);
  };
  resize();
  window.addEventListener("resize", resize);

  let active = true;
  let frameId = 0;
  let last = performance.now();
  // a névoa é lenta: 30 quadros por segundo (ou menos, nos níveis leves) bastam e custam metade
  const frame = (): void => {
    frameId = requestAnimationFrame(frame);
    if (!active) return;
    const now = performance.now();
    if (now - last < quality.backdropMinMs) return;
    uniforms.uTime.value += Math.min((now - last) / 1000, 0.1);
    last = now;
    renderer.render(scene, camera);
  };
  if (options.animate) frameId = requestAnimationFrame(frame);
  else renderer.render(scene, camera);

  return {
    setMood(mood) {
      uniforms.uLight.value.set(mood.light[0], mood.light[1]);
      uniforms.uColor.value.set(...mood.color);
      uniforms.uFog.value.set(...mood.fog);
      uniforms.uIntensity.value = mood.intensity;
      uniforms.uFogAmount.value = mood.fogAmount;
      uniforms.uScale.value = mood.scale;
      if (!options.animate) renderer.render(scene, camera);
    },
    setScroll(value) {
      uniforms.uScroll.value = value;
    },
    setActive(value) {
      active = value;
      if (value) last = performance.now();
    },
    setTier(tier) {
      quality = settingsFor(tier, mobile);
      resize();
    },
    dispose() {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      triangle.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
