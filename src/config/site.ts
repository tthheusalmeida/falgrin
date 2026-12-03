import { COMPANY } from "./company.ts";

export const SITE = {
  name: COMPANY.brandName,
  locale: "pt-BR",
  language: "pt",
  tagline: "Software feito com calma, entregue com firmeza.",
  description:
    "A Falgrin desenvolve produtos digitais, inteligência artificial aplicada e soluções tecnológicas sob medida: engenharia de software, automação e consultoria.",
  /** Cor da barra do navegador no celular. */
  themeColor: "#080808",
  titleTemplate: (page?: string) => (page ? `${page} | ${COMPANY.brandName}` : `${COMPANY.brandName}: tecnologia com visão, soluções com precisão`),
} as const;
