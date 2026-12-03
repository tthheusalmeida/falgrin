import { computeScrollState } from "../lib/scroll-progress.ts";

/** Botão "voltar ao topo": surge depois de rolar, mostra o progresso no contorno e muda de cor ao chegar ao fim. */
export function initBackToTop(): void {
  const button = document.querySelector<HTMLButtonElement>("[data-back-to-top]");
  const ring = button?.querySelector<SVGGeometryElement>("[data-progress-ring]");
  if (!button || !ring) return;

  // o contorno tem pathLength 100: o traço vai de 0 a 100, qualquer que seja o formato
  const length = 100;
  ring.style.strokeDasharray = String(length);

  let frame = 0;
  const update = () => {
    frame = 0;
    const state = computeScrollState(window.scrollY, document.documentElement.scrollHeight, window.innerHeight);
    ring.style.strokeDashoffset = String(length * (1 - state.progress));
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
