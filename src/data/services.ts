/**
 * Áreas de atuação. Nenhuma tecnologia específica é anunciada como serviço aqui:
 * o que se promete é a capacidade (arquitetura, integração, IA ligada aos processos), nunca um resultado garantido.
 */
import type { Interest } from "../lib/contact-form.ts";

export interface Service {
  id: string;
  /** Opção do formulário que este serviço pré-seleciona ao pedir uma proposta. */
  interest: Interest;
  title: string;
  summary: string;
  problem: string;
  solution: string;
  benefits: readonly string[];
}

export const SERVICES_HEADING = "Como entramos na sua operação.";

export const SERVICES: readonly Service[] = [
  {
    id: "software-sob-medida",
    interest: "Desenvolvimento de software",
    title: "Desenvolvimento de sistemas",
    summary: "Plataformas e aplicativos criados a partir do seu fluxo de trabalho.",
    problem: "Ferramentas prontas nem sempre se encaixam no jeito como sua empresa trabalha.",
    solution: "Sistema desenhado em cima do seu fluxo, entregue em partes.",
    benefits: ["Encaixa no seu fluxo", "Entregas parciais para validar cedo", "Pronto para crescer"],
  },
  {
    id: "landing-pages",
    interest: "Landing page",
    title: "Landing pages",
    summary: "Páginas de apresentação e captação, rápidas e feitas sob medida.",
    problem: "Uma página genérica não explica bem o que você vende e perde quem chega interessado.",
    solution: "Página única, desenhada para a sua oferta, leve no celular e preparada para buscadores e redes sociais.",
    benefits: ["Mensagem direta para a sua oferta", "Carrega rápido em qualquer aparelho", "Pronta para aparecer em buscas e compartilhamentos"],
  },
  {
    id: "ia-aplicada",
    interest: "Inteligência artificial",
    title: "IA integrada aos processos",
    summary: "Ligamos IA ao seu fluxo de trabalho para ler, classificar e resumir informações.",
    problem: "Tem muita informação em documentos e pouco tempo para ler tudo.",
    solution: "Conectamos modelos de IA aos sistemas que você já usa, com revisão humana e franqueza sobre os limites.",
    benefits: ["Menos tempo lendo à mão", "Informação mais fácil de achar", "IA só onde faz diferença"],
  },
  {
    id: "automacao",
    interest: "Automação",
    title: "Automação de processos",
    summary: "Tarefas repetitivas passam a rodar sozinhas.",
    problem: "Tarefas repetitivas tomam o tempo da equipe e dão margem a erro.",
    solution: "Mapeamos o processo e automatizamos o que se repete, com o controle na mão de quem opera.",
    benefits: ["Equipe livre para o trabalho que exige gente", "Menos retrabalho", "Processos mais previsíveis"],
  },
  {
    id: "arquitetura",
    interest: "Consultoria tecnológica",
    title: "Arquitetura e engenharia de software",
    summary: "Consultoria técnica para sistemas novos e antigos.",
    problem: "Sistema que cresce sem estrutura fica difícil de entender e de mexer.",
    solution: "Diagnóstico técnico, arquitetura e melhorias aos poucos no que já existe.",
    benefits: ["Código e infraestrutura mais organizados", "Mudanças com menos risco", "Decisões técnicas documentadas"],
  },
  {
    id: "integracao",
    interest: "Desenvolvimento de software",
    title: "Integração de sistemas",
    summary: "APIs para suas ferramentas e bancos de dados trocarem informação.",
    problem: "Quando as ferramentas não se falam, alguém digita o mesmo dado duas vezes.",
    solution: "Integrações que ligam os sistemas e mantêm a informação igual em todos.",
    benefits: ["Dados iguais em todas as ferramentas", "Fim da digitação duplicada", "Visão única da operação"],
  },
];
