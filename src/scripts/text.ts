/**
 * Texto em movimento (GSAP):
 *  - títulos sobem letra por letra, de dentro de uma máscara;
 *  - parágrafos entram linha por linha (as linhas são descobertas medindo as palavras já na tela);
 *  - a frase principal de "Sobre" acende palavra por palavra conforme a rolagem;
 *  - o fio dos rótulos se desenha e o espaçamento das letras fecha;
 *  - botões magnéticos (só com mouse).
 * Tudo é desligado com "reduzir movimento" (quem chama já checa).
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { groupByLine, splitWordTokens } from "../lib/split-words.ts";
import { fx } from "./effects.ts";

gsap.registerPlugin(ScrollTrigger);

type Unit = "char" | "word";

/** Divide um elemento em palavras (máscara) e, se pedido, em letras; mantém <em> e <br>. Devolve as unidades e as palavras. */
function split(root: HTMLElement, unit: Unit): { units: HTMLElement[]; words: HTMLElement[] } {
  const units: HTMLElement[] = [];
  const words: HTMLElement[] = [];
  const walk = (node: Node): void => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === Node.TEXT_NODE) {
        const fragment = document.createDocumentFragment();
        for (const token of splitWordTokens(child.textContent ?? "")) {
          if (token.isSpace) {
            fragment.append(document.createTextNode(token.value));
            continue;
          }
          const outer = document.createElement("span");
          outer.className = "w";
          words.push(outer);
          if (unit === "char") {
            for (const character of Array.from(token.value)) {
              const piece = document.createElement("span");
              piece.className = "ch";
              piece.textContent = character;
              outer.append(piece);
              units.push(piece);
            }
          } else {
            const inner = document.createElement("span");
            inner.className = "wi";
            inner.textContent = token.value;
            outer.append(inner);
            units.push(inner);
          }
          fragment.append(outer);
        }
        child.replaceWith(fragment);
      } else if (child instanceof HTMLElement && child.tagName !== "BR") {
        walk(child);
      }
    }
  };
  walk(root);
  return { units, words };
}

/** Promessa que resolve quando a página liberou a cena (fim da abertura). */
let readyResolve: () => void = () => undefined;
const ready = new Promise<void>((resolve) => {
  readyResolve = resolve;
});
export const markReady = (): void => readyResolve();

const HEADINGS = ".hero__title, .heading__title, .contact__intro h2, .contact h2";
const PARAGRAPHS = ".lede, .about__text p:not(:first-child), .person__bio, .person__intro, .row__summary-text, .contact__intro p:not(.eyebrow), .differentials .item__text";
const SCRUB_WORDS = ".about__text p:first-child";

export function initText(): void {
  // ----- títulos: letra por letra
  document.querySelectorAll<HTMLElement>(HEADINGS).forEach((title) => {
    if (title.dataset.split) return;
    title.dataset.split = "chars";
    const { units } = split(title, "char");
    if (units.length === 0) return;
    const from = (): gsap.TweenVars => (fx.reveal.mode === "slide" ? { xPercent: -130, yPercent: 0, rotate: 0 } : { yPercent: 125, xPercent: 0, rotate: 8 });
    gsap.set(units, from());
    const play = (): void => {
      gsap.set(units, from());
      gsap.to(units, { yPercent: 0, xPercent: 0, rotate: 0, duration: fx.reveal.duration, ease: "power4.out", stagger: { each: fx.reveal.stagger * 0.28, from: "start" } });
    };
    if (title.classList.contains("hero__title")) {
      void ready.then(() => gsap.delayedCall(0.1, play));
    } else {
      ScrollTrigger.create({ trigger: title, start: "top 88%", once: true, onEnter: play });
    }
  });

  // ----- parágrafos: linha por linha
  document.querySelectorAll<HTMLElement>(PARAGRAPHS).forEach((paragraph) => {
    if (paragraph.dataset.split) return;
    paragraph.dataset.split = "lines";
    const { units, words } = split(paragraph, "word");
    if (units.length === 0) return;
    gsap.set(units, { yPercent: 115 });
    ScrollTrigger.create({
      trigger: paragraph,
      start: "top 90%",
      once: true,
      onEnter: () => {
        // descobre as linhas pela altura de cada palavra e revela uma linha por vez
        const lines = groupByLine(words.map((word) => word.offsetTop));
        lines.forEach((indices, order) => gsap.to(indices.map((i) => units[i]), { yPercent: 0, duration: 0.9, ease: "power3.out", delay: order * 0.09 }));
      },
    });
  });

  // ----- frase principal: palavra por palavra, ligada à rolagem (o trecho é controlado por sections.ts)
  document.querySelectorAll<HTMLElement>(SCRUB_WORDS).forEach((paragraph) => {
    if (paragraph.dataset.split) return;
    paragraph.dataset.split = "scrub";
    const { units } = split(paragraph, "word");
    gsap.set(units, { opacity: 0.16 });
    paragraph.dataset.scrubReady = "true";
  });

  // ----- rótulos: o fio se desenha e as letras se aproximam
  document.querySelectorAll<HTMLElement>(".eyebrow").forEach((label) => {
    gsap.set(label, { "--line": 0, letterSpacing: "0.5em", opacity: 0 });
    ScrollTrigger.create({
      trigger: label,
      start: "top 92%",
      once: true,
      onEnter: () => gsap.to(label, { "--line": 1, letterSpacing: "0.16em", opacity: 1, duration: 1.2, ease: "power3.out" }),
    });
  });
}

/** Palavras da frase principal, para a cena de "Sobre" ligar à rolagem. */
export function scrubWordsOf(root: ParentNode): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(`${SCRUB_WORDS} .wi`));
}

/** Botões magnéticos: o botão se inclina na direção do ponteiro (só com mouse). O cursor do sistema não é alterado. */
export function initMagnetic(): void {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  // botões magnéticos: o botão se inclina na direção do ponteiro
  document.querySelectorAll<HTMLElement>(".btn").forEach((button) => {
    const pullX = gsap.quickTo(button, "x", { duration: 0.5, ease: "power3.out" });
    const pullY = gsap.quickTo(button, "y", { duration: 0.5, ease: "power3.out" });
    button.addEventListener("pointermove", (event) => {
      const rect = button.getBoundingClientRect();
      pullX((event.clientX - (rect.left + rect.width / 2)) * 0.28);
      pullY((event.clientY - (rect.top + rect.height / 2)) * 0.4);
    });
    button.addEventListener("pointerleave", () => {
      pullX(0);
      pullY(0);
    });
  });
}
