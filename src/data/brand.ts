/** Textos de marca: hero, valores, diferenciais e metodologia. Conteúdo separado da apresentação. */

export const HERO = {
  eyebrow: "Falcão-peregrino · engenharia de software",
  headline: "Software feito com calma, entregue com firmeza.",
  subheadline: "Criamos produtos próprios e sistemas sob medida, com IA e automação quando fazem sentido.",
  primaryCta: { label: "Conheça nossas soluções", href: "/#produtos" },
  secondaryCta: { label: "Fale sobre seu projeto", href: "/#contato" },
  /** Deixa claro, na primeira dobra, que a empresa constrói tecnologia própria. */
  proof: ["Produtos próprios", "Software sob medida", "IA aplicada"],
} as const;

export const ABOUT = {
  heading: "Somos uma empresa pequena que constrói software.",
  paragraphs: [
    "A Falgrin tem dois produtos próprios, o HomeLab e o Mente Coletiva. A mesma equipe também faz software sob medida, IA e automação para outras empresas.",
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

export const DIFFERENTIALS_HEADING = "Como a gente trabalha.";

export const DIFFERENTIALS: readonly Differential[] = [
  { title: "Problema primeiro", text: "Entendemos o que você precisa antes de falar em tecnologia." },
  { title: "Foco no que é útil", text: "Construímos o que vai ser usado, não o que só fica bonito na proposta." },
  { title: "Entregas curtas", text: "Você vê o sistema funcionando aos poucos e pode corrigir o rumo cedo." },
  { title: "Código que dá para manter", text: "Estrutura organizada, para o sistema crescer sem virar um emaranhado." },
  { title: "IA só onde ajuda", text: "Se uma regra simples resolve, usamos a regra simples." },
  { title: "Conversa direta", text: "Você fala com quem desenvolve, do começo ao fim do projeto." },
];

export interface MethodStep {
  id: string;
  name: string;
  falconTrait: string;
  text: string;
}

export const METHOD = {
  heading: "Do primeiro contato ao sistema no ar.",
  intro: "Seguimos cinco passos, inspirados na caça do falcão: observar, planejar, executar, validar e evoluir.",
  steps: [
    { id: "observar", name: "Observar", falconTrait: "A visão de longe", text: "Entender como o negócio funciona e onde estão os problemas." },
    { id: "planejar", name: "Planejar", falconTrait: "A rota", text: "Combinar objetivos e requisitos e desenhar a arquitetura." },
    { id: "executar", name: "Executar", falconTrait: "O mergulho", text: "Desenvolver em entregas pequenas, que já podem ser testadas." },
    { id: "validar", name: "Validar", falconTrait: "O ponto de contato", text: "Testar com você e conferir se o resultado atende ao combinado." },
    { id: "evoluir", name: "Evoluir", falconTrait: "O voo contínuo", text: "Acompanhar o uso, corrigir o que falhar e seguir melhorando." },
  ] satisfies readonly MethodStep[],
} as const;

export const CTA_BAND = {
  heading: "Conte o que você precisa.",
  text: "Se você tem um sistema para criar, um processo para automatizar ou só uma dúvida, escreva. A conversa não custa nada.",
  primary: { label: "Solicitar uma proposta", href: "/#contato" },
  secondary: { label: "Chamar no WhatsApp", kind: "whatsapp" },
} as const;
