import { PRODUCTS } from "./products.ts";
import { SERVICES } from "./services.ts";
import { productAnchor, serviceAnchor } from "../lib/anchors.ts";

export interface NavItem {
  label: string;
  href: string;
  /** Id da seção na home, usado pelo realce do item ativo ao rolar. */
  section?: string;
  /** Submenu aberto ao passar o mouse ou focar: leva direto a cada item da seção. */
  children?: readonly { label: string; hint?: string; href: string }[];
}

export const MAIN_NAV: readonly NavItem[] = [
  { label: "Início", href: "/#inicio", section: "inicio" },
  { label: "Sobre nós", href: "/#sobre", section: "sobre" },
  {
    label: "Produtos",
    href: "/#produtos",
    section: "produtos",
    children: PRODUCTS.map((product) => ({ label: product.name, hint: product.category, href: `/#${productAnchor(product.slug)}` })),
  },
  {
    label: "Serviços",
    href: "/#servicos",
    section: "servicos",
    children: SERVICES.map((service) => ({ label: service.title, href: `/#${serviceAnchor(service.id)}` })),
  },
  { label: "Metodologia", href: "/#metodologia", section: "metodologia" },
  { label: "Contato", href: "/#contato", section: "contato" },
];

export const HEADER_CTA = { label: "Vamos conversar", href: "/#contato" } as const;

export const FOOTER_LEGAL: readonly NavItem[] = [
  { label: "Política de Privacidade", href: "/privacidade/" },
  { label: "Política de Cookies", href: "/cookies/" },
  { label: "Termos de Uso", href: "/termos/" },
  { label: "Termos de Serviço dos produtos", href: "/termos-de-servico/" },
  { label: "Aviso sobre inteligência artificial", href: "/aviso-ia/" },
  { label: "Aviso do Mente Coletiva", href: "/aviso-mente-coletiva/" },
  { label: "Propriedade intelectual", href: "/propriedade-intelectual/" },
];
