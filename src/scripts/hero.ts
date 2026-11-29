/** Paralaxe leve do falcão seguindo o ponteiro. Desligada com "reduzir movimento" e em telas de toque. */
export function initHeroParallax(): void {
  const visual = document.querySelector<HTMLElement>("[data-hero-visual]");
  if (!visual) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  let frame = 0;
  window.addEventListener(
    "pointermove",
    (event) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const x = event.clientX / window.innerWidth - 0.5;
        const y = event.clientY / window.innerHeight - 0.5;
        visual.style.setProperty("--px", x.toFixed(3));
        visual.style.setProperty("--py", y.toFixed(3));
      });
    },
    { passive: true },
  );
}
