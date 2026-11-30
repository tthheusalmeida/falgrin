/**
 * Controles do rig do falcão. Cada parte do corpo tem controle próprio (asas esquerda e direita separadas,
 * mão e pulso, cauda, cabeça independente do tronco, pernas e garras), e um comportamento é só um conjunto de
 * valores para eles. As transições entre comportamentos amortecem cada controle (`dampRig`), sem troca de pose.
 */
export interface RigState {
  /** Abertura de cada asa: 0 recolhida junto ao corpo, 1 totalmente aberta. */
  spreadL: number;
  spreadR: number;
  /** Elevação de cada asa (diedro), em radianos: + sobe, - desce. Usada nas curvas e no alongamento. */
  liftL: number;
  liftR: number;
  /** 0 a 1: mão e primárias varridas para trás (silhueta em diamante no mergulho). */
  sweep: number;
  /** 0 a 1: pulso dobrado e primárias caídas (subida da batida, asa flexionada). */
  handFlex: number;
  /** 0 a 1: separação entre as primárias (0,5 é o normal). */
  fan: number;
  /** 0 a 1: curvatura da asa, pontas caindo. */
  curve: number;
  /** Amplitude da batida (0 planando, 1 batendo forte) e frequência em batidas por segundo (constante em todo voo). */
  flap: number;
  flapRate: number;
  /** 0 a 1: assimetria da batida, descida forte e subida rápida com a asa flexionada. */
  downBias: number;
  /** Cauda: abertura em leque, elevação (+ sobe) e giro lateral, em radianos. */
  tailFan: number;
  tailPitch: number;
  tailYaw: number;
  /** Cabeça independente do tronco, em radianos (pitch + levanta o bico), e encolhimento do pescoço. */
  headYaw: number;
  headPitch: number;
  headRoll: number;
  neck: number;
  /** 0 a 1: tronco alongado e estreito (mergulho). */
  stretch: number;
  /** Pernas: 0 recolhidas sob o corpo, 1 estendidas à frente e para baixo. */
  legReach: number;
  /** Garras: 0 fechadas, 1 abertas e curvadas para agarrar. */
  toeOpen: number;
  /** Respiração discreta do peito (amplitude). */
  breath: number;
}

export const NEUTRAL_RIG: Readonly<RigState> = {
  spreadL: 1,
  spreadR: 1,
  liftL: 0,
  liftR: 0,
  sweep: 0,
  handFlex: 0,
  fan: 0.5,
  curve: 0.2,
  flap: 0.1,
  flapRate: 0.8,
  downBias: 0.5,
  tailFan: 0.3,
  tailPitch: 0,
  tailYaw: 0,
  headYaw: 0,
  headPitch: 0,
  headRoll: 0,
  neck: 0,
  stretch: 0,
  legReach: 0,
  toeOpen: 0.2,
  breath: 0.3,
};

export const RIG_FIELDS = Object.keys(NEUTRAL_RIG) as (keyof RigState)[];

/** Estado completo a partir de um conjunto parcial de controles (o resto fica neutro). */
export const withRig = (partial: Partial<RigState> = {}): RigState => ({ ...NEUTRAL_RIG, ...partial });

/**
 * Aproxima `current` de `target` por amortecimento exponencial: depois de `tau` segundos faltam ~37% do caminho.
 * Independe da taxa de quadros. Altera `current` e o devolve.
 */
export function dampRig(current: RigState, target: Readonly<RigState>, dt: number, tau: number): RigState {
  const k = tau <= 0 ? 1 : 1 - Math.exp(-Math.max(0, dt) / tau);
  for (const field of RIG_FIELDS) current[field] += (target[field] - current[field]) * k;
  return current;
}
