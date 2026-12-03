/**
 * Revelação ao entrar na tela. Elementos com `data-reveal` ganham `.is-visible` uma única vez; o CSS (styles/motion.css)
 * faz a animação, sem JavaScript por quadro. Filhos de `[data-reveal-group]` recebem um índice (`--reveal-index`)
 * para entrarem em sequência.
 */
let observer: IntersectionObserver | null = null;

/** Marca cada elemento como visível quando ele entra na tela (uma vez só). */
export function watchReveal(elements: readonly Element[]): void {
  if (elements.length === 0) return;
  if (!("IntersectionObserver" in window)) {
    elements.forEach((item) => item.classList.add("is-visible"));
    return;
  }
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer?.unobserve(entry.target);
      }
    },
    // threshold 0: elementos recortados por clip-path (variante "dive") têm pouca área visível no início
    { threshold: 0, rootMargin: "0px 0px -8% 0px" },
  );
  elements.forEach((item) => observer?.observe(item));
}

export function initReveal(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>("[data-reveal-group]").forEach((group) => {
    group.querySelectorAll<HTMLElement>(":scope > [data-reveal]").forEach((child, index) => {
      child.style.setProperty("--reveal-index", String(index));
    });
  });
  watchReveal(Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]")));
}
