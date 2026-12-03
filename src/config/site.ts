import { COMPANY } from "./company.ts";

export const SITE = {
  name: COMPANY.brandName,
  locale: "pt-BR",
  language: "pt",
  tagline: "Software que coloca o seu negócio na frente.",
  description:
    "A Falgrin cria produtos digitais e projetos de engenharia de software e landing pages, com automações, integrações e IA ligada à rotina das empresas.",
  /** Texto alternativo da imagem de compartilhamento (public/og/og-default.png). */
  imageAlt: "Falgrin: Tecnologia com visão. Soluções com precisão. Falcão estilizado em branco e dourado sobre fundo escuro.",
  /** Cor da barra do navegador no celular. */
  themeColor: "#080808",
  titleTemplate: (page?: string) => (page ? `${page} | ${COMPANY.brandName}` : `${COMPANY.brandName}: ${COMPANY.brandSubtitle}`),
} as const;
