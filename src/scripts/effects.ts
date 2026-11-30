/**
 * Efeitos com GSAP que não dependem do 3D: números que contam, inclinação dos mockups e a transição de navegação (penas).
 * Tudo é desligado com "reduzir movimento" (quem chama já checa).
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { VeilStyle } from "./falcon/scenes.ts";

gsap.registerPlugin(ScrollTrigger);

/** Ajustes que a cena escolhida muda em tempo real. */
export const fx: { reveal: { stagger: number; duration: number; mode: "rise" | "slide" }; veil: { style: VeilStyle; speed: number } } = {
  reveal: { stagger: 0.07, duration: 1, mode: "rise" },
  veil: { style: "feathers", speed: 1 },
};

/** Números com `data-count` contam de 0 até o valor quando entram na tela. */
export function initCounters(): void {
  document.querySelectorAll<HTMLElement>("[data-count]").forEach((element) => {
    const target = Number(element.dataset.count);
    if (!Number.isFinite(target)) return;
    const counter = { value: 0 };
    element.textContent = "0";
    ScrollTrigger.create({
      trigger: element,
      start: "top 92%",
      once: true,
      onEnter: () =>
        gsap.to(counter, {
          value: target,
          duration: 1.6,
          ease: "power3.out",
          onUpdate: () => {
            element.textContent = String(Math.round(counter.value));
          },
          onComplete: () => {
            element.textContent = String(target);
          },
        }),
    });
  });
}

/** Os mockups dos produtos inclinam levemente com o ponteiro (só com mouse). */
export function initProductTilt(): void {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  document.querySelectorAll<HTMLElement>(".showcase").forEach((showcase) => {
    const frame = showcase.querySelector<HTMLElement>("[data-media]");
    if (!frame) return;
    gsap.set(frame, { transformPerspective: 1100 });
    const rotateX = gsap.quickTo(frame, "rotationX", { duration: 0.6, ease: "power3.out" });
    const rotateY = gsap.quickTo(frame, "rotationY", { duration: 0.6, ease: "power3.out" });
    showcase.addEventListener("pointermove", (event) => {
      const rect = frame.getBoundingClientRect();
      rotateY(((event.clientX - rect.left) / rect.width - 0.5) * 7);
      rotateX(-((event.clientY - rect.top) / rect.height - 0.5) * 5);
    });
    showcase.addEventListener("pointerleave", () => {
      rotateX(0);
      rotateY(0);
    });
  });
}

/** Transição de navegação: cobre a tela, a página pula para a seção e a cobertura passa. */
export function initVeil(): void {
  const veil = document.querySelector<HTMLElement>("[data-veil]");
  if (!veil) return;
  const groups = new Map<string, HTMLElement>();
  veil.querySelectorAll<HTMLElement>("[data-veil-group]").forEach((group) => groups.set(group.dataset.veilGroup ?? "", group));
  let busy = false;
  veil.hidden = false;

  const run = (target: HTMLElement, hash: string): void => {
    busy = true;
    const { style, speed } = fx.veil;
    const group = groups.get(style);
    if (!group) {
      busy = false;
      return;
    }
    groups.forEach((other) => (other.hidden = other !== group));
    const pieces = Array.from(group.children) as HTMLElement[];
    const jump = (): void => {
      target.scrollIntoView({ behavior: "instant", block: "start" });
      history.pushState(null, "", hash);
      ScrollTrigger.update();
    };
    const timeline = gsap.timeline({
      onComplete: () => {
        busy = false;
        group.hidden = true;
      },
    });

    gsap.set(pieces, { yPercent: -110 });
    timeline
      .to(pieces, { yPercent: 0, duration: 0.5 * speed, ease: "power3.in", stagger: { each: 0.04, from: "center" } })
      .add(jump)
      .to(pieces, { yPercent: 110, duration: 0.6 * speed, ease: "power3.out", stagger: { each: 0.04, from: "edges" } });
  };

  document.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
    if (!link || link.target === "_blank") return;
    const url = new URL(link.href, window.location.href);
    if (url.origin !== window.location.origin || url.pathname !== window.location.pathname || !url.hash || url.search) return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    event.preventDefault();
    if (!busy) run(target, url.hash);
  });
}
