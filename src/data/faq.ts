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
    answer: "Produtos próprios (HomeLab e Mente Coletiva) e, para empresas, software sob medida, IA aplicada, automação, arquitetura e integração de sistemas.",
  },
  {
    question: "A Falgrin desenvolve sistemas personalizados?",
    answer: "Sim. Partimos do processo real do seu negócio e entregamos de forma incremental, para validar cedo.",
  },
  {
    question: "É possível contratar apenas consultoria tecnológica?",
    answer: "Sim: diagnóstico, definição de arquitetura, revisão de sistemas existentes ou integração de serviços.",
  },
  {
    question: "Como funciona o desenvolvimento de um projeto?",
    answer: "Em cinco etapas: observar, planejar, executar em entregas incrementais, validar e evoluir.",
  },
  {
    question: "Como solicitar uma proposta?",
    answer: "Pelo formulário ou pelo WhatsApp, descrevendo a necessidade. Entendemos o cenário antes de qualquer proposta.",
  },
  {
    question: "A Falgrin trabalha com inteligência artificial?",
    answer: "Sim, onde ela agrega valor: leitura de documentos, resumos e automação. Resultados de IA podem ter imprecisões e devem ser revisados em decisões relevantes.",
  },
  {
    question: "O HomeLab funciona em quais sistemas operacionais?",
    answer: "O HomeLab é um aplicativo desktop para Windows e Linux.",
  },
  {
    question: "O Mente Coletiva substitui os profissionais responsáveis pela avaliação de riscos?",
    answer: "Não. É apoio tecnológico: não faz diagnóstico clínico individual nem garante, sozinho, conformidade legal. As decisões continuam com os profissionais responsáveis.",
  },
  {
    question: "Como funciona a contratação dos produtos?",
    answer: "O HomeLab tem 7 dias de teste gratuito e assinatura mensal. O Mente Coletiva está em beta, com um mês de teste gratuito com uma empresa. Valores no site de cada produto.",
  },
  {
    question: "Como são tratados os dados fornecidos pelos clientes?",
    answer: "Os dados do formulário deste site e os dos produtos são tratados separadamente, conforme a Política de Privacidade. Este site não usa cookies de rastreamento.",
  },
];
