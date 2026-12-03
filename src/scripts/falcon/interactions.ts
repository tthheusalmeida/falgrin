/**
 * Interação do falcão com o conteúdo: os cartões e linhas perto do falcão acendem em dourado (`--near`, de 0 a 1)
 * e levantam um pouco, como se ele os tocasse ao passar. O CSS vive em styles/motion.css (`[data-near]`).
 */
import { onLayout } from "../layout-watch.ts";
import type { FalconScene } from "./scene.ts";

/** Posição de um elemento na página (não na tela): guardada, para não medir o layout a cada quadro. Refeita quando a página se reorganiza. */
interface PageBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

function cacheBoxes(elements: readonly HTMLElement[]): () => readonly PageBox[] {
  let boxes: PageBox[] = [];
  let stale = true;
  const measure = (): void => {
    const scroll = window.scrollY;
    boxes = elements.map((element) => {
      const rect = element.getBoundingClientRect();
      return { left: rect.left, right: rect.right, top: rect.top + scroll, bottom: rect.bottom + scroll };
    });
    stale = false;
  };
  onLayout(() => (stale = true));
  return () => {
    if (stale) measure();
    return boxes;
  };
}

const TARGETS = ".value, .row, .item, .person, .faq__item, .step, .contact__form, [data-media]";

export function bindProximity(scene: FalconScene): { tick(): void; reset(): void } {
  const elements = Array.from(document.querySelectorAll<HTMLElement>(TARGETS));
  elements.forEach((element) => element.setAttribute("data-near", ""));
  const previous = new WeakMap<HTMLElement, string>();
  const pageBoxes = cacheBoxes(elements);
  let frame = 0;
  let idle = false;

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
      // falcão fora da tela: apaga o brilho uma vez e não lê mais o layout até ele voltar
      if (!falcon.visible) {
        if (!idle) elements.forEach((element) => set(element, 0));
        idle = true;
        return;
      }
      idle = false;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const radius = Math.min(vw, vh) * 0.42;
      const fx = ((falcon.x + 1) / 2) * vw;
      const fy = ((1 - falcon.y) / 2) * vh;
      const boxes = pageBoxes();
      const scroll = window.scrollY;
      for (let i = 0; i < elements.length; i++) {
        const element = elements[i];
        const rect = { left: boxes[i].left, right: boxes[i].right, top: boxes[i].top - scroll, bottom: boxes[i].bottom - scroll };
        if (rect.bottom < -radius || rect.top > vh + radius) {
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
