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
    answer: "Produtos próprios (HomeLab e Mente Coletiva) e, para empresas, sistemas, landing pages, automações, integrações, IA ligada à rotina de trabalho e consultoria de arquitetura.",
  },
  {
    question: "A Falgrin desenvolve sistemas personalizados?",
    answer: "Sim. Partimos do funcionamento real do seu negócio e entregamos em partes, para você validar cedo.",
  },
  {
    question: "É possível contratar apenas consultoria tecnológica?",
    answer: "Sim: diagnóstico, definição de arquitetura, revisão de sistemas existentes ou integração de serviços.",
  },
  {
    question: "Como funciona o desenvolvimento de um projeto?",
    answer: "Observamos o cenário, planejamos, executamos em entregas curtas, validamos com você e seguimos evoluindo o sistema.",
  },
  {
    question: "Como solicitar uma proposta?",
    answer: "Pelo formulário ou pelo WhatsApp, contando o que você precisa. Só fazemos proposta depois de entender o cenário.",
  },
  {
    question: "A Falgrin desenvolve inteligência artificial?",
    answer: "Nosso trabalho é integrar IA aos processos da empresa, em tarefas como leitura de documentos, resumos e automações. Ela pode errar, então revise o resultado antes de decisões importantes.",
  },
  {
    question: "O HomeLab funciona em quais sistemas operacionais?",
    answer: "O HomeLab é um aplicativo desktop para Windows e Linux.",
  },
  {
    question: "O Mente Coletiva substitui os profissionais responsáveis pela avaliação de riscos?",
    answer: "Não. É uma ferramenta de apoio: não faz diagnóstico clínico individual nem garante, sozinha, conformidade legal. A decisão continua com os profissionais responsáveis.",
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
