/**
 * A cena do site (cinema): como o falcão aparece e cruza a página.
 *
 * Regra: fora da Metodologia ele só voa onde não há texto. Isso são (1) a abertura, ao lado do título; (2) as faixas
 * vazias entre uma seção e a seguinte, onde fica o divisor com o losango (cada faixa tem o seu voo, de um lado ao
 * outro, com comportamentos diferentes); e (3) o pouso, no canto esquerdo do formulário. Entre uma faixa e outra ele
 * sai da tela. Na Metodologia o voo é definido em choreography.ts (a seção é fixa e ele percorre a curva).
 *
 * Os quadros-chave (lib/pose.ts) usam: x na tela (-1 a 1, fora da tela além de ±1,3); y como distância ao centro da
 * faixa (em meias alturas dela; positivo sobe); z profundidade; f envergadura. A orientação do bico vem do rumo do
 * voo (choreography.ts); `ry` só indica o lado para onde ele anda (positivo olha para a esquerda).
 */
import { key, smoothstep, type Keyframe } from "../../lib/pose.ts";

export interface Anchor {
  x: number;
  y: number;
  f: number;
}

export type VeilStyle = "feathers";

export interface SceneDef {
  veil: VeilStyle;
  /** Duração da transição de navegação (s). */
  veilSpeed: number;
  reveal: { stagger: number; duration: number; mode: "rise" | "slide" };
}

export const SCENE: SceneDef = {
  veil: "feathers",
  veilSpeed: 1,
  reveal: { stagger: 0.07, duration: 1, mode: "rise" },
};

export interface Flight {
  frames: Keyframe[];
  /** Quanto o falcão aponta o bico para onde está indo (1) em vez da orientação escrita nos quadros (0), conforme o progresso (0 a 1). */
  follow?: (progress: number) => number;
}

export interface BandFlight extends Flight {
  /** A faixa vazia é a que fica no topo desta seção (onde está o divisor). */
  boundary: string;
}

const LEFT = 1.4; // olha para a esquerda (anda para a esquerda)
const RIGHT = -1.4;

/** Atalho: tempo, posição (x, y, z), envergadura, lado para onde anda, comportamento e ajustes. */
const at = (t: number, x: number, y: number, z: number, f: number, ry: number, behavior: string, extra: Partial<Keyframe> = {}): Keyframe => key(t, { x, y, z, f, ry, rx: 0.1, behavior, ...extra });

/** Abertura da página: de lado, olhando para a direita, de três quartos para o rosto aparecer, batendo as asas (depois de chegar em preparação de ataque). */
export const HERO_VIEW = { ry: -1.9, rx: 0.1, rz: 0 };
/** De lado as asas aparecem encurtadas: a abertura usa uma envergadura maior que a das outras poses. */
export const heroSpan = (a: Anchor): number => Math.min(a.f * 1.6, 0.9);

/** Na abertura vale a pose escrita; o bico só passa a guiar o voo depois que ele sai do lugar. */
const followAfterStart = (progress: number): number => smoothstep((progress - 0.08) / 0.3);
/** No pouso o bico guia a chegada e, no fim, vale a pose do poleiro (de lado, sobre o canto do formulário). */
const followUntilPerch = (progress: number): number => 1 - smoothstep((progress - 0.72) / 0.23);

/**
 * Depois de abrir a página ele sobrevoa o espaço ao lado do título; ao rolar, sai voando pela direita
 * (a posição acompanha a página, para o título não passar por baixo dele).
 */
export const heroFlight = (a: Anchor): Flight => ({
  follow: followAfterStart,
  frames: [at(0, a.x, 0, 0, heroSpan(a), HERO_VIEW.ry, "flapping", { rx: HERO_VIEW.rx }), at(0.45, Math.min(1.1, a.x + 0.55), 0.3, -1, a.f, RIGHT, "flapping"), at(1, 1.8, 0.9, -3, a.f * 0.8, RIGHT, "flapping")],
});

/**
 * Os voos das faixas vazias, um por divisor. Cada um tem um jeito de voar: sobrevoar, curvar, buscar com a cabeça,
 * um pequeno mergulho com recuperação, o voo batido. A direção alterna.
 */
