/**
 * Identidade e canais da empresa: ÚNICO lugar com esses dados.
 * Tudo que termina em `_DEFAULT` é pendência: troque quando a empresa existir
 * (`npm run company:check` lista o que falta e o deploy não deve seguir com isso).
 */
export const COMPANY = {
  /** Marca exibida no site. */
  brandName: "Falgrin",
  brandFullName: "Falgrin",
  /** Subtítulo da marca, exibido sob o nome no logotipo e na abertura. */
  brandSubtitle: "Tecnologia e Inovação",
  legalName: "RAZAO_SOCIAL_DEFAULT",
  tradeName: "NOME_FANTASIA_DEFAULT",
  cnpj: "CNPJ_DEFAULT",
  address: "ENDERECO_DEFAULT",
  /** Foro da cláusula de legislação aplicável (definir com orientação jurídica). */
  jurisdiction: "FORO_DEFAULT",
  /** Encarregado de dados (LGPD, art. 41): nome e canal. */
  dataOfficer: "ENCARREGADO_DEFAULT",
  foundedYear: 2026,
} as const;

export const CONTACT = {
  /** Provisório: trocar pelo e-mail da empresa quando existir. */
  commercialEmail: "dev.almeida.matheus@gmail.com",
  privacyEmail: "dev.almeida.matheus@gmail.com",
  /** Só dígitos, com país e DDD (usado em wa.me). */
  whatsapp: "5538999460104",
  whatsappDisplay: "(38) 99946-0104",
  whatsappGreeting: "Olá! Vim pelo site da Falgrin e gostaria de conversar sobre um projeto.",
} as const;

/** Redes oficiais. Só aparecem no rodapé as que já tiverem endereço definido. */
export const SOCIAL = {
  linkedin: "LINKEDIN_EMPRESA_URL_DEFAULT",
  instagram: "INSTAGRAM_URL_DEFAULT",
  github: "https://github.com/tthheusalmeida",
} as const;
