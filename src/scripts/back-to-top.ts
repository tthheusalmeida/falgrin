import { computeScrollState } from "../lib/scroll-progress.ts";

/** Botão "voltar ao topo": surge depois de rolar, mostra o progresso em anel e muda de cor ao chegar ao fim. */
export function initBackToTop(): void {
  const button = document.querySelector<HTMLButtonElement>("[data-back-to-top]");
  const ring = button?.querySelector<SVGCircleElement>("[data-progress-ring]");
  if (!button || !ring) return;

  const circumference = 2 * Math.PI * Number(ring.getAttribute("r"));
  ring.style.strokeDasharray = String(circumference);

  let frame = 0;
  const update = () => {
    frame = 0;
    const state = computeScrollState(window.scrollY, document.documentElement.scrollHeight, window.innerHeight);
    ring.style.strokeDashoffset = String(circumference * (1 - state.progress));
    button.toggleAttribute("data-visible", state.visible);
    button.toggleAttribute("data-complete", state.complete);
    button.tabIndex = state.visible ? 0 : -1;
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  update();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  button.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}
