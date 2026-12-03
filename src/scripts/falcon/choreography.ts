/**
 * Coreografia do falcão na rolagem.
 *
 * Fora da Metodologia ele só voa onde não há texto (scenes.ts): ao lado do título na abertura, nas faixas vazias
 * entre uma seção e a seguinte e no pouso, no canto esquerdo do formulário. Cada voo fica preso à página (acompanha o
 * divisor ou o formulário na rolagem) e o progresso dele vem da posição de rolagem. Na Metodologia a seção fica fixa
 * e ele percorre a curva, acendendo cada etapa; o mergulho da etapa 2 para a 3 é um mergulho de verdade (encolhe
 * as asas, se alonga e se recupera). Em celulares ele desce pelo trilho das etapas.
 *
 * O falcão sempre voa para a frente: o bico aponta para onde ele vai (a tangente do trecho, no sentido da rolagem).
 * Descendo a página ele vai rumo ao fim do site; subindo, refaz o trajeto de volta, também de frente, rumo ao início.
 *
 * A posição de rolagem é suavizada aqui e o progresso de cada trecho é calculado a partir dela, então a pose
 * depende só de onde a página está (e não da ordem em que os gatilhos disparam).
 */
import { bandOf, bandScroll, pageToNdc } from "../../lib/bands.ts";
import { entryState } from "../../lib/entry.ts";
import { REST_POSE, angleDelta, behaviorAt, clamp01, headingFromVelocity, sampleFlow, smoothstep, type Pose } from "../../lib/pose.ts";
import { flight } from "../flight-path.ts";
import { onLayout } from "../layout-watch.ts";
import { ticker } from "../ticker.ts";
import { bandFlights, heroFlight, perchFlight, type Anchor, type Flight } from "./scenes.ts";
import type { FalconScene } from "./scene.ts";

/** Pouso no canto do formulário: dos pés ao centro do falcão (em frações de sua envergadura na tela) e quanto ele entra a partir da borda esquerda (px). */
/** Quanto a Metodologia fica fixa no desktop (px de rolagem). Igual a `--method-pin` em Method.astro. */
const METHOD_PIN = 2000;
const PERCH_LIFT = 0.12;
const PERCH_INSET = 104;

/** Mesma câmera de scene.ts: converte a posição na tela (-1 a 1) em posição no mundo, para medir o rumo do voo. */
const CAMERA_DISTANCE = 9;
const HALF_HEIGHT = Math.tan((32 / 2) * (Math.PI / 180)) * CAMERA_DISTANCE;

export interface Choreography {
  /** Liga ou desliga o controle do falcão 3D sobre a Metodologia (desligado, o falcão SVG assume). */
  setMethodDriven(driven: boolean): void;
  /** Progresso (0 a 1) da abertura: o falcão cruza a tela em mergulho, some e volta do fundo até o lugar dele. `1` desliga a entrada. */
  setEntry(progress: number): void;
  destroy(): void;
}

interface ChoreographyOptions {
  scene: FalconScene;
  measureAnchor: () => Anchor;
  mobile: boolean;
}

/** Um voo preso à página: o centro dele (px na página), a unidade vertical dos quadros (px) e o trecho de rolagem em que acontece. */
interface PlacedFlight extends Flight {
  anchor: number;
  unit: number;
  start: number;
  end: number;
}

const SECTIONS = ["inicio", "sobre", "produtos", "servicos", "metodologia", "diferenciais", "fundador", "faq", "contato"];

/** Espaço livre (px) entre o topo de uma seção e o primeiro título/rótulo dela. */
function freeBelowDivider(section: HTMLElement): number {
  const box = section.getBoundingClientRect();
  const tops = Array.from(section.querySelectorAll<HTMLElement>("h1, h2, .eyebrow"))
    .map((element) => element.getBoundingClientRect())
    .filter((rect) => rect.width > 4 && rect.height > 4)
    .map((rect) => rect.top - box.top);
  const value = tops.length ? Math.min(...tops) : 120;
  return Number.isFinite(value) && value > 0 ? value : 120;
}

