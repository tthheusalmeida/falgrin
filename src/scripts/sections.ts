/**
 * Uma cena de GSAP por seção. No desktop algumas seções ficam fixas (pin) enquanto a animação toca, ligada à rolagem:
 *  - abertura: o texto se afasta e some enquanto o falcão mergulha;
 *  - sobre: a frase acende palavra por palavra e os quatro valores entram em profundidade;
 *  - produtos: cada produto fica fixo; o texto entra em sequência e o mockup gira para o lugar;
 * No celular não há pin (barras do navegador mudam a altura da tela): as mesmas peças entram ao rolar.
 * As demais seções entram em lote, com deslocamentos próprios. Elementos controlados aqui perdem `data-reveal`
 * (senão o CSS e o GSAP brigariam pelo mesmo transform).
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrubWordsOf } from "./text.ts";

gsap.registerPlugin(ScrollTrigger);

const all = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = document): T[] => Array.from(root.querySelectorAll<T>(selector));

/** Tira a revelação em CSS dos elementos que o GSAP vai controlar. */
function take(elements: HTMLElement[]): HTMLElement[] {
  elements.forEach((element) => {
    element.removeAttribute("data-reveal");
    element.classList.remove("is-visible");
  });
  return elements;
}

/** Entrada em lote: cada elemento aparece quando chega perto da base da tela, em sequência. */
function batch(elements: HTMLElement[], from: gsap.TweenVars, options: { stagger?: number; start?: string; duration?: number } = {}): void {
  if (elements.length === 0) return;
  take(elements);
  gsap.set(elements, from);
  ScrollTrigger.batch(elements, {
    start: options.start ?? "top 90%",
    once: true,
    onEnter: (batchElements) =>
      gsap.to(batchElements, { x: 0, xPercent: 0, y: 0, yPercent: 0, rotationX: 0, rotationY: 0, scale: 1, opacity: 1, duration: options.duration ?? 1, ease: "power3.out", stagger: options.stagger ?? 0.12, overwrite: true }),
  });
}

export function initScenes(): void {
  const media = gsap.matchMedia();

  // ----- abertura: o texto se afasta enquanto o falcão sai (todas as telas)
  const hero = document.getElementById("inicio");
  if (hero) {
    const copy = all(".hero__copy", hero);
    gsap.to(copy, { yPercent: -14, opacity: 0, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "bottom 30%", scrub: 0.5 } });
    gsap.to(all(".hero__cue", hero), { opacity: 0, ease: "none", scrollTrigger: { trigger: hero, start: "top top", end: "20% top", scrub: true } });
  }

  // ----- sobre
  const about = document.getElementById("sobre");
  if (about) {
    const words = scrubWordsOf(about);
    const values = take(all(".value", about));
    const facts = take(all(".facts", about));
    media.add("(min-width: 64rem)", () => {
      gsap.set(values, { y: 90, opacity: 0, rotationX: -32, transformPerspective: 900, transformOrigin: "50% 100%" });
      gsap.set(facts, { opacity: 0, y: 24 });
      const timeline = gsap.timeline({ scrollTrigger: { trigger: about, start: "top top", end: "+=150%", scrub: 0.6, pin: true, anticipatePin: 1 } });
      timeline
        .to(words, { opacity: 1, stagger: 0.05, duration: 0.3, ease: "none" }, 0)
        .to(facts, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, 0.5)
        .to(values, { y: 0, opacity: 1, rotationX: 0, stagger: 0.28, duration: 0.9, ease: "power3.out" }, 0.9)
        .to({}, { duration: 0.8 });
    });
    media.add("(max-width: 63.99rem)", () => {
      gsap.to(words, { opacity: 1, stagger: 0.05, ease: "none", scrollTrigger: { trigger: about, start: "top 70%", end: "top 15%", scrub: 0.5 } });
      gsap.set(facts, { opacity: 1, y: 0 });
      batch(values, { y: 60, opacity: 0, rotationX: -20, transformPerspective: 800 });
    });
  }

  // ----- produtos: cada produto fica fixo enquanto o texto entra e o mockup gira para o lugar
  all(".showcase").forEach((showcase, index) => {
    const copy = take(all(".showcase__copy > *", showcase));
    const mockup = take(all(".showcase__media", showcase));
    const reverse = showcase.classList.contains("showcase--reverse") || index % 2 === 1;
    media.add("(min-width: 64rem)", () => {
      gsap.set(copy, { y: 56, opacity: 0 });
      gsap.set(mockup, { scale: 0.78, rotationY: reverse ? 18 : -18, rotationX: 6, opacity: 0.05, transformPerspective: 1400 });
      const timeline = gsap.timeline({ scrollTrigger: { trigger: showcase, start: "top top", end: "+=110%", scrub: 0.6, pin: true, anticipatePin: 1 } });
      timeline
        .to(mockup, { scale: 1, rotationY: 0, rotationX: 0, opacity: 1, duration: 1, ease: "power2.out" }, 0)
        .to(copy, { y: 0, opacity: 1, stagger: 0.14, duration: 0.5, ease: "power2.out" }, 0.05)
        .to({}, { duration: 0.7 });
    });
    media.add("(max-width: 63.99rem)", () => {
      batch(copy, { y: 40, opacity: 0 }, { stagger: 0.08, start: "top 92%" });
      batch(mockup, { y: 50, scale: 0.92, opacity: 0 }, { start: "top 90%" });
    });
  });

  // ----- serviços: as linhas entram da esquerda, uma a uma
  batch(all(".row"), { xPercent: -6, y: 36, opacity: 0 }, { stagger: 0.1 });

  // ----- diferenciais: alternados, uns da esquerda e outros da direita
  const items = all(".differentials .item");
  take(items);
  items.forEach((item, index) => {
    gsap.set(item, { xPercent: index % 2 === 0 ? -8 : 8, opacity: 0 });
    ScrollTrigger.create({ trigger: item, start: "top 90%", once: true, onEnter: () => gsap.to(item, { xPercent: 0, opacity: 1, duration: 1, ease: "power3.out" }) });
  });

  // ----- time: os cartões entram em profundidade e a foto abre como uma íris
  const people = all(".person");
  batch(people, { y: 70, rotationY: -14, opacity: 0, transformPerspective: 1000 }, { stagger: 0.2, duration: 1.1 });
  all(".person__figure").forEach((figure) => {
    gsap.set(figure, { clipPath: "circle(0% at 50% 50%)" });
    ScrollTrigger.create({ trigger: figure, start: "top 88%", once: true, onEnter: () => gsap.to(figure, { clipPath: "circle(75% at 50% 50%)", duration: 1.3, ease: "power3.out", delay: 0.25 }) });
  });

  // ----- perguntas e contato
  batch(all(".faq__item"), { y: 30, opacity: 0 }, { stagger: 0.07, duration: 0.8 });
  batch(all(".contact__actions, .contact__channels"), { y: 36, opacity: 0 }, { stagger: 0.14 });
  batch(all(".contact__form"), { y: 60, opacity: 0, scale: 0.97 }, { duration: 1.1 });
}
