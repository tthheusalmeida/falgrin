import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/** Documentos legais em Markdown (src/content/legal/<slug>.md). O slug do arquivo vira a URL. */
const legal = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/legal" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    /** Data da última revisão do texto (AAAA-MM-DD). */
    updated: z.string(),
  }),
});

export const collections = { legal };
