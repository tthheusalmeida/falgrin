/**
 * Áreas de atuação. Nenhuma tecnologia específica é anunciada como serviço aqui:
 * o que se promete é a capacidade (arquitetura, integração, IA aplicada), nunca um resultado garantido.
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

export const SERVICES_HEADING = "Além dos nossos produtos, desenvolvemos soluções para o seu negócio.";

export const SERVICES: readonly Service[] = [
  {
    id: "software-sob-medida",
    interest: "Desenvolvimento de software",
    title: "Desenvolvimento de software sob medida",
    summary: "Construção de sistemas, plataformas e aplicações personalizadas de acordo com as necessidades de cada negócio.",
    problem: "Ferramentas prontas nem sempre acompanham o jeito como o negócio realmente funciona.",
    solution: "Sistemas desenhados a partir do processo da empresa, entregues de forma incremental.",
    benefits: ["Aderência ao processo real", "Entregas parciais para validar cedo", "Base preparada para evoluir"],
  },
  {
    id: "ia-aplicada",
    interest: "Inteligência artificial",
    title: "Inteligência artificial aplicada",
    summary: "Recursos de IA para automatização, análise de informações, processamento de documentos e otimização de processos.",
    problem: "Há muita informação em documentos e textos, e pouco tempo para lê-la, organizá-la e usá-la.",
    solution: "IA aplicada onde agrega valor, com revisão humana e clareza sobre os limites da tecnologia.",
    benefits: ["Menos trabalho manual em tarefas de leitura", "Informação mais fácil de consultar", "Uso criterioso, sem modismo"],
  },
  {
    id: "automacao",
    interest: "Automação",
    title: "Automação de processos",
    summary: "Identificação de tarefas repetitivas e desenvolvimento de soluções para reduzir trabalho manual e aumentar a eficiência operacional.",
    problem: "Rotinas repetitivas ocupam o tempo da equipe e abrem espaço para erros.",
    solution: "Mapeamento do processo e automação do que se repete, mantendo o controle nas mãos de quem opera.",
    benefits: ["Tempo da equipe para o que importa", "Menos retrabalho", "Processos mais previsíveis"],
  },
  {
    id: "arquitetura",
    interest: "Consultoria tecnológica",
    title: "Arquitetura e engenharia de software",
    summary: "Consultoria técnica, estruturação de aplicações, definição de arquitetura, integração de serviços, escalabilidade e melhoria de sistemas existentes.",
    problem: "Sistemas que crescem sem estrutura ficam difíceis de manter, de entender e de evoluir.",
    solution: "Diagnóstico técnico, definição de arquitetura e melhoria progressiva do que já existe.",
    benefits: ["Código e infraestrutura mais organizados", "Evolução com menos risco", "Decisões técnicas documentadas"],
  },
  {
    id: "integracao",
    interest: "Desenvolvimento de software",
    title: "Integração de sistemas",
    summary: "Desenvolvimento de APIs e integração entre plataformas, bancos de dados e ferramentas empresariais.",
    problem: "Ferramentas que não conversam entre si obrigam a digitar o mesmo dado várias vezes.",
    solution: "APIs e integrações que ligam os sistemas e mantêm a informação consistente.",
    benefits: ["Dados consistentes entre ferramentas", "Menos digitação duplicada", "Visão mais integrada da operação"],
  },
];
