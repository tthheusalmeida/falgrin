/**
 * Produtos próprios. Cada um é independente (marca, cor e página própria), mas pertence ao mesmo ecossistema.
 * Nada aqui promete o que o produto ainda não faz: o que estiver pendente fica como `*_DEFAULT`.
 */
import { VERSIONS } from "./versions.ts";

export type ProductStatus = "launching" | "beta" | "available";

export interface ProductMedia {
  id: string;
  label: string;
  /** Caminho relativo a `src/assets/products/` (resolvido por `lib/assets.ts`). */
  image: string;
  /** Vídeo opcional (em `public/`), carregado só quando o visitante pedir. */
  video?: string;
  alt: string;
}

export interface Product {
  slug: "homelab" | "mente-coletiva";
  name: string;
  category: string;
  status: ProductStatus;
  statusLabel: string;
  version: string;
  /** Cor de destaque do produto (a identidade da Falgrin continua dourada). */
  accent: string;
  headline: string;
  description: string;
  /** Endereço do site próprio do produto (homepage dele). */
  url: string;
  ctaLabel: string;
  features: readonly string[];
  benefits: readonly string[];
  availability: readonly string[];
  /** Estrutura de projeto/estudo de caso. */
  project: {
    context: string;
    problem: string;
    solution: string;
    stack: readonly string[];
    results: readonly string[];
  };
  media: readonly ProductMedia[];
  icon: string;
  notice?: { text: string; href: string; label: string };
  seo: { title: string; description: string };
}

/** Versão publicada: a última tag do repositório (versions.ts); sem tag, vale o padrão do produto. */
const releasedVersion = (slug: string, fallback: string): string => VERSIONS[slug] ?? fallback;

