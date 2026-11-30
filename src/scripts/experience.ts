/**
 * Experiência da home (experimento): abertura (o falcão rasga a tela), texto em movimento, cenas por seção, cenário 3D
 * de fundo e falcão 3D com várias versões. Cada parte se liga sozinha e a página funciona sem ela:
 * sem WebGL (ou na versão "original") ficam o falcão em SVG e os efeitos de texto e de seção; com "reduzir
 * movimento" nada se move e o falcão 3D aparece parado.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { getBehavior, isBehaviorId } from "../lib/behaviors.ts";
import { VARIANTS, isVariantId, pickVariant, type VariantId } from "../lib/falcon-variants.ts";
import { ENTRY_SECONDS, ENTRY_SPLIT, cutPolygons, cutReach } from "../lib/entry.ts";
import { MOODS, mixMood, moodAt, type Mood, type SectionCenter } from "../lib/moods.ts";
import { initCounters, initProductTilt, initVeil, fx } from "./effects.ts";
import { flight } from "./flight-path.ts";
import { SCENE } from "./falcon/scenes.ts";
import { initScenes } from "./sections.ts";
import { initMagnetic, initText, markReady } from "./text.ts";

gsap.registerPlugin(ScrollTrigger);

const STORAGE = { variant: "falgrin-falcao" };
const SECTION_IDS = ["inicio", "sobre", "produtos", "servicos", "metodologia", "diferenciais", "fundador", "faq", "contato"];

const readStored = (name: string): string | null => {
  try {
    return window.localStorage.getItem(name);
  } catch {
    return null;
  }
};
const store = (name: string, value: string): void => {
  try {
    window.localStorage.setItem(name, value);
  } catch {
    /* sem armazenamento: a escolha vale só até recarregar */
  }
};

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
  const state = { value: 0 };
  const fill = gsap.to(state, {
    value: 0.85,
    duration: 2.2,
    ease: "power2.out",
    onUpdate: () => {
      bar.style.transform = `scaleX(${state.value})`;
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
        gsap
          .timeline({
            onComplete: () => {
              overlay.remove();
              root.classList.remove("is-intro");
              resolve();
            },
          })
          .to(bar, { scaleX: 1, duration: 0.35, ease: "power2.out" })
          .to(labels, { opacity: 0, duration: 0.4, ease: "power2.in", stagger: 0.04 }, "+=0.05")
          .to(run, {
            e: 1,
            duration: ENTRY_SECONDS,
            ease: "none",
            onUpdate: () => {
              const reach = opening.fly ? opening.fly(run.e) : Math.min(1, run.e / ENTRY_SPLIT);
              draw(reach, run.open);
              if (!opened && run.e > ENTRY_SPLIT + 0.03) {
                opened = true;
                opening.onOpen();
                gsap.to(run, { open: 1, duration: 1.1, ease: "power3.inOut", onUpdate: () => draw(1, run.open) });
                if (seam) gsap.to(seam, { opacity: 0, duration: 0.7, ease: "power2.in" });
              }
            },
          })
          .to({}, { duration: 0.2 });
      }),
  };
}

/** Os textos da abertura esperam escondidos e aparecem a partir do rasgo, do meio da tela para fora. */
function prepareHero(): { reveal(): void } {
  const items = Array.from(document.querySelectorAll<HTMLElement>(".hero__copy > :not(.hero__title)"));
  document.querySelectorAll<HTMLElement>(".hero__copy > *").forEach((element) => element.removeAttribute("data-reveal"));
  gsap.set(items, { opacity: 0 });
  return {
    reveal() {
      const middle = window.innerHeight / 2;
      items
        .map((element) => {
          const box = element.getBoundingClientRect();
          return { element, offset: box.top + box.height / 2 - middle };
        })
        .sort((a, b) => Math.abs(a.offset) - Math.abs(b.offset))
        .forEach(({ element, offset }, order) => gsap.fromTo(element, { opacity: 0, y: -offset * 0.3 }, { opacity: 1, y: 0, duration: 1, ease: "power3.out", delay: 0.15 + order * 0.12 }));
    },
  };
}

