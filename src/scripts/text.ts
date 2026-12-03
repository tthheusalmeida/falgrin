/**
 * Texto em movimento, sem biblioteca: o JavaScript só prepara o HTML (uma vez) e o CSS anima (styles/motion.css).
 *  - títulos: cada letra sobe de dentro da máscara da palavra, em sequência;
 *  - parágrafos: sobem linha por linha (as linhas são descobertas uma vez, quando entram na tela);
 *  - rótulos: o fio se desenha e as letras se aproximam (`data-reveal="eyebrow"`);
 *  - a frase principal de "Sobre" acende palavra por palavra conforme a rolagem (animation-timeline do CSS);
 *  - nada é medido nem calculado durante a rolagem.
 * Só roda sem "reduzir movimento" (quem chama já checa).
 */
import { groupByLine, splitWordTokens } from "../lib/split-words.ts";
import { watchReveal } from "./reveal.ts";

/**
 * Divide um elemento em palavras (máscara + palavra ou letras); mantém <em> e <br>.
 * Devolve as unidades (palavra ou letra), em ordem, cada uma com o índice em `--i`.
 */
function splitWords(root: HTMLElement, unit: "word" | "char" = "word"): HTMLElement[] {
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
          if (unit === "char") {
            for (const character of Array.from(token.value)) {
              const piece = document.createElement("span");
              piece.className = "ch";
              piece.style.setProperty("--i", String(words.length));
              piece.textContent = character;
              outer.append(piece);
              words.push(piece);
            }
          } else {
            const inner = document.createElement("span");
            inner.className = "wi";
            inner.style.setProperty("--i", String(words.length));
            inner.textContent = token.value;
            outer.append(inner);
            words.push(inner);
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
  return words;
}

const HEADINGS = ".hero__title, .heading__title, .contact__intro h2, .contact h2";
const PLAIN = ".lede, .about__text p:not(:first-child), .person__intro, .row__summary-text, .contact__intro p:not(.eyebrow), .differentials .item__text";
const SCRUB_WORDS = ".about__text p:first-child";

/** O título da abertura espera a cobertura abrir; se o script da experiência não chegar, um tempo-limite o libera. */
const heroTitles: HTMLElement[] = [];
let released = false;
export function markReady(): void {
  if (released) return;
  released = true;
  heroTitles.forEach((title) => title.classList.add("is-visible"));
}

/** Quando o parágrafo entra na tela, descobre as linhas (uma medição só) e libera a revelação, uma linha de cada vez. */
function watchLines(paragraphs: readonly HTMLElement[]): void {
  const show = (paragraph: HTMLElement): void => {
    const words = Array.from(paragraph.querySelectorAll<HTMLElement>(".wi"));
    groupByLine(words.map((word) => word.offsetTop)).forEach((indices, line) => indices.forEach((index) => words[index].style.setProperty("--l", String(line))));
    paragraph.classList.add("is-visible");
  };
  if (!("IntersectionObserver" in window)) {
    paragraphs.forEach(show);
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        show(entry.target as HTMLElement);
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0, rootMargin: "0px 0px -8% 0px" },
  );
  paragraphs.forEach((paragraph) => observer.observe(paragraph));
}

export function initText(): void {
  const toWatch: HTMLElement[] = [];

  document.querySelectorAll<HTMLElement>(HEADINGS).forEach((title) => {
    if (title.dataset.split) return;
    title.dataset.split = "words";
    title.removeAttribute("data-reveal");
    if (splitWords(title, "char").length === 0) return;
    title.classList.add("split");
    if (title.classList.contains("hero__title")) heroTitles.push(title);
    else toWatch.push(title);
  });
  if (heroTitles.length) window.setTimeout(markReady, 6000);

  // parágrafos: linha por linha
  const paragraphs: HTMLElement[] = [];
  document.querySelectorAll<HTMLElement>(PLAIN).forEach((paragraph) => {
    if (paragraph.dataset.split) return;
    paragraph.dataset.split = "lines";
    paragraph.removeAttribute("data-reveal");
    if (splitWords(paragraph).length === 0) return;
    paragraph.classList.add("lines");
    paragraphs.push(paragraph);
  });
  watchLines(paragraphs);
  document.querySelectorAll<HTMLElement>(".eyebrow").forEach((label) => {
    if (label.hasAttribute("data-reveal")) return;
    label.dataset.reveal = "eyebrow";
    toWatch.push(label);
  });

  // frase principal: cada palavra acende conforme passa pela tela (só onde o CSS sabe ligar animação à rolagem)
  if (CSS.supports("animation-timeline: view()")) {
    document.querySelectorAll<HTMLElement>(SCRUB_WORDS).forEach((paragraph) => {
      if (paragraph.dataset.split) return;
      paragraph.dataset.split = "scrub";
      splitWords(paragraph);
      paragraph.classList.add("split-scrub");
    });
  }

  watchReveal(toWatch);
}
