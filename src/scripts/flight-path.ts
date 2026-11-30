/**
 * Metodologia: o falcão percorre o caminho e acende cada etapa.
 * - desktop: o falcão entra voando, percorre a curva SVG e sai do outro lado (uma vez, ao entrar na tela);
 * - celular/tablet: cada etapa acende ao entrar na tela;
 * - "reduzir movimento": tudo já aparece aceso, sem animação.
 */
const FLIGHT_DURATION_MS = 4200;
const DESKTOP = "(min-width: 64rem)";

/**
 * Ponte com o falcão 3D (falcon/choreography.ts): com `external` ligado, o voo em SVG não toca sozinho e quem
 * acende as etapas é o falcão 3D, conforme a rolagem. `playOriginal` retoma o voo em SVG (ao voltar à versão original).
 */
export const flight = {
  external: false,
  played: false,
  start: null as null | (() => void),
  setReached(steps: HTMLElement[], trail: SVGPathElement | null, percent: number): void {
    steps.forEach((step) => step.classList.toggle("is-reached", parseFloat(step.style.getPropertyValue("--x")) <= percent));
    if (trail) trail.style.clipPath = `inset(0 ${100 - Math.min(100, Math.max(0, percent))}% 0 0)`;
  },
  playOriginal(): void {
    if (this.played || !this.start) return;
    this.played = true;
    this.start();
  },
};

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
      if (!entries.some((entry) => entry.isIntersecting) || flight.external) return;
      observer.disconnect();
      flight.played = true;
      fly(track, trail, bird, steps);
    },
    { threshold: 0.35 },
  );
  observer.observe(root);
  flight.start = () => {
    observer.disconnect();
    fly(track, trail, bird, steps);
  };
}

/** Celular/tablet: cada etapa acende ao entrar na tela. */
function observeEach(steps: HTMLElement[]): void {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || flight.external) continue;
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

/** O falcão entra voando pela esquerda do gráfico e, ao fim do trajeto, sai pela direita (em %, como o gráfico). */
const ENTRY = { fromX: -16, ms: 1000 };
const EXIT = { toX: 116, rise: 10, ms: 1000 };

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIn = (t: number) => t * t * t;
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2); // acelera e freia, como o voo

function fly(track: SVGPathElement, trail: SVGPathElement, bird: HTMLElement, steps: HTMLElement[]): void {
  const total = track.getTotalLength();
  const reachedAt = stepLengths(track, steps);
  const graph = bird.parentElement as HTMLElement;
  const first = track.getPointAtLength(0);
  const last = track.getPointAtLength(total);
  const flightMs = FLIGHT_DURATION_MS;
  const totalMs = ENTRY.ms + flightMs + EXIT.ms;
  const start = performance.now();

  const place = (x: number, y: number, angle: number, opacity: number) => {
    bird.style.left = `${x}%`;
    bird.style.top = `${y}%`;
    bird.style.transform = `rotate(${(angle * 180) / Math.PI}deg)`;
    bird.style.opacity = String(opacity);
  };

  const frame = (now: number) => {
    const elapsed = now - start;
    // o gráfico usa viewBox 100x100 esticado: o ângulo precisa considerar a proporção real
    const { width, height } = graph.getBoundingClientRect();
    const angleOf = (dx: number, dy: number) => Math.atan2(dy * height, dx * width);

    if (elapsed < ENTRY.ms) {
      // entrada: chega de fora do gráfico, na altura do início do caminho, e desacelera ao encontrá-lo
      const t = easeOut(elapsed / ENTRY.ms);
      const x = ENTRY.fromX + (first.x - ENTRY.fromX) * t;
      place(x, first.y, angleOf(1, 0), Math.min(1, (elapsed / ENTRY.ms) * 3));
    } else if (elapsed < ENTRY.ms + flightMs) {
      const t = easeInOut((elapsed - ENTRY.ms) / flightMs);
      const length = t * total;
      const point = track.getPointAtLength(length);
      const ahead = track.getPointAtLength(Math.min(total, length + 1));
      place(point.x, point.y, angleOf(ahead.x - point.x, ahead.y - point.y), 1);
      trail.style.clipPath = `inset(0 ${100 - point.x}% 0 0)`;
      steps.forEach((step, index) => length >= reachedAt[index] && step.classList.add("is-reached"));
    } else {
      // saída: segue além do fim do caminho, subindo, e some
      const raw = Math.min(1, (elapsed - ENTRY.ms - flightMs) / EXIT.ms);
      const t = easeIn(raw);
      const x = last.x + (EXIT.toX - last.x) * t;
      const y = last.y - EXIT.rise * t;
      place(x, y, angleOf(EXIT.toX - last.x, -EXIT.rise * 0.4), Math.max(0, 1 - Math.max(0, raw - 0.4) / 0.6));
      trail.style.clipPath = "inset(0 0 0 0)";
      steps.forEach((step) => step.classList.add("is-reached"));
    }

    if (elapsed < totalMs) requestAnimationFrame(frame);
    else bird.style.opacity = "0";
  };
  requestAnimationFrame(frame);
}
