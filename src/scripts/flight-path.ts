/**
 * Metodologia: o falcão percorre o caminho e acende cada etapa.
 * - desktop: anima o falcão ao longo da curva SVG (uma vez, ao entrar na tela);
 * - celular/tablet: cada etapa acende ao entrar na tela;
 * - "reduzir movimento": tudo já aparece aceso, sem animação.
 */
const FLIGHT_DURATION_MS = 4200;
const DESKTOP = "(min-width: 64rem)";

export function initFlightPath(): void {
  const root = document.querySelector<HTMLElement>("[data-flight]");
  if (!root) return;

  const steps = Array.from(root.querySelectorAll<HTMLElement>("[data-step]"));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const desktop = window.matchMedia(DESKTOP).matches;
  const track = root.querySelector<SVGPathElement>("[data-flight-track]");
  const trail = root.querySelector<SVGPathElement>("[data-flight-trail]");
  const bird = root.querySelector<HTMLElement>("[data-flight-bird]");

  const lightAll = () => steps.forEach((step) => step.classList.add("is-reached"));
  const finishTrail = () => {
    if (trail) trail.style.clipPath = "inset(0 0 0 0)";
    if (bird) bird.style.opacity = "0";
  };

  if (reducedMotion || !("IntersectionObserver" in window)) {
    lightAll();
    finishTrail();
    return;
  }

  if (!desktop || !track || !trail || !bird) {
    observeEach(steps);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      fly(track, trail, bird, steps);
    },
    { threshold: 0.35 },
  );
  observer.observe(root);
}

/** Celular/tablet: cada etapa acende ao entrar na tela. */
function observeEach(steps: HTMLElement[]): void {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-reached");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -25% 0px" },
  );
  steps.forEach((step) => observer.observe(step));
}

/** Comprimento da curva em que cada etapa fica (a curva é monotônica em x, então basta buscar o x). */
function stepLengths(track: SVGPathElement, steps: HTMLElement[]): number[] {
  const total = track.getTotalLength();
  return steps.map((step) => {
    const targetX = parseFloat(step.style.getPropertyValue("--x"));
    let low = 0;
    let high = total;
    for (let i = 0; i < 24; i++) {
      const middle = (low + high) / 2;
      if (track.getPointAtLength(middle).x < targetX) low = middle;
      else high = middle;
    }
    return high;
  });
}

function fly(track: SVGPathElement, trail: SVGPathElement, bird: HTMLElement, steps: HTMLElement[]): void {
  const total = track.getTotalLength();
  const reachedAt = stepLengths(track, steps);
  const graph = bird.parentElement as HTMLElement;
  const start = performance.now();
  bird.style.opacity = "1";

  const frame = (now: number) => {
    const t = Math.min(1, (now - start) / FLIGHT_DURATION_MS);
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; // acelera e freia, como o voo
    const length = eased * total;
    const point = track.getPointAtLength(length);
    const ahead = track.getPointAtLength(Math.min(total, length + 1));

    // o gráfico usa viewBox 100x100 esticado: o ângulo precisa considerar a proporção real
    const { width, height } = graph.getBoundingClientRect();
    const angle = Math.atan2((ahead.y - point.y) * height, (ahead.x - point.x) * width);

    bird.style.left = `${point.x}%`;
    bird.style.top = `${point.y}%`;
    bird.style.transform = `rotate(${(angle * 180) / Math.PI}deg)`;
    trail.style.clipPath = `inset(0 ${100 - point.x}% 0 0)`;
    steps.forEach((step, index) => length >= reachedAt[index] && step.classList.add("is-reached"));

    if (t < 1) requestAnimationFrame(frame);
    else bird.style.opacity = "0";
  };
  requestAnimationFrame(frame);
}