export async function initExperience(): Promise<void> {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  const root = document.documentElement;
  const panel = document.querySelector<HTMLElement>("[data-lab]");
  const variantButtons = Array.from(panel?.querySelectorAll<HTMLButtonElement>("[data-variant]") ?? []);
  const note = panel?.querySelector<HTMLElement>("[data-lab-note]");
  const toggle = panel?.querySelector<HTMLButtonElement>("[data-lab-toggle]");
  const behaviorSelect = panel?.querySelector<HTMLSelectElement>("[data-behavior]") ?? null;
  const huntButton = panel?.querySelector<HTMLButtonElement>("[data-hunt]") ?? null;
  const canvas = document.querySelector<HTMLCanvasElement>("[data-falcon-stage]");
  const backdropCanvas = document.querySelector<HTMLCanvasElement>("[data-backdrop]");
  const webgl = Boolean(canvas) && !saveData && hasWebGL();

  toggle?.addEventListener("click", () => {
    const collapsed = panel?.classList.toggle("is-collapsed") ?? false;
    toggle.setAttribute("aria-expanded", String(!collapsed));
    toggle.textContent = collapsed ? "Abrir laboratório" : "Recolher";
  });
  // no celular o painel começa recolhido, para não cobrir a página
  if (window.innerWidth < 768 && panel && toggle) {
    panel.classList.add("is-collapsed");
    toggle.setAttribute("aria-expanded", "false");
    toggle.textContent = "Abrir laboratório";
  }

  const params = new URLSearchParams(window.location.search);
  let variant: VariantId = webgl ? pickVariant(params.get("falcao"), readStored(STORAGE.variant)) : "original";

  const mark = (): void => {
    variantButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.variant === variant)));
  };
  const explain = (text: string): void => {
    if (note) note.textContent = text;
  };
  const variantNote = (): string => VARIANTS.find((item) => item.id === variant)?.note ?? "";

  fx.reveal = SCENE.reveal;
  fx.veil = { style: SCENE.veil, speed: SCENE.veilSpeed };

  // ----- abertura, texto e cenas por seção (valem com ou sem 3D)
  const preloader = startPreloader(reduced);
  if (!reduced) {
    initText();
    initScenes();
    initCounters();
    initProductTilt();
    initVeil();
    initMagnetic();
  }
  const hero = reduced ? null : prepareHero();
  mark();
  explain(variantNote());

  if (!webgl || !canvas) {
    variantButtons.filter((button) => button.dataset.variant !== "original").forEach((button) => (button.disabled = true));
    explain("WebGL indisponível neste navegador: mostrando o falcão original.");
    await document.fonts?.ready;
    await preloader.finish({
      onOpen: () => {
        markReady();
        hero?.reveal();
      },
    });
    ScrollTrigger.refresh();
    return;
  }

  const [{ createFalconScene }, { bindChoreography }, { bindProximity, bindWake }, { createBackdrop }] = await Promise.all([
    import("./falcon/scene.ts"),
    import("./falcon/choreography.ts"),
    import("./falcon/interactions.ts"),
    import("./falcon/backdrop.ts"),
  ]);
  const scene = createFalconScene(canvas, { animate: !reduced });
  const choreography = reduced ? null : bindChoreography({ scene, measureAnchor, mobile: window.innerWidth < 768 });
  choreography?.setEntry(0); // o falcão espera fora da tela até a abertura
  const proximity = reduced ? null : bindProximity(scene);
  if (proximity) gsap.ticker.add(proximity.tick);
  const wake = reduced ? null : bindWake(scene);
  if (wake) gsap.ticker.add(wake.tick);

  // ----- cenário de fundo: o clima muda com a seção que está no centro da tela
  const backdrop = backdropCanvas ? createBackdrop(backdropCanvas, { animate: !reduced }) : null;
  const sectionTriggers: { id: string; trigger: ScrollTrigger }[] = [];
  for (const id of SECTION_IDS) {
    const element = document.getElementById(id);
    if (element) sectionTriggers.push({ id, trigger: ScrollTrigger.create({ trigger: element, start: "top center", end: "bottom center" }) });
  }
  let mood: Mood = MOODS.inicio;
  const moodTick = (): void => {
    if (!backdrop) return;
    const centers: SectionCenter[] = sectionTriggers.map(({ id, trigger }) => ({ id, center: (trigger.start + trigger.end) / 2 }));
    mood = mixMood(mood, moodAt(centers, window.scrollY), 0.08);
    backdrop.setMood(mood);
    backdrop.setScroll(window.scrollY / window.innerHeight);
  };
  if (!reduced) gsap.ticker.add(moodTick);
  else backdrop?.setMood(MOODS.inicio);

  const applyVariant = (id: VariantId): void => {
    variant = id;
    if (id === "original") {
      root.classList.remove("has-falcon-3d");
      flight.external = false;
      choreography?.setMethodDriven(false);
      flight.playOriginal();
      scene.setActive(false);
      backdrop?.setActive(false);
      proximity?.reset();
      wake?.reset();
      gsap.to(canvas, { opacity: 0, duration: 0.4 });
      return;
    }
    scene.setVariant(id);
    scene.setActive(true);
    backdrop?.setActive(true);
    root.classList.add("has-falcon-3d");
    flight.external = true;
    choreography?.setMethodDriven(true);
    gsap.to(canvas, { opacity: 1, duration: 0.6, ease: "power2.out" });
    if (reduced) {
      const anchor = measureAnchor();
      scene.setPose({ x: anchor.x, y: anchor.y, z: 0, f: Math.min(anchor.f * 1.6, 0.9), rx: 0.1, ry: -1.9, rz: 0, rs: 0, spread: 1, flap: 0, land: 0 });
    }
    scene.setIntro(1); // as asas já vêm abertas: a entrada é o voo pela tela (choreography.ts), não a abertura das asas
  };

  variantButtons.forEach((button) =>
    button.addEventListener("click", () => {
      const id = button.dataset.variant;
      if (!isVariantId(id) || id === variant) return;
      store(STORAGE.variant, id);
      const url = new URL(window.location.href);
      url.searchParams.set("falcao", id);
      history.replaceState(null, "", url);
      applyVariant(id);
      mark();
      explain(variantNote());
    }),
  );
  // comportamento: um isolado (o falcão fica na posição de abertura) ou a caçada completa
  const setBehaviorUi = (busy: boolean): void => {
    if (behaviorSelect) behaviorSelect.disabled = busy;
    if (huntButton) {
      huntButton.disabled = busy;
      huntButton.textContent = busy ? "Em andamento…" : "Caçada completa";
    }
  };
  behaviorSelect?.addEventListener("change", () => {
    const id = behaviorSelect.value;
    if (!isBehaviorId(id)) {
      scene.showcase(null);
      explain(variantNote());
      return;
    }
    window.scrollTo({ top: 0 });
    scene.showcase(id, measureAnchor());
    explain(`${getBehavior(id).code} · ${getBehavior(id).label}`);
  });
  huntButton?.addEventListener("click", () => {
    if (variant === "original") return;
    window.scrollTo({ top: 0 });
    setBehaviorUi(true);
    explain("Caçada: busca, alvo, preparação, mergulho, golpe e recuperação.");
    scene.playHunt(() => {
      setBehaviorUi(false);
      if (behaviorSelect) behaviorSelect.value = "";
      scene.showcase(null);
      explain(variantNote());
    }, measureAnchor());
  });
  // mostra na nota qual comportamento está em cena durante a caçada
  gsap.ticker.add(() => {
    if (huntButton?.disabled && note) note.textContent = `Caçada · ${getBehavior(scene.activeBehavior()).code} ${getBehavior(scene.activeBehavior()).label}`;
  });

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    window.addEventListener(
      "pointermove",
      (event) => scene.setPointer((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1),
      { passive: true },
    );
  }

  document.addEventListener("visibilitychange", () => {
    const visible = !document.hidden && variant !== "original";
    scene.setActive(visible);
    backdrop?.setActive(visible);
  });
  window.addEventListener("pagehide", () => {
    choreography?.destroy();
    if (proximity) gsap.ticker.remove(proximity.tick);
    if (wake) gsap.ticker.remove(wake.tick);
    gsap.ticker.remove(moodTick);
    backdrop?.dispose();
    scene.dispose();
  });

  applyVariant(variant);
  ScrollTrigger.refresh();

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
