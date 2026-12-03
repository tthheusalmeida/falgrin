/** Textos de marca: hero, valores, diferenciais e metodologia. Conteúdo separado da apresentação. */

export const HERO = {
  headline: "Software que coloca o seu negócio na frente.",
  subheadline: "Desenvolvemos produtos digitais, sistemas sob medida, inteligência artificial e automação para empresas.",
  primaryCta: { label: "Conheça nossas soluções", href: "/#produtos" },
  secondaryCta: { label: "Fale sobre seu projeto", href: "/#contato" },
  /** Deixa claro, na primeira dobra, que a empresa constrói tecnologia própria. */
  proof: ["Produtos próprios", "Software sob medida", "IA aplicada"],
} as const;

export const ABOUT = {
  heading: "Engenharia de software com produto próprio e projeto sob medida.",
  paragraphs: [
    "A Falgrin desenvolve produtos como o HomeLab e o Mente Coletiva e aplica a mesma engenharia em sistemas sob medida, inteligência artificial e automação para empresas.",
  ],
} as const;

export interface BrandValue {
  name: string;
  trait: string;
}

/** Os quatro valores, cada um ancorado em uma característica real do falcão-peregrino. */
export const VALUES: readonly BrandValue[] = [
  { name: "Agilidade", trait: "O mergulho" },
  {
    name: "Precisão",
    trait: "A visão",
  },
  {
    name: "Consistência",
    trait: "O território",
  },
  {
    name: "Inovação",
    trait: "A adaptação",
  },
];

export interface Differential {
  title: string;
  text: string;
}

export const DIFFERENTIALS_HEADING = "Por que escolher a Falgrin.";

export const DIFFERENTIALS: readonly Differential[] = [
  { title: "Visão estratégica", text: "Entendemos o seu negócio antes de escrever a primeira linha de código." },
  { title: "Foco em resultado", text: "Cada funcionalidade existe para ser usada e melhorar a sua operação." },
  { title: "Entregas contínuas", text: "Você acompanha o sistema funcionando e valida cada etapa." },
  { title: "Arquitetura sólida", text: "Estrutura organizada e preparada para crescer com a sua empresa." },
  { title: "IA com critério", text: "Aplicamos inteligência artificial onde ela melhora o processo." },
  { title: "Atendimento direto", text: "Você conversa com quem desenvolve, durante todo o projeto." },
];

export interface MethodStep {
  id: string;
  name: string;
  falconTrait: string;
  text: string;
}

export const METHOD = {
  heading: "Um processo claro, com validação em cada etapa.",
  intro: "Nosso processo segue a lógica do falcão: enxergar o cenário, escolher o momento certo e agir com precisão.",
  steps: [
    { id: "observar", name: "Observar", falconTrait: "A visão de longe", text: "Entender como o negócio funciona e onde estão os problemas." },
    { id: "planejar", name: "Planejar", falconTrait: "A rota", text: "Combinar objetivos e requisitos e desenhar a arquitetura." },
    { id: "executar", name: "Executar", falconTrait: "O mergulho", text: "Desenvolver em entregas curtas, que já podem ser testadas." },
    { id: "validar", name: "Validar", falconTrait: "O ponto de contato", text: "Testar com você e conferir se o resultado atende ao combinado." },
    { id: "evoluir", name: "Evoluir", falconTrait: "O voo contínuo", text: "Acompanhar o uso, corrigir o que falhar e seguir melhorando." },
  ] satisfies readonly MethodStep[],
} as const;

export const CTA_BAND = {
  heading: "Vamos conversar sobre o seu projeto.",
  text: "Tem um sistema para criar, um processo para automatizar ou uma ideia para validar? Fale com a gente e receba uma proposta.",
  primary: { label: "Solicitar uma proposta", href: "/#contato" },
  secondary: { label: "Chamar no WhatsApp", kind: "whatsapp" },
} as const;
