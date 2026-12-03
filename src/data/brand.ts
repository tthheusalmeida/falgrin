/** Textos de marca: hero, valores, diferenciais e metodologia. Conteúdo separado da apresentação. */

export const HERO = {
  headline: "Seu negócio na frente.",
  subheadline: "Criamos sistemas sob medida e usamos IA e automação para tirar o trabalho repetitivo da rotina da sua empresa.",
  primaryCta: { label: "Conheça os produtos", href: "/#produtos" },
  secondaryCta: { label: "Fale sobre seu projeto", href: "/#contato" },
  /** Deixa claro, na primeira dobra, que a empresa constrói tecnologia própria. */
  proof: ["Produtos próprios", "Sistemas sob medida", "IA integrada aos processos"],
} as const;

export const ABOUT = {
  heading: "Engenharia de software para produtos e para clientes.",
  paragraphs: [
    "A Falgrin desenvolve produtos próprios e usa a mesma engenharia nos projetos dos clientes: sistemas, integrações, automações e inteligência artificial ligada à rotina de trabalho.",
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

export const DIFFERENTIALS_HEADING = "Por que escolher a Falgrin?";

export const DIFFERENTIALS: readonly Differential[] = [
  { title: "Visão estratégica", text: "Entendemos o seu negócio antes de escrever a primeira linha de código." },
  { title: "Foco em resultado", text: "Cada funcionalidade existe para ser usada e melhorar a sua operação." },
  { title: "Entregas contínuas", text: "Você acompanha o sistema funcionando e valida cada etapa." },
  { title: "Arquitetura sólida", text: "Estrutura organizada e preparada para crescer junto com a operação." },
  { title: "IA com critério", text: "Conectamos IA à rotina onde ela reduz esforço e erro." },
  { title: "Atendimento direto", text: "Você conversa com quem desenvolve, durante todo o projeto." },
];

export interface MethodStep {
  id: string;
  name: string;
}

export const METHOD = {
  heading: "Método claro, validado a cada etapa.",
  steps: [
    { id: "observar", name: "Observar" },
    { id: "planejar", name: "Planejar" },
    { id: "executar", name: "Executar" },
    { id: "validar", name: "Validar" },
    { id: "evoluir", name: "Evoluir" },
  ] satisfies readonly MethodStep[],
} as const;

export const CTA_BAND = {
  heading: "Vamos conversar sobre o seu projeto.",
  text: "Tem um sistema para criar, uma rotina para automatizar ou uma ideia para validar? Fale com a gente e receba uma proposta.",
  primary: { label: "Solicitar uma proposta", href: "/#contato" },
  secondary: { label: "Chamar no WhatsApp", kind: "whatsapp" },
} as const;
