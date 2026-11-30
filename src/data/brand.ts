/** Textos de marca: hero, valores, diferenciais e metodologia. Conteúdo separado da apresentação. */

export const HERO = {
  eyebrow: "Falcão-peregrino · engenharia de software",
  headline: "Tecnologia com visão. Soluções com precisão.",
  subheadline: "Produtos digitais, inteligência artificial e software sob medida que simplificam processos e geram resultados.",
  primaryCta: { label: "Conheça nossas soluções", href: "/#produtos" },
  secondaryCta: { label: "Fale sobre seu projeto", href: "/#contato" },
  /** Deixa claro, na primeira dobra, que a empresa constrói tecnologia própria. */
  proof: ["Produtos próprios", "Software sob medida", "IA aplicada"],
} as const;

export const ABOUT = {
  heading: "Enxergamos possibilidades onde existem desafios.",
  paragraphs: [
    "A Falgrin constrói soluções tecnológicas: produtos próprios, como o HomeLab e o Mente Coletiva, e a mesma engenharia a serviço de outras empresas, de software sob medida a IA aplicada e automação.",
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

export const DIFFERENTIALS_HEADING = "Não entregamos apenas tecnologia. Entregamos soluções.";

export const DIFFERENTIALS: readonly Differential[] = [
  { title: "Visão estratégica", text: "Compreender o problema antes de propor tecnologia." },
  { title: "Desenvolvimento orientado a resultados", text: "Priorizar soluções que tenham utilidade real." },
  { title: "Agilidade", text: "Reduzir complexidade e acelerar os ciclos de desenvolvimento." },
  { title: "Arquitetura consistente", text: "Construir soluções organizadas e preparadas para evolução." },
  { title: "Inteligência artificial aplicada", text: "Utilizar IA quando ela realmente agrega valor." },
  { title: "Relacionamento próximo", text: "Manter comunicação clara durante todo o desenvolvimento." },
];

export interface MethodStep {
  id: string;
  name: string;
  falconTrait: string;
  text: string;
}

export const METHOD = {
  heading: "Precisão em cada etapa. Consistência em cada entrega.",
  intro: "Um ciclo inspirado no voo do falcão: observar de longe, escolher o ponto certo, mergulhar, confirmar e seguir voando.",
  steps: [
    { id: "observar", name: "Observar", falconTrait: "A visão de longe", text: "Compreender o cenário, identificar problemas, necessidades e oportunidades." },
    { id: "planejar", name: "Planejar", falconTrait: "A rota", text: "Definir objetivos, requisitos, estratégia e arquitetura da solução." },
    { id: "executar", name: "Executar", falconTrait: "O mergulho", text: "Desenvolver com foco em eficiência, qualidade e entregas incrementais." },
    { id: "validar", name: "Validar", falconTrait: "O ponto de contato", text: "Testar, avaliar resultados e garantir que a solução atenda aos requisitos estabelecidos." },
    { id: "evoluir", name: "Evoluir", falconTrait: "O voo contínuo", text: "Acompanhar, corrigir, aprimorar e desenvolver novas possibilidades." },
  ] satisfies readonly MethodStep[],
} as const;

export const CTA_BAND = {
  heading: "Seu próximo projeto começa com uma boa visão.",
  text: "Tem um desafio tecnológico, uma ideia ou um processo que pode ser melhorado? Vamos conversar sobre como transformar essa necessidade em uma solução.",
  primary: { label: "Solicitar uma proposta", href: "/#contato" },
  secondary: { label: "Conversar com nossa equipe", kind: "whatsapp" },
} as const;
