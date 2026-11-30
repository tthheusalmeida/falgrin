/** A pena do falcão: geometria normalizada (comprimento 1, largura 1) e a textura de barbas desenhada em canvas. */
import * as THREE from "three";

/**
 * Pena com eixo em +Y (comprimento 1), largura em X (1) e face de cima em +Z.
 * `pointed` serve às primárias (ponta afiada), o contrário às secundárias, coberteiras e cauda (ponta arredondada).
 * A lâmina tem curvatura transversal (bordas abaixo do eixo) e longitudinal (a ponta cai), como a pena real.
 */
export function featherGeometry(pointed: boolean, segments: number, flat: boolean): THREE.BufferGeometry {
  const across = 5;
  const rows = segments + 1;
  const widthAt = (t: number): number => {
    if (pointed) return Math.min(1, 0.4 + t * 2.4) * Math.pow(1 - t, 0.72) * 1.32;
    return Math.min(1, 0.5 + t * 3.2) * Math.pow(1 - Math.pow(t, 3.4), 0.5);
  };
  let widest = 0;
  for (let i = 0; i <= 40; i++) widest = Math.max(widest, widthAt(i / 40));

  const bend = pointed ? 0.16 : 0.1;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let row = 0; row < rows; row++) {
    const t = row / segments;
    const half = (widthAt(t) / widest) * 0.5;
    for (let col = 0; col < across; col++) {
      const u = col / (across - 1);
      const side = (u - 0.5) * 2; // -1 a 1
      const x = side * half;
      const y = t - 0.05 * Math.abs(side) * (half * 2);
      const z = -bend * t * t - 0.14 * side * side * half + (col === 2 ? 0.012 : 0);
      positions.push(x, y, z);
      uvs.push(u, t);
    }
  }
  for (let row = 0; row < segments; row++) {
    for (let col = 0; col < across - 1; col++) {
      const a = row * across + col;
      const b = a + across;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }

  let geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  if (flat) geometry = geometry.toNonIndexed();
  geometry.computeVertexNormals();
  return geometry;
}

export interface FeatherTextureOptions {
  /** Barras escuras transversais (cauda e face de baixo das asas). */
  barred: boolean;
  /** 0 a 1: quão marcadas são as barbas. */
  contrast: number;
}

/**
 * Textura em tons de cinza: barbas inclinadas a partir do eixo, eixo claro, borda levemente escurecida e,
 * se pedido, barras. Multiplica a cor da pena e também serve de relevo (bump) para o brilho "riscado".
 */
export function featherTexture({ barred, contrast }: FeatherTextureOptions): THREE.CanvasTexture {
  const width = 256;
  const height = 512;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "rgb(214,214,214)";
  ctx.fillRect(0, 0, width, height);

  // barbas: partem do eixo (x = 128) e sobem para a borda; a ponta da pena é o topo do canvas
  let seed = barred ? 91 : 37;
  const random = (): number => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  ctx.lineWidth = 1.1;
  for (let i = 0; i < 360; i++) {
    const y = random() * (height + 90);
    const side = i % 2 === 0 ? -1 : 1;
    const reach = 120 + random() * 8;
    const shade = 150 + Math.floor(random() * 105);
    ctx.strokeStyle = `rgba(${shade},${shade},${shade},${0.2 + contrast * 0.45})`;
    ctx.beginPath();
    ctx.moveTo(128, y);
    ctx.lineTo(128 + side * reach, y - 80 - random() * 20);
    ctx.stroke();
  }

  if (barred) {
    // barras mais escuras que cruzam a pena, mais fortes na metade da ponta
    for (let y = 40; y < height; y += 62) {
      const gradient = ctx.createLinearGradient(0, y, 0, y + 26);
      gradient.addColorStop(0, "rgba(40,40,40,0)");
      gradient.addColorStop(0.5, "rgba(40,40,40,0.55)");
      gradient.addColorStop(1, "rgba(40,40,40,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, y, width, 26);
    }
  }

  // borda escurecida e eixo claro
  const edge = ctx.createLinearGradient(0, 0, width, 0);
  edge.addColorStop(0, "rgba(0,0,0,0.38)");
  edge.addColorStop(0.18, "rgba(0,0,0,0)");
  edge.addColorStop(0.82, "rgba(0,0,0,0)");
  edge.addColorStop(1, "rgba(0,0,0,0.38)");
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.fillRect(126, 0, 4, height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

/** Só o eixo e a ponta da pena, em branco sobre preto: vira o brilho dourado da versão Obsidiana. */
export function featherGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, 128, 256);
  ctx.fillStyle = "#fff";
  ctx.fillRect(63, 0, 2, 256);
  const tip = ctx.createLinearGradient(0, 0, 0, 70);
  tip.addColorStop(0, "rgba(255,255,255,0.95)");
  tip.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = tip;
  ctx.fillRect(0, 0, 128, 70);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
