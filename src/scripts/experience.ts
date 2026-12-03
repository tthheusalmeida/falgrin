/**
 * Experiência da home: abertura (o falcão rasga a tela), cenário 3D de fundo e falcão 3D. O texto e as seções
 * se animam só com CSS (reveal.ts, text.ts). Cada parte se liga sozinha e a página funciona sem ela:
 * sem WebGL (ou na versão "original") ficam o falcão em SVG e os efeitos de texto e de seção; com "reduzir
 * movimento" nada se move e o falcão 3D aparece parado.
 */
import { EASE } from "../lib/ease.ts";
import { ENTRY_SECONDS, ENTRY_SPLIT, cutPolygons, cutReach } from "../lib/entry.ts";
import { MOODS, mixMood, moodAt, type Mood, type SectionCenter } from "../lib/moods.ts";
import { flight } from "./flight-path.ts";
import { initialTier } from "../lib/quality.ts";
import { onLayout } from "./layout-watch.ts";
import { ticker } from "./ticker.ts";
import { markReady } from "./text.ts";
import { tween, tweenValue } from "./tween.ts";

const SECTION_IDS = ["inicio", "sobre", "produtos", "servicos", "metodologia", "diferenciais", "fundador", "faq", "contato"];

function hasWebGL(): boolean {
  try {
    const probe = document.createElement("canvas");
    return Boolean(probe.getContext("webgl2") ?? probe.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Centro e tamanho do falcão da abertura na tela, para o falcão 3D pousar exatamente ali. */
function measureAnchor() {
  const visual = document.querySelector<HTMLElement>("[data-hero-visual]");
  const mobile = window.innerWidth < 1024;
  if (!visual) return { x: 0.45, y: 0, f: 0.45 };
  const rect = visual.getBoundingClientRect();
  const top = rect.top + window.scrollY; // posição no topo da página, onde o falcão pousa
  const cx = rect.left + rect.width / 2;
  const cy = top + rect.height / 2;
  return {
    x: (cx / window.innerWidth) * 2 - 1,
    y: 1 - (cy / window.innerHeight) * 2,
    f: Math.min(0.9, (rect.width / window.innerWidth) * (mobile ? 1.9 : 1.25)),
  };
}

/** O que a abertura precisa de quem a chama. */
interface Opening {
  /** Põe o falcão no progresso `e` (0 a 1) da entrada e devolve quanto do corte (0 a 1) já foi feito. Sem falcão, o corte varre a tela sozinho. */
  fly?: (e: number) => number;
  /** A cobertura começou a se abrir: é a hora de o texto aparecer a partir do rasgo. */
  onOpen: () => void;
}

/**
 * Abertura: tela preta com a marca e uma barra dourada que enche enquanto fontes e 3D carregam. Depois a marca some e o
 * falcão cruza a tela em mergulho, da esquerda para a direita, rasgando a cobertura na horizontal; ele sai e as duas metades
 * da cobertura se afastam, o texto aparece a partir do rasgo e o falcão volta do fundo até o lugar dele.
 */
function startPreloader(reduced: boolean): { finish(opening: Opening): Promise<void> } {
  const overlay = document.querySelector<HTMLElement>("[data-preloader]");
  const bar = document.querySelector<HTMLElement>("[data-preloader-bar]");
  const top = document.querySelector<HTMLElement>("[data-pre-top]");
  const bottom = document.querySelector<HTMLElement>("[data-pre-bottom]");
  const seam = document.querySelector<HTMLElement>("[data-pre-seam]");
  if (!overlay || !bar || !top || !bottom || reduced) {
    overlay?.remove();
    return {
      finish: async (opening) => {
        opening.onOpen();
      },
    };
  }
  const fill = tweenValue(0, 0.85, {
    duration: 2.2,
    ease: EASE.out2,
    onUpdate: (value) => {
      bar.style.transform = `scaleX(${value})`;
    },
  });
  return {
    finish: (opening) =>
      new Promise<void>((resolve) => {
        fill.kill();
        const root = document.documentElement;
        root.classList.add("is-intro"); // o falcão passa por cima da cobertura
        const labels = Array.from(overlay.querySelectorAll<HTMLElement>(".preloader__name, .preloader__sub, .preloader__bar"));
        const draw = (reach: number, open: number): void => {
          const shapes = cutPolygons(reach, open);
          top.style.clipPath = shapes.upper;
          bottom.style.clipPath = shapes.lower;
        };
        const run = { e: 0, open: 0 };
        let opened = false;
        const from = Number(/scaleX\(([\d.]+)\)/.exec(bar.style.transform)?.[1] ?? 0.85);
        void (async () => {
          await tweenValue(from, 1, { duration: 0.35, ease: EASE.out2, onUpdate: (value) => (bar.style.transform = `scaleX(${value})`) }).done;
          await tween({
            duration: 0.4 + 0.04 * labels.length,
            delay: 0.05,
            ease: EASE.none,
            onUpdate: (p) => {
              // cada rótulo some um pouco depois do anterior
              labels.forEach((label, index) => {
                const local = Math.min(1, Math.max(0, (p * (0.4 + 0.04 * labels.length) - 0.04 * index) / 0.4));
                label.style.opacity = String(1 - EASE.in2(local));
              });
            },
          }).done;
          await tweenValue(0, 1, {
            duration: ENTRY_SECONDS,
            ease: EASE.none,
            onUpdate: (e) => {
              run.e = e;
              const reach = opening.fly ? opening.fly(run.e) : Math.min(1, run.e / ENTRY_SPLIT);
              draw(reach, run.open);
              if (!opened && run.e > ENTRY_SPLIT + 0.03) {
                opened = true;
                opening.onOpen();
                void tweenValue(0, 1, {
                  duration: 1.1,
                  ease: EASE.inOut3,
                  onUpdate: (open) => {
                    run.open = open;
                    draw(1, run.open);
                  },
                });
                if (seam) void tweenValue(1, 0, { duration: 0.7, ease: EASE.in2, onUpdate: (opacity) => (seam.style.opacity = String(opacity)) });
              }
            },
          }).done;
          await tween({ duration: 0.2, onUpdate: () => undefined }).done;
          overlay.remove();
          root.classList.remove("is-intro");
          resolve();
        })();
      }),
  };
}

/** Os textos da abertura esperam escondidos e aparecem a partir do rasgo, do meio da tela para fora. */
function prepareHero(): { reveal(): void } {
  const items = Array.from(document.querySelectorAll<HTMLElement>(".hero__copy > :not(.hero__title)"));
  document.querySelectorAll<HTMLElement>(".hero__copy > *").forEach((element) => element.removeAttribute("data-reveal"));
  items.forEach((element) => (element.style.opacity = "0"));
  return {
    reveal() {
      const middle = window.innerHeight / 2;
      items
        .map((element) => {
          const box = element.getBoundingClientRect();
          return { element, offset: box.top + box.height / 2 - middle };
        })
        .sort((a, b) => Math.abs(a.offset) - Math.abs(b.offset))
        .forEach(({ element, offset }, order) =>
          void tween({
            duration: 1,
            delay: 0.15 + order * 0.12,
            ease: EASE.out3,
            onUpdate: (p) => {
              element.style.opacity = String(p);
              element.style.transform = `translateY(${(-offset * 0.3 * (1 - p)).toFixed(2)}px)`;
            },
          }).done.then(() => {
            element.style.opacity = "";
            element.style.transform = "";
          }),
        );
    },
  };
}

export async function initExperience(): Promise<void> {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  const root = document.documentElement;
  const canvas = document.querySelector<HTMLCanvasElement>("[data-falcon-stage]");
  const backdropCanvas = document.querySelector<HTMLCanvasElement>("[data-backdrop]");
  const webgl = Boolean(canvas) && !saveData && hasWebGL();

  // ----- abertura (vale com ou sem 3D)
  const preloader = startPreloader(reduced);
  const hero = reduced ? null : prepareHero();

  // sem WebGL ou com economia de dados, fica o falcão em SVG
  if (!webgl || !canvas) {
    await document.fonts?.ready;
    await preloader.finish({
      onOpen: () => {
        markReady();
        hero?.reveal();
      },
    });
    return;
  }

  const [{ createFalconScene }, { bindChoreography }, { bindProximity }, { createBackdrop }] = await Promise.all([
    import("./falcon/scene.ts"),
    import("./falcon/choreography.ts"),
    import("./falcon/interactions.ts"),
    import("./falcon/backdrop.ts"),
  ]);
  const nav = navigator as Navigator & { deviceMemory?: number };
  const startTier = initialTier({ cores: navigator.hardwareConcurrency, memoryGb: nav.deviceMemory, mobile: window.innerWidth < 768 });
  let backdrop: ReturnType<typeof createBackdrop> | null = null;
  const scene = createFalconScene(canvas, { animate: !reduced, startTier, onTier: (tier) => backdrop?.setTier(tier) });
  const choreography = reduced ? null : bindChoreography({ scene, measureAnchor, mobile: window.innerWidth < 768 });
  choreography?.setEntry(0); // o falcão espera fora da tela até a abertura
  const proximity = reduced ? null : bindProximity(scene);
  if (proximity) ticker.add(proximity.tick);

  // ----- cenário de fundo: o clima muda com a seção que está no centro da tela
  backdrop = backdropCanvas ? createBackdrop(backdropCanvas, { animate: !reduced, startTier }) : null;
  // o centro de cada seção na rolagem (quando ela passa pelo meio da tela), medido só quando a página se reorganiza
  let centers: SectionCenter[] = [];
  const measureCenters = (): void => {
    const scroll = window.scrollY;
    centers = [];
    for (const id of SECTION_IDS) {
      const element = document.getElementById(id);
      if (!element) continue;
      const rect = element.getBoundingClientRect();
      centers.push({ id, center: rect.top + scroll + rect.height / 2 - window.innerHeight / 2 });
    }
  };
  measureCenters();
  onLayout(measureCenters);
  let mood: Mood = MOODS.inicio;
  const moodTick = (): void => {
    if (!backdrop) return;
    mood = mixMood(mood, moodAt(centers, window.scrollY), 0.08);
    backdrop.setMood(mood);
    backdrop.setScroll(window.scrollY / window.innerHeight);
  };
  if (!reduced) ticker.add(moodTick);
  else backdrop?.setMood(MOODS.inicio);

  const show3d = (): void => {
    scene.setVariant("peregrino");
    scene.setActive(true);
    backdrop?.setActive(true);
    root.classList.add("has-falcon-3d");
    flight.external = true;
    choreography?.setMethodDriven(true);
    canvas.style.opacity = "1";
    if (reduced) {
      const anchor = measureAnchor();
      scene.setPose({ x: anchor.x, y: anchor.y, z: 0, f: Math.min(anchor.f * 1.6, 0.9), rx: 0.1, ry: -1.9, rz: 0, rs: 0, spread: 1, flap: 0, land: 0 });
    }
    scene.setIntro(1); // as asas já vêm abertas: a entrada é o voo pela tela (choreography.ts), não a abertura das asas
  };

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    window.addEventListener(
      "pointermove",
      (event) => scene.setPointer((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1),
      { passive: true },
    );
  }

  document.addEventListener("visibilitychange", () => {
    const visible = !document.hidden;
    scene.setActive(visible);
    backdrop?.setActive(visible);
  });
  window.addEventListener("pagehide", () => {
    choreography?.destroy();
    if (proximity) ticker.remove(proximity.tick);
    ticker.remove(moodTick);
    backdrop?.dispose();
    scene.dispose();
  });

  canvas.style.transition = "opacity 0.5s ease-out";
  show3d();

  // tudo pronto: o falcão entra rasgando a tela, depois o texto aparece a partir do rasgo
  await document.fonts?.ready;
  const base = measureAnchor();
  await preloader.finish({
    fly: (e) => {
      choreography?.setEntry(e);
      return cutReach(e, base);
    },
    onOpen: () => {
      markReady();
      hero?.reveal();
    },
  });
  choreography?.setEntry(1);
}