export const bandFlights = (mobile: boolean): BandFlight[] => {
  const f = mobile ? 0.5 : 0.17;
  return [
    {
      // entra pela direita e sobrevoa, de perfil, olhando em volta
      boundary: "sobre",
      frames: [at(0, 1.6, 0.2, -1, f, LEFT, "soaring"), at(0.4, 0.5, -0.1, 0, f, LEFT, "searching"), at(0.75, -0.5, 0.25, 0, f, LEFT, "gliding"), at(1, -1.6, 0.1, -1, f, LEFT, "bank-left")],
    },
    {
      // cruza planando e faz uma curva suave
      boundary: "produtos",
      frames: [at(0, -1.6, 0.1, -1, f, RIGHT, "gliding"), at(0.4, -0.5, 0.3, 0, f, RIGHT, "soaring"), at(0.7, 0.4, -0.15, 0, f, RIGHT, "bank-right"), at(1, 1.6, 0.2, -1, f, RIGHT, "slow")],
    },
    {
      // vê o alvo, se prepara e dá um pequeno mergulho, recuperando-se em seguida
      boundary: "servicos",
      frames: [
        at(0, 1.6, 0.5, -1, f, LEFT, "searching"),
        at(0.3, 0.7, 0.55, 0, f, LEFT, "target-lock"),
        at(0.48, 0.1, 0.45, 0, f, LEFT, "stoop-start"),
        at(0.62, -0.3, -0.35, 0, f, LEFT, "dive"),
        at(0.8, -0.8, -0.1, 0, f, LEFT, "pull-out"),
        at(1, -1.6, 0.3, -1, f, LEFT, "soaring"),
      ],
    },
    {
      // antes da Metodologia: voo batido, firme e constante
      boundary: "metodologia",
      frames: [at(0, -1.6, 0.1, -1, f, RIGHT, "flapping"), at(0.5, 0, 0.2, 0, f, RIGHT, "flapping"), at(1, 1.6, 0.1, -1, f, RIGHT, "flapping")],
    },
    {
      // depois da Metodologia: planeio com uma curva à esquerda
      boundary: "diferenciais",
      frames: [at(0, 1.6, 0.3, -1, f, LEFT, "gliding"), at(0.45, 0.3, 0.1, 0, f, LEFT, "bank-left"), at(0.75, -0.6, 0.25, 0, f, LEFT, "soaring"), at(1, -1.6, 0.1, -1, f, LEFT, "gliding")],
    },
    {
      // busca de longe e curva
      boundary: "fundador",
      frames: [at(0, -1.6, 0.2, -2, f, RIGHT, "slow"), at(0.5, 0.1, 0.3, -1, f, RIGHT, "searching"), at(1, 1.6, 0.1, -2, f, RIGHT, "bank-right")],
    },
    {
      // sustentação, lenta e alta, antes do contato
      boundary: "faq",
      frames: [at(0, 1.6, 0.1, -1, f, LEFT, "soaring"), at(0.5, 0, 0.3, 0, f, LEFT, "soaring"), at(1, -1.6, 0.15, -1, f, LEFT, "gliding")],
    },
  ];
};

/**
 * Pouso no canto esquerdo do formulário. Os quadros são relativos ao ponto do poleiro: x absoluto na tela e y como
 * distância acima dele (em metades da altura da tela). Ele chega de lado, vindo da esquerda por cima do vazio acima do
 * formulário, com as asas abertas até o fim; só ao pousar elas se recolhem e ele fica parado, de lado.
 */
export const perchFlight = (perch: { x: number; f: number }): Flight => {
  const { x, f } = perch;
  return {
    follow: followUntilPerch,
    frames: [
      at(0, x - 2.1, 0.42, -3, f * 1.3, RIGHT, "gliding"),
      at(0.4, x - 1.1, 0.34, -2, f * 1.2, RIGHT, "slow"),
      at(0.7, x - 0.4, 0.2, -1, f * 1.1, RIGHT, "approach", { land: 0.4 }),
      at(0.88, x - 0.07, 0.05, -0.6, f * 1.03, RIGHT, "landing", { land: 1, rx: 0.3 }),
      at(1, x, 0, -0.5, f, -1.5, "perching", { land: 1, rx: 0.22, rz: 0 }),
    ],
  };
};
