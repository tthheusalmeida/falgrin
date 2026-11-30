/**
 * Produtos próprios. Cada um é independente (marca, cor e página própria), mas pertence ao mesmo ecossistema.
 * Nada aqui promete o que o produto ainda não faz: o que estiver pendente fica como `*_DEFAULT`.
 */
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
  /** Cor de destaque do produto (a identidade da Falgrin continua dourada). */
  accent: string;
  headline: string;
  description: string;
  /** Site próprio do produto: o botão da home leva para lá (`*_URL_DEFAULT` enquanto não existir). */
  url: string;
  ctaLabel: string;
  /** Quatro destaques curtos; o detalhe fica no site do produto. */
  features: readonly string[];
  media: readonly ProductMedia[];
  icon: string;
  notice?: { text: string; href: string; label: string };
}

export const PRODUCTS: readonly Product[] = [
  {
    slug: "homelab",
    name: "HomeLab",
    category: "Educação e produtividade com IA",
    status: "launching",
    statusLabel: "Lançamento em breve",
    accent: "#22D3EE",
    headline: "Transforme conteúdo em conhecimento.",
    description:
      "Aplicativo desktop que usa inteligência artificial para transformar vídeos, aulas e PDFs em resumos e uma biblioteca de estudo organizada.",
    url: "HOMELAB_URL_DEFAULT",
    ctaLabel: "Conheça o HomeLab",
    features: [
      "Transcrição de aulas, feita no seu computador",
      "Resumos com IA e processamento de PDFs",
      "Mapa mental e infográfico a partir do resumo",
      "Biblioteca de estudo com busca",
    ],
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
  },
  {
    slug: "mente-coletiva",
    name: "Mente Coletiva",
    category: "Saúde organizacional e gestão de riscos",
    status: "beta",
    statusLabel: "Versão beta",
    accent: "#0AA652",
    headline: "Ambientes de trabalho mais saudáveis, com dados.",
    description:
      "Plataforma que apoia consultorias e empresas na avaliação de fatores psicossociais no trabalho e na gestão de riscos ocupacionais (NR-1).",
    url: "MENTE_COLETIVA_URL_DEFAULT",
    ctaLabel: "Conheça o Mente Coletiva",
    features: [
      "Questionários organizacionais",
      "Dashboards e indicadores",
      "Relatórios e diagnósticos",
      "Histórico de avaliações",
    ],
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
  },
];

export const getProduct = (slug: Product["slug"]): Product => {
  const product = PRODUCTS.find((item) => item.slug === slug);
  if (!product) throw new Error(`Produto desconhecido: ${slug}`);
  return product;
};
