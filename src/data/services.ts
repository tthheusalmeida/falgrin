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

export const SERVICES_HEADING = "Além dos produtos, trabalhamos para a sua empresa.";

export const SERVICES: readonly Service[] = [
  {
    id: "software-sob-medida",
    interest: "Desenvolvimento de software",
    title: "Desenvolvimento de software sob medida",
    summary: "Sistemas e plataformas desenhados para o seu negócio.",
    problem: "Ferramentas prontas nem sempre se encaixam no jeito como sua empresa trabalha.",
    solution: "Sistema criado a partir do seu processo, entregue em partes.",
    benefits: ["Encaixa no seu processo", "Entregas parciais para validar cedo", "Pronto para crescer"],
  },
  {
    id: "ia-aplicada",
    interest: "Inteligência artificial",
    title: "Inteligência artificial aplicada",
    summary: "IA para ler documentos, organizar informações e automatizar tarefas.",
    problem: "Tem muita informação em documentos e pouco tempo para ler tudo.",
    solution: "IA nos pontos em que ajuda, sempre com revisão humana e franqueza sobre o que ela não faz bem.",
    benefits: ["Menos tempo lendo à mão", "Informação mais fácil de achar", "IA só onde faz sentido"],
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