/** Espaço livre (px) entre o fim do último texto ou imagem de uma seção e o fim dela. */
function freeAboveDivider(section: HTMLElement): number {
  const box = section.getBoundingClientRect();
  const bottoms = Array.from(section.querySelectorAll<HTMLElement>("p, li, a, button, h3, form, figure, img, video, [data-media], dl"))
    .map((element) => element.getBoundingClientRect())
    .filter((rect) => rect.width > 4 && rect.height > 4)
    .map((rect) => box.bottom - rect.bottom);
  const value = bottoms.length ? Math.min(...bottoms) : 70;
  return Number.isFinite(value) && value > 0 ? value : 70;
}

export function bindChoreography({ scene, measureAnchor, mobile }: ChoreographyOptions): Choreography {
  let smooth = window.scrollY;
  let last = smooth;
  let lastRaw = smooth;
  let methodDriven = true;
  let entry = 1;
  let entering = false;

  /** Topo de um elemento na página (px), medido só quando a página se reorganiza. */
  const pageTop = (element: Element): number => element.getBoundingClientRect().top + window.scrollY;

  // ----- Metodologia: seção fixa no desktop; no celular só acompanha a rolagem
  const desktopMethod = !mobile && window.innerWidth >= 1024;
  const method = document.getElementById("metodologia");
  const graph = method?.querySelector<HTMLElement>(".flight__graph") ?? null;
  const track = method?.querySelector<SVGPathElement>("[data-flight-track]") ?? null;
  const trail = method?.querySelector<SVGPathElement>("[data-flight-trail]") ?? null;
  const steps = Array.from(method?.querySelectorAll<HTMLElement>("[data-step]") ?? []);
  const nodes = steps.map((step) => step.querySelector<HTMLElement>(".step__node"));
  /** Trecho de rolagem da Metodologia. No desktop a seção fica fixa (CSS sticky, `--method-pin` em Method.astro) por `METHOD_PIN` px. */
  let methodRange: { start: number; end: number } | null = null;
  const measureMethod = (): void => {
    if (!method) return;
    if (desktopMethod) {
      const start = pageTop(method);
      methodRange = { start, end: start + METHOD_PIN };
      return;
    }
    const steps = method.querySelector<HTMLElement>(".flight__steps") ?? method;
    const box = steps.getBoundingClientRect();
    const top = box.top + window.scrollY;
    methodRange = { start: top - 0.85 * window.innerHeight, end: top + box.height - 0.45 * window.innerHeight };
  };

  // ----- os voos: a abertura, uma faixa vazia por divisor e o pouso
  let flights: PlacedFlight[] = [];
  const rebuild = (): void => {
    measureMethod();
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const anchor = measureAnchor();
    const placed: PlacedFlight[] = [];

    placed.push({ ...heroFlight(anchor), anchor: ((1 - anchor.y) / 2) * vh, unit: vh / 2, start: 0, end: 0.35 * vh });

    for (const band of bandFlights(mobile)) {
      const element = document.getElementById(band.boundary);
      const previous = document.getElementById(SECTIONS[SECTIONS.indexOf(band.boundary) - 1] ?? "");
      if (!element || !previous) continue;
      const geometry = bandOf({ top: pageTop(element), freeAbove: freeAboveDivider(previous), freeBelow: freeBelowDivider(element) });
      const { start, end } = bandScroll(geometry.center, vh);
      placed.push({ ...band, anchor: geometry.center, unit: geometry.half, start, end });
    }

    // pouso: no canto esquerdo do formulário (desktop) ou em cima do título (celular, onde o formulário fica abaixo do texto)
    const form = document.querySelector<HTMLElement>(".contact__form");
    const layout = document.querySelector<HTMLElement>(".contact__layout");
    const title = document.getElementById("contato-titulo");
    if (form && layout && title) {
      const corner = vw >= 1024;
      const f = corner ? 0.22 : 0.5;
      const box = (corner ? form : title).getBoundingClientRect();
      // o canto superior esquerdo do formulário, sem o deslocamento da animação de entrada dele (translate)
      let shiftX = 0;
      let shiftY = 0;
      if (corner) {
        try {
          const matrix = new DOMMatrixReadOnly(getComputedStyle(form).transform);
          shiftX = matrix.m41;
          shiftY = matrix.m42;
        } catch {
          /* sem transformação */
        }
      }
      const topPage = (corner ? box.top - shiftY : title.getBoundingClientRect().top) + window.scrollY;
      const lift = (corner ? PERCH_LIFT : 0.42) * f * vw; // do centro do falcão aos pés, em px
      const x = ((corner ? box.left - shiftX + PERCH_INSET : box.left + Math.min(box.width * 0.55, 260)) / vw) * 2 - 1;
      const end = topPage - (corner ? 0.45 : 0.3) * vh;
      placed.push({ ...perchFlight({ x, f }), anchor: topPage - lift, unit: vh / 2, start: end - 1.05 * vh, end });
    }

    // cada voo começa depois que o anterior termina (assim só um voo vale por vez)
    placed.sort((a, b) => a.start - b.start);
    placed.forEach((item, index) => {
      if (index > 0) item.start = Math.max(item.start, placed[index - 1].end);
      if (item.end <= item.start + 1) item.end = item.start + 0.5 * vh;
    });
    flights = placed;
  };
  rebuild();

  /** Comportamento do falcão no quadro atual (escolhido junto com a pose em `poseAt`). */
  let behavior = "display";
  /** Sentido da rolagem: 1 descendo a página, -1 subindo. */
  let dir = 1;
  /** Rumo do voo neste quadro e o quanto vale (0 a 1) em vez da orientação escrita nos quadros-chave. */
  let aim: { rx: number; ry: number } | null = null;
  let aimWeight = 0;
  const heading = { rx: 0.1, ry: -1.9, ready: false };
  let turnRs = 0;

  /** Posição no mundo de uma pose, para medir a velocidade do voo. */
  const toWorld = (pose: Pose): [number, number, number] => {
    const depth = (CAMERA_DISTANCE - pose.z) / CAMERA_DISTANCE;
    const aspect = window.innerWidth / window.innerHeight;
    return [pose.x * HALF_HEIGHT * aspect * depth, pose.y * HALF_HEIGHT * depth, pose.z];
  };

  /** Posição do ponto `u` da trilha da Metodologia, em px na tela, e a abscissa dele no desenho (0 a 100). */
  const trackPoint = (rect: DOMRect, u: number): { px: number; py: number; vx: number } => {
    const path = track as SVGPathElement;
    const point = path.getPointAtLength(clamp01(u) * path.getTotalLength());
    return { px: rect.left + (point.x / 100) * rect.width, py: rect.top + (point.y / 100) * rect.height, vx: point.x };
  };

  /** Pose do falcão na Metodologia a partir do progresso `p` (0 a 1) da seção. */
  const methodPose = (p: number): Pose | null => {
    if (!method) return null;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const toNdc = (px: number, py: number): { x: number; y: number } => ({ x: (px / vw) * 2 - 1, y: 1 - (py / vh) * 2 });

    if (desktopMethod && graph && track) {
      const rect = graph.getBoundingClientRect();
      const tt = p * 1.3 - 0.15; // antes de 0 ele chega pela esquerda, depois de 1 sai pela direita
      const start = trackPoint(rect, 0);
      const end = trackPoint(rect, 1);
      let here = trackPoint(rect, tt);
      if (tt < 0) here = { ...start, px: start.px + tt * rect.width * 0.9 };
      if (tt > 1) here = { ...end, px: end.px + (tt - 1) * rect.width * 0.9, py: end.py - (tt - 1) * rect.height * 1.6 };
      // o bico aponta para onde ele vai: descendo a página, para a direita; subindo, de volta, para a esquerda
      const ahead = tt < 0 || tt > 1 ? { px: here.px + 10 * dir, py: here.py - (tt > 1 ? 8 : 0) * dir } : trackPoint(rect, tt + 0.01 * dir);
      const dx = ahead.px - here.px;
      const dy = ahead.py - here.py;
      const course = Math.atan2(-dy, dx);
      const steep = smoothstep((Math.abs(dy) / (Math.abs(dx) + Math.abs(dy) + 0.0001)) * 1.6 - 0.2);
      const { x, y } = toNdc(here.px, here.py);
      const exit = clamp01(tt - 1);
      // marca as etapas já alcançadas e revela o rastro dourado até onde o falcão está
      flight.setReached(steps, trail, clamp01((here.px - rect.left) / rect.width) * 100);

      // O mergulho da etapa 2 (x = 30) para a 3 (x = 50): ele se prepara, se encolhe e despenca de asas fechadas,
      // se alonga na descida e abre as asas de novo para recuperar. Voltando (rolando para cima) ele sobe batendo asas.
      const along = here.vx;
      const inRange = tt >= 0 && tt <= 1;
      const dive = inRange ? smoothstep((along - 30) / 6) * (1 - smoothstep((along - 46) / 5)) : 0;
      if (!inRange) behavior = "flapping";
      else if (dir < 0 && along > 29 && along < 53) behavior = "flapping";
      else if (along >= 24 && along < 30) behavior = "attack-prep";
      else if (along >= 30 && along < 36) behavior = "stoop-start";
      else if (along >= 36 && along < 46) behavior = "dive";
      else if (along >= 46 && along < 53) behavior = "pull-out";
      else behavior = dy > 0 && steep > 0.3 ? "bank-right" : dy < 0 && tt > 0.5 ? "bank-left" : "soaring";
      const tucked = dir > 0 ? dive : 0;
      // visto de cima, com as asas bem abertas e, no mergulho, encolhido
      return { ...REST_POSE, x, y, z: -exit * 14, f: 0.13 * (1 - 0.3 * tucked), rx: 1.35, ry: 0, rz: -Math.sign(dy) * steep * 0.4 * (1 - tucked), rs: course - Math.PI / 2, spread: 1 - steep * 0.2 - tucked * 0.7, flap: 0, land: 0 };
    }

    // celular: desce pelo trilho, de nó em nó
    const centers = nodes.map((node) => (node ? node.getBoundingClientRect() : null)).filter((box): box is DOMRect => box !== null);
    if (centers.length < 2) return null;
    const position = clamp01(p) * (centers.length - 1);
    const index = Math.min(centers.length - 2, Math.floor(position));
    const local = position - index;
    const from = centers[index];
    const to = centers[index + 1];
    const fromY = from.top + from.height / 2;
    const py = fromY + (to.top + to.height / 2 - fromY) * local;
    const px = from.left + from.width / 2;
    const { x, y } = toNdc(px, py);
    steps.forEach((step, i) => step.classList.toggle("is-reached", position >= i - 0.15));
    // da etapa 2 para a 3 (executar) é o mergulho; no resto, planeio
    const diving = index === 1 && dir > 0;
    behavior = diving ? (local < 0.25 ? "stoop-start" : local < 0.8 ? "dive" : "pull-out") : "gliding";
    if (trail) trail.style.clipPath = "inset(0 0 0 0)";
    return { ...REST_POSE, x, y, z: 0, f: 0.2 * (diving ? 0.75 : 1), rx: 1.35, ry: 0, rz: 0, rs: dir > 0 ? -Math.PI : 0, spread: diving ? 0.35 : 1, flap: 0, land: 0 };
  };

  const poseAt = (position: number, raw: number): Pose => {
    // a Metodologia (controlada por rolagem) tem prioridade enquanto a rolagem está dentro do seu trecho
    if (methodDriven && methodRange) {
      const { start, end } = methodRange;
      const margin = desktopMethod ? 0 : 200;
      if (position >= start - margin && position <= end + margin) {
        const pose = methodPose(clamp01((position - start) / Math.max(1, end - start)));
        if (pose) {
          aim = null; // a Metodologia tem a orientação própria (de cima, seguindo a curva)
          aimWeight = 0;
          return pose;
        }
      }
    }

    // senão, o último voo já iniciado: ele só voa onde não há texto, preso à página (acompanha o divisor ou o formulário)
    const vh = window.innerHeight;
    let current = flights[0];
    for (const candidate of flights) {
      if (candidate.start <= position) current = candidate;
      else break;
    }
    const progress = clamp01((position - current.start) / Math.max(1, current.end - current.start));
    behavior = behaviorAt(current.frames, progress) ?? "display";
    const placeAt = (p: number, scroll: number): Pose => {
      const pose = sampleFlow(current.frames, p);
      pose.y = pageToNdc(current.anchor, scroll, vh) + (pose.y * current.unit * 2) / vh;
      return pose;
    };
    const pose = placeAt(progress, raw); // a âncora segue a rolagem real, rente ao texto, sem atraso (e sem quicar)

    // rumo do voo: a velocidade entre este ponto e o próximo, no sentido em que a página está rolando
    const step = 0.05;
    const virtual = (p: number): number => current.start + p * (current.end - current.start);
    let from = progress;
    let to = clamp01(progress + dir * step);
    if (Math.abs(to - from) < 1e-6) {
      from = clamp01(progress - dir * step);
      to = progress;
    }
    const a = toWorld(placeAt(from, virtual(from)));
    const b = toWorld(placeAt(to, virtual(to)));
    aim = headingFromVelocity(b[0] - a[0], b[1] - a[1], b[2] - a[2], Math.sin(pose.ry) >= 0 ? -1 : 1);
    aimWeight = current.follow?.(progress, dir) ?? 1;
    return pose;
  };

  const tick = (): void => {
    const raw = window.scrollY;
    if (Math.abs(raw - lastRaw) > 0.5) dir = raw > lastRaw ? 1 : -1;
    lastRaw = raw;
    smooth += (raw - smooth) * 0.12;
    if (Math.abs(raw - smooth) < 0.2) smooth = raw;
    scene.setScrollVelocity(((smooth - last) / Math.max(ticker.deltaRatio(), 0.5)) * 60);
    last = smooth;
    const pose = poseAt(smooth, raw);

    // abertura: mergulha rasgando a tela na horizontal, sai e volta do fundo, pequeno e transparente, até o lugar dele
    if (entry < 1) {
      const base = { x: pose.x, y: pose.y };
      const state = entryState(entry, base);
      pose.x = state.x;
      pose.y = state.y;
      pose.z = state.z;
      behavior = state.behavior;
      if (state.crossing) {
        aim = headingFromVelocity(1, -0.4, 0, 1); // bico para a frente (direita) e um pouco para baixo
        aimWeight = 1;
        pose.rz = 0;
      } else {
        // de volta ao lugar: desce em diagonal e o bico segue a linha do voo; ao frear, vira para a pose da abertura (diagonal)
        const before = entryState(entry - 0.004, base);
        const after = entryState(entry + 0.004, base);
        const a = toWorld({ ...pose, x: before.x, y: before.y, z: before.z });
        const b = toWorld({ ...pose, x: after.x, y: after.y, z: after.z });
        aim = headingFromVelocity(b[0] - a[0], b[1] - a[1], b[2] - a[2], 1);
        aimWeight = 1 - state.turn;
      }
      scene.setOpacity(state.opacity);
      entering = true;
    } else if (entering) {
      scene.setOpacity(1);
      entering = false;
    }

    // o rumo vira devagar (uma curva, não um estalo), pelo caminho mais curto
    const k = 1 - Math.exp(-(ticker.deltaRatio() / 60) / 0.16);
    if (aim) {
      if (!heading.ready) Object.assign(heading, { ...aim, ready: true });
      heading.rx += (aim.rx - heading.rx) * k;
      heading.ry += angleDelta(heading.ry, aim.ry) * k;
    }
    if (aim && aimWeight > 0) {
      pose.rx += (heading.rx - pose.rx) * aimWeight;
      pose.ry += angleDelta(pose.ry, heading.ry) * aimWeight;
    }
    // giro no plano da tela (Metodologia): também pelo caminho mais curto
    turnRs += angleDelta(turnRs, pose.rs) * Math.min(1, k * 2);
    pose.rs = turnRs;
    scene.setPose(pose);
    scene.setBehavior(behavior);
  };

  const stopWatching = onLayout(rebuild);
  ticker.add(tick);

  return {
    setEntry(progress) {
      entry = clamp01(progress);
    },
    setMethodDriven(driven) {
      methodDriven = driven;
      // sem o falcão 3D a Metodologia não fica fixa (o CSS só a prende com `.has-falcon-3d`); o novo layout chega por onLayout
    },
    destroy() {
      stopWatching();
      ticker.remove(tick);
    },
  };
}
