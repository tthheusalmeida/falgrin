/**
 * Quem está por trás da Falgrin. Dados tirados dos portfólios públicos de cada pessoa
 * (almeida-matheus.com e gabrielaproducoes.com.br); edite aqui para atualizar o site.
 * Sem números ou resultados que não possam ser comprovados. Poucas credenciais por pessoa (no máximo três), as que mais valorizam o perfil. Foto é opcional: sem ela, aparecem as iniciais.
 * Só entram aqui links públicos que a própria pessoa já divulga (nunca telefone ou e-mail pessoal).
 */
export interface Person {
  id: string;
  name: string;
  role: string;
  /** Frase de apresentação, nas palavras da própria pessoa. */
  intro: string;
  facts: readonly { label: string; value: string }[];
  links: readonly { label: string; href: string; icon: "globe" | "linkedin" | "github" }[];
  /** `photo` é recortada em círculo; `illustration` aparece inteira. */
  image?: { src: string; alt: string; kind: "photo" | "illustration" };
}

export const TEAM_HEADING = "Quem está por trás.";

export const TEAM: readonly Person[] = [
  {
    id: "matheus",
    name: "Matheus Almeida",
    role: "Fundador e Engenheiro de Software",
    intro: "Construo, entrego, opero e monitoro software, com visão de design e negócio.",
    facts: [
      { label: "Experiência", value: "Stilingue, Blip e Convenia" },
      { label: "Formação", value: "Ciência da Computação, UFOP" },
      { label: "Certificação", value: "Vue.js Pleno, Certificates.dev" },
    ],
    links: [
      { label: "Portfólio", icon: "globe", href: "https://almeida-matheus.com/" },
      { label: "LinkedIn", icon: "linkedin", href: "https://www.linkedin.com/in/dev-almeida-matheus/" },
      { label: "GitHub", icon: "github", href: "https://github.com/tthheusalmeida" },
    ],
    image: { src: "founder/matheus.jpg", alt: "Matheus Almeida sorrindo, de braços cruzados, com camisa polo azul-marinho.", kind: "photo" },
  },
  {
    id: "gabriela",
    name: "Gabriela Rodrigues",
    role: "Criação, negócios e marketing",
    intro: "Conectar pessoas. Construir oportunidades. Transformar negócios.",
    facts: [
      { label: "Atuação", value: "Negócios, marketing e comunicação" },
      { label: "Experiência", value: "Eventos, marketing e vendas" },
      { label: "Formação", value: "Turismo, UFOP" },
    ],
    links: [
      { label: "Portfólio", icon: "globe", href: "https://gabrielaproducoes.com.br/" },
      { label: "LinkedIn", icon: "linkedin", href: "https://www.linkedin.com/in/gabriela-rodrigues-6bb243160/" },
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
