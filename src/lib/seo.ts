/** Dados estruturados (schema.org) montados sem DOM, para ficarem testáveis. */
type Json = Record<string, unknown>;

export function webSiteSchema(name: string, url: string, language: string): Json {
  return { "@context": "https://schema.org", "@type": "WebSite", name, url, inLanguage: language };
}

export function faqPageSchema(items: readonly { question: string; answer: string }[]): Json | null {
  if (items.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function breadcrumbSchema(trail: readonly { name: string; url: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((step, index) => ({ "@type": "ListItem", position: index + 1, name: step.name, item: step.url })),
  };
}

/** Serializa para dentro de <script>: escapa `<` para o texto nunca fechar a tag. */
export function serializeSchema(data: Json): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
