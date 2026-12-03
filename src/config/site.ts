import { COMPANY } from "./company.ts";

export const SITE = {
  name: COMPANY.brandName,
  locale: "pt-BR",
  language: "pt",
  tagline: "Software que coloca o seu negócio na frente.",
  description:
    "A Falgrin desenvolve produtos digitais, inteligência artificial aplicada e soluções tecnológicas sob medida: engenharia de software, automação e consultoria.",
  /** Cor da barra do navegador no celular. */
  themeColor: "#080808",
  titleTemplate: (page?: string) => (page ? `${page} | ${COMPANY.brandName}` : `${COMPANY.brandName}: ${COMPANY.brandSubtitle.toLowerCase()}`),
} as const;
