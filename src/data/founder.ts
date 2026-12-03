/**
 * Quem está por trás da Falgrin. Dados tirados dos portfólios públicos de cada pessoa
 * (almeida-matheus.com e gabrielaproducoes.com.br); edite aqui para atualizar o site.
 * Sem números ou resultados que não possam ser comprovados. Foto é opcional: sem ela, aparecem as iniciais.
 * Só entram aqui links públicos que a própria pessoa já divulga (nunca telefone ou e-mail pessoal).
 */
export interface Person {
  id: string;
  name: string;
  role: string;
  /** Frase de apresentação, nas palavras da própria pessoa. */
  intro: string;
  /** Texto curto: uma ideia, no máximo duas frases. */
  bio: string;
  facts: readonly { label: string; value: string }[];
  links: readonly { label: string; href: string }[];
  /** `photo` é recortada em círculo; `illustration` aparece inteira. */
  image?: { src: string; alt: string; kind: "photo" | "illustration" };
}

export const TEAM_HEADING = "Quem está por trás.";
export const TEAM_LEDE = "Aqui, quem desenvolve e quem cuida do negócio trabalham lado a lado.";

export const TEAM: readonly Person[] = [
  {
    id: "matheus",
    name: "Matheus Almeida",
    role: "Fundador e desenvolvedor",
    intro: "Construo, entrego, opero e monitoro software, com visão de design e negócio.",
    bio: "Desenvolvo software desde 2020, em empresas de produto como Stilingue, Blip e Convenia. Uso inteligência artificial no meu trabalho, especialmente o Claude Code, e digo isso abertamente.",
    facts: [
      { label: "Formação", value: "Ciência da Computação, UFOP (2025)" },
      { label: "Pós-graduação", value: "DevOps e Nuvem com IA, PUC Minas (em andamento)" },
      { label: "Certificação", value: "Desenvolvedor Vue.js Pleno, Certificates.dev (2025)" },
      { label: "Docência", value: "Professor de ensino técnico em informática" },
    ],
    links: [
      { label: "Portfólio", href: "https://almeida-matheus.com/" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/dev-almeida-matheus/" },
      { label: "GitHub", href: "https://github.com/tthheusalmeida" },
    ],
    image: { src: "founder/me.webp", alt: "Ilustração de Matheus Almeida, de óculos e fones de ouvido, programando em um notebook.", kind: "illustration" },
  },
  {
    id: "gabriela",
    name: "Gabriela Rodrigues",
    role: "Criação, negócios e marketing",
    intro: "Conectar pessoas. Construir oportunidades. Transformar negócios.",
    bio: "Atuo entre desenvolvimento de negócios, comunicação, marketing e gestão de projetos, com trajetória em eventos, marketing e vendas.",
    facts: [
      { label: "Formação", value: "Turismo, UFOP" },
      { label: "Atuação", value: "Criação, marketing e estratégia comercial" },
      { label: "Experiência", value: "Eventos, comunicação e marketing" },
    ],
    links: [
      { label: "Portfólio", href: "https://gabrielaproducoes.com.br/" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/gabriela-rodrigues-6bb243160/" },
    ],
    image: { src: "founder/gabriela.webp", alt: "Gabriela Rodrigues sorrindo, de blazer.", kind: "photo" },
  },
];

/** Iniciais para o avatar de quem ainda não tem foto. */
export const initials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
