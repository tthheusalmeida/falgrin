/**
 * Revelação ao entrar na tela. Elementos com `data-reveal` ganham `.is-visible` uma única vez.
 * Filhos de `[data-reveal-group]` recebem um índice (`--reveal-index`) para entrarem em sequência.
 */
export function initReveal(root: ParentNode = document): void {
  const items = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
  if (items.length === 0) return;

  root.querySelectorAll<HTMLElement>("[data-reveal-group]").forEach((group) => {
    group.querySelectorAll<HTMLElement>(":scope > [data-reveal]").forEach((child, index) => {
      child.style.setProperty("--reveal-index", String(index));
    });
  });

  if (!("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    },
    // threshold 0: elementos recortados por clip-path (variante "dive") têm pouca área visível no início
    { threshold: 0, rootMargin: "0px 0px -8% 0px" },
  );
  items.forEach((item) => observer.observe(item));
}
