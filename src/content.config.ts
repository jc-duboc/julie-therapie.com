import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const pages = defineCollection({
    loader: glob({ pattern: "{fr,en,es}/*.mdx", base: "./src/content/pages" }),
    schema: z.strictObject({
        title: z.string(),
        subtitle: z.string().optional(),
        // Text of the browser tab and search results, when it differs from the title.
        browserTitle: z.string().optional(),
        // Summary shown by search engines.
        description: z.string(),
        // EN and ES only: fingerprint of the French page it translates (see scripts/check-translations.mjs).
        source: z.string().optional(),
    }),
});

export const collections = { pages };