export const PRODUCTS: readonly Product[] = [
  {
    slug: "homelab",
    name: "HomeLab",
    category: "Educação, produtividade e inteligência artificial",
    status: "launching",
    statusLabel: "Lançamento em breve",
    version: releasedVersion("homelab", "1.0.0"),
    accent: "#22D3EE",
    headline: "Transforme conteúdo em conhecimento.",
    description:
      "O HomeLab é uma plataforma desktop que utiliza inteligência artificial para transformar vídeos, aulas e documentos em conhecimento organizado. Uma ferramenta desenvolvida para facilitar o aprendizado, otimizar estudos e tornar o acesso à informação mais eficiente.",
    url: "HOMELAB_URL_DEFAULT",
    ctaLabel: "Conheça o HomeLab",
    features: [
      "Transcrição de vídeos e aulas, executada no computador do usuário",
      "Conversão de conteúdo audiovisual em texto, com marcas de tempo",
      "Resumos inteligentes com IA, com a opção de usar Gemini, Claude, Groq ou Ollama local",
      "Processamento e interpretação de documentos PDF",
      "Biblioteca de estudo em Markdown, organizada em livros, com busca",
      "Mapa mental e infográfico gerados a partir do resumo",
      "Conversa com a IA com base nas páginas da própria biblioteca",
      "Backup da biblioteca em um único arquivo",
    ],
    benefits: [
      "Menos tempo organizando materiais",
      "Facilidade para revisar conteúdos",
      "Conhecimento centralizado em uma biblioteca própria",
      "Melhor aproveitamento de aulas e materiais didáticos",
    ],
    availability: ["Windows e Linux", "Período de teste gratuito de 7 dias", "Assinatura mensal (valores na página do produto)"],
    project: {
      context: "Produto próprio da Falgrin, voltado a quem estuda com vídeo e PDF: concursos, pós-graduação, escola e treinamentos.",
      problem: "Estudar com vídeos e PDFs longos é lento: pausar, voltar, anotar e reorganizar o material consome mais tempo do que entender o conteúdo.",
      solution:
        "Um aplicativo desktop que baixa, transcreve, divide e resume o conteúdo, e entrega mapa mental, infográfico e uma biblioteca pesquisável.",
      stack: ["Aplicativo desktop: Electron, React e TypeScript", "Serviços locais com NestJS", "Site e API: JavaScript, PHP, Firebase e Stripe"],
      results: ["RESULTADOS_HOMELAB_DEFAULT"],
    },
    media: [
      {
        id: "nova-tarefa",
        label: "Do link ao resumo",
        image: "homelab/nova-tarefa.jpg",
        video: "/media/homelab/nova-tarefa.mp4",
        alt: "Tela do HomeLab criando uma tarefa: o link da aula é colado e o app baixa, transcreve e resume.",
      },
      {
        id: "mapa-mental",
        label: "Mapa mental",
        image: "homelab/mapa-mental.jpg",
        video: "/media/homelab/mapa-mental.mp4",
        alt: "Tela do HomeLab gerando um mapa mental a partir do resumo de uma página.",
      },
      {
        id: "infografico",
        label: "Infográfico",
        image: "homelab/infografico.jpg",
        video: "/media/homelab/infografico.mp4",
        alt: "Tela do HomeLab montando um infográfico a partir do resumo.",
      },
    ],
    icon: "homelab/icon.png",
    notice: { text: "Os resumos e demais resultados gerados por IA podem conter imprecisões.", href: "/aviso-ia/", label: "Aviso sobre inteligência artificial" },
    seo: {
      title: "HomeLab: transforme aulas e PDFs em conhecimento",
      description:
        "Plataforma desktop com inteligência artificial que transcreve vídeos e aulas, resume documentos PDF e organiza o conteúdo de estudo em uma biblioteca própria.",
    },
  },
  {
    slug: "mente-coletiva",
    name: "Mente Coletiva",
    category: "Saúde organizacional, gestão de riscos e tecnologia para empresas",
    status: "beta",
    statusLabel: "Versão beta",
    version: releasedVersion("mente-coletiva", "0.x.0"),
    accent: "#0AA652",
    headline: "Inteligência organizacional para ambientes de trabalho mais saudáveis.",
    description:
      "O Mente Coletiva é uma plataforma tecnológica desenvolvida para apoiar consultorias e empresas na avaliação de fatores psicossociais relacionados ao trabalho, na organização de informações e na elaboração de diagnósticos organizacionais alinhados às necessidades de gestão de riscos ocupacionais e à NR-1.",
    url: "MENTE_COLETIVA_URL_DEFAULT",
    ctaLabel: "Conheça o Mente Coletiva",
    features: [
      "Aplicação de questionários organizacionais",
      "Avaliação de fatores psicossociais relacionados ao trabalho",
      "Dashboards e indicadores",
      "Análise consolidada dos resultados",
      "Relatórios e diagnósticos organizacionais",
      "Histórico de avaliações",
      "Apoio à documentação e à gestão de informações relacionadas à NR-1",
    ],
    benefits: [
      "Centralização das informações",
      "Maior organização dos processos de avaliação",
      "Facilidade para interpretar resultados",
      "Apoio à tomada de decisões",
      "Suporte tecnológico para consultorias de SST e profissionais envolvidos na gestão de riscos",
    ],
    availability: ["Plataforma web", "Versão beta em evolução", "Um mês de teste gratuito com uma empresa (condições na página do produto)"],
    project: {
      context: "Produto próprio da Falgrin, voltado a consultorias de SST, psicólogos e empresas que acompanham fatores psicossociais no trabalho.",
      problem:
        "Questionários isolados, planilhas dispersas e relatórios desconectados dificultam enxergar o cenário e acompanhar as medidas preventivas.",
      solution:
        "Uma plataforma que reúne aplicação de questionários, indicadores, diagnósticos e histórico de avaliações em um só lugar, com perfis e permissões por usuário.",
      stack: ["Vue 3 e TypeScript", "NestJS e Node.js", "PostgreSQL e Prisma", "Firebase Authentication", "Docker"],
      results: ["RESULTADOS_MENTE_COLETIVA_DEFAULT"],
    },
    media: [
      {
        id: "pagina-inicial",
        label: "Página inicial (beta)",
        image: "mente-coletiva/landing-hero.png",
        alt: "Página inicial do Mente Coletiva, com a proposta da plataforma e uma representação ilustrativa do painel com dados fictícios.",
      },
    ],
    icon: "mente-coletiva/icon.png",
    notice: {
      text: "O Mente Coletiva oferece apoio tecnológico à avaliação e à gestão. Não substitui profissionais habilitados nem garante conformidade legal.",
      href: "/aviso-mente-coletiva/",
      label: "Leia o aviso específico",
    },
    seo: {
      title: "Mente Coletiva: tecnologia para avaliação de fatores psicossociais e NR-1",
      description:
        "Plataforma que apoia consultorias e empresas na avaliação de fatores psicossociais no trabalho, com questionários, indicadores, diagnósticos e histórico de avaliações.",
    },
  },
];

export const getProduct = (slug: Product["slug"]): Product => {
  const product = PRODUCTS.find((item) => item.slug === slug);
  if (!product) throw new Error(`Produto desconhecido: ${slug}`);
  return product;
};
