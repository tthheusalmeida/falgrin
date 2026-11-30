/**
 * Interação do falcão com o conteúdo: os cartões e linhas perto do falcão acendem em dourado (`--near`, de 0 a 1)
 * e levantam um pouco, como se ele os tocasse ao passar. O CSS vive em styles/motion.css (`[data-near]`).
 */
import type { FalconScene } from "./scene.ts";

const TARGETS = ".value, .row, .item, .person, .faq__item, .step, .contact__form, [data-media]";

export function bindProximity(scene: FalconScene): { tick(): void; reset(): void } {
  const elements = Array.from(document.querySelectorAll<HTMLElement>(TARGETS));
  elements.forEach((element) => element.setAttribute("data-near", ""));
  const previous = new WeakMap<HTMLElement, string>();
  let frame = 0;

  const set = (element: HTMLElement, value: number): void => {
    const text = value.toFixed(2);
    if (previous.get(element) === text) return;
    previous.set(element, text);
    element.style.setProperty("--near", text);
  };

  return {
    tick() {
      frame++;
      if (frame % 2 === 0) return; // a cada dois quadros basta
      const falcon = scene.screenPosition();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const radius = Math.min(vw, vh) * 0.42;
      const fx = ((falcon.x + 1) / 2) * vw;
      const fy = ((1 - falcon.y) / 2) * vh;
      for (const element of elements) {
        const rect = element.getBoundingClientRect();
        if (rect.bottom < -radius || rect.top > vh + radius) {
          set(element, 0);
          continue;
        }
        if (!falcon.visible) {
          set(element, 0);
          continue;
        }
        // distância do falcão ao ponto mais próximo do retângulo (quem está sob o falcão acende mais)
        const dx = Math.max(rect.left - fx, 0, fx - rect.right);
        const dy = Math.max(rect.top - fy, 0, fy - rect.bottom);
        const near = Math.max(0, 1 - Math.hypot(dx, dy) / radius);
        set(element, near * near);
      }
    },
    reset() {
      elements.forEach((element) => set(element, 0));
    },
  };
}

interface WakeItem {
  el: HTMLElement;
  fontPx: number;
  x: number;
  y: number;
  r: number;
}

/**
 * Esteira do voo: quando o falcão passa perto, as letras dos títulos e as palavras dos textos se afastam e
 * inclinam, como se o ar deslocado as empurrasse, e depois voltam ao lugar. Usa as propriedades `translate` e `rotate`
 * (por variáveis CSS), que se somam ao `transform` da animação de entrada sem brigar com ela.
 * Lê as posições só dos textos que estão perto do falcão, todas antes de escrever qualquer estilo.
 */
export function bindWake(scene: FalconScene): { tick(): void; reset(): void } {
  const groups = Array.from(document.querySelectorAll<HTMLElement>("[data-split]")).map((root) => ({
    root,
    items: Array.from(root.querySelectorAll<HTMLElement>(".ch, .wi")).map<WakeItem>((el) => ({
      el,
      fontPx: parseFloat(getComputedStyle(root).fontSize) || 16,
      x: 0,
      y: 0,
      r: 0,
    })),
  }));
  const set = (item: WakeItem, x: number, y: number, r: number): void => {
    if (Math.abs(item.x - x) < 0.02 && Math.abs(item.y - y) < 0.02 && Math.abs(item.r - r) < 0.02) return;
    item.x = x;
    item.y = y;
    item.r = r;
    item.el.style.setProperty("--wx", `${x.toFixed(2)}px`);
    item.el.style.setProperty("--wy", `${y.toFixed(2)}px`);
    item.el.style.setProperty("--wr", `${r.toFixed(2)}deg`);
  };

  return {
    tick() {
      const falcon = scene.screenPosition();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const fx = ((falcon.x + 1) / 2) * vw;
      const fy = ((1 - falcon.y) / 2) * vh;
      const radius = Math.min(560, Math.max(140, falcon.size * vw * 0.75));

      // leitura: quais textos estão ao alcance do falcão e onde está cada letra deles
      const reads: { item: WakeItem; cx: number; cy: number }[] = [];
      const resting: WakeItem[] = [];
      for (const group of groups) {
        const box = group.root.getBoundingClientRect();
        const near = falcon.visible && box.bottom > fy - radius && box.top < fy + radius && box.right > fx - radius && box.left < fx + radius;
        if (!near) {
          for (const item of group.items) if (item.x !== 0 || item.y !== 0 || item.r !== 0) resting.push(item);
          continue;
        }
        for (const item of group.items) {
          // a posição de repouso da letra: tira o deslocamento que a própria esteira já aplicou, para não realimentar
          const rect = item.el.getBoundingClientRect();
          reads.push({ item, cx: rect.left + rect.width / 2 - item.x, cy: rect.top + rect.height / 2 - item.y });
        }
      }

      // escrita: empurra as letras que estão no caminho e devolve as outras ao lugar
      for (const { item, cx, cy } of reads) {
        const dx = cx - fx;
        const dy = cy - fy;
        const distance = Math.hypot(dx, dy) || 1;
        const t = Math.max(0, 1 - distance / radius);
        const push = t * t * item.fontPx * 0.7;
        const targetX = (dx / distance) * push;
        const targetY = (dy / distance) * push * 0.8;
        const targetR = Math.sign(dx || 1) * t * t * 16;
        set(item, item.x + (targetX - item.x) * 0.2, item.y + (targetY - item.y) * 0.2, item.r + (targetR - item.r) * 0.2);
      }
      for (const item of resting) set(item, item.x * 0.85, item.y * 0.85, item.r * 0.85);
    },
    reset() {
      for (const group of groups) for (const item of group.items) set(item, 0, 0, 0);
    },
  };
}
