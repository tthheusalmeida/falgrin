/**
 * Plugin remark: troca `{{token}}` nos textos legais (Markdown) pelos dados de src/config/company.ts.
 * Assim os documentos nunca repetem razão social, CNPJ ou e-mails: mudou o dado, mudam todos os textos.
 */
import { COMPANY, CONTACT } from "../src/config/company.ts";

const TOKENS = {
  brandName: COMPANY.brandName,
  brandFullName: COMPANY.brandFullName,
  legalName: COMPANY.legalName,
  tradeName: COMPANY.tradeName,
  cnpj: COMPANY.cnpj,
  address: COMPANY.address,
  jurisdiction: COMPANY.jurisdiction,
  dataOfficer: COMPANY.dataOfficer,
  privacyEmail: CONTACT.privacyEmail,
  commercialEmail: CONTACT.commercialEmail,
  whatsapp: CONTACT.whatsappDisplay,
};

const PATTERN = /\{\{(\w+)\}\}/g;

function replace(text) {
  return text.replace(PATTERN, (match, key) => {
    if (!(key in TOKENS)) throw new Error(`Token desconhecido em texto legal: ${match}`);
    return TOKENS[key];
  });
}

function walk(node) {
  if (typeof node.value === "string" && (node.type === "text" || node.type === "inlineCode")) node.value = replace(node.value);
  if (node.type === "link" && typeof node.url === "string") node.url = replace(node.url);
  node.children?.forEach(walk);
}

export default function remarkCompanyTokens() {
  return (tree) => walk(tree);
}
