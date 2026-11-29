/**
 * Perguntas frequentes. Respostas sobre funcionamento, contratação e disponibilidade seguem o que
 * cada produto realmente oferece hoje; o que ainda não foi definido fica como `*_DEFAULT`.
 */
export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ: readonly FaqItem[] = [
  {
    question: "Quais soluções a Falgrin desenvolve?",
    answer:
      "Produtos digitais próprios, como o HomeLab e o Mente Coletiva, e soluções para outras empresas: software sob medida, inteligência artificial aplicada, automação de processos, arquitetura e integração de sistemas.",
  },
  {
    question: "A Falgrin desenvolve sistemas personalizados?",
    answer: "Sim. O desenvolvimento sob medida parte do processo real de cada negócio e é entregue de forma incremental, para validar cedo.",
  },
  {
    question: "É possível contratar apenas consultoria tecnológica?",
    answer: "Sim. É possível contratar somente consultoria técnica: diagnóstico, definição de arquitetura, revisão de sistemas existentes ou integração de serviços.",
  },
  {
    question: "Como funciona o desenvolvimento de um projeto?",
    answer:
      "Seguimos um ciclo de cinco etapas: observar o cenário, planejar a solução, executar em entregas incrementais, validar os resultados e evoluir a solução com o uso.",
  },
  {
    question: "Como solicitar uma proposta?",
    answer: "Pelo formulário de contato ou pelo WhatsApp, descrevendo a necessidade. Respondemos para entender o cenário antes de qualquer proposta.",
  },
  {
    question: "A Falgrin trabalha com inteligência artificial?",
    answer:
      "Sim, aplicando IA onde ela realmente agrega valor, como leitura e organização de documentos, resumos e automação. Resultados gerados por IA podem conter imprecisões e devem ser revisados em decisões relevantes.",
  },
  {
    question: "O HomeLab funciona em quais sistemas operacionais?",
    answer: "O HomeLab é um aplicativo desktop para Windows e Linux.",
  },
  {
    question: "O Mente Coletiva substitui os profissionais responsáveis pela avaliação de riscos?",
    answer:
      "Não. A plataforma oferece apoio tecnológico à avaliação e à gestão, não realiza diagnóstico clínico individual e não garante, isoladamente, conformidade legal. A responsabilidade técnica e as decisões continuam com os profissionais e os responsáveis na empresa.",
  },
  {
    question: "Como funciona a contratação dos produtos?",
    answer:
      "O HomeLab tem um período de teste gratuito de 7 dias e assinatura mensal. O Mente Coletiva está em versão beta, com um mês de teste gratuito com uma empresa. Valores e condições vigentes ficam sempre na página de cada produto.",
  },
  {
    question: "Como são tratados os dados fornecidos pelos clientes?",
    answer:
      "Os dados do formulário deste site e os dados dos produtos são tratados de forma separada, conforme a Política de Privacidade. Este site não usa cookies de rastreamento.",
  },
];
