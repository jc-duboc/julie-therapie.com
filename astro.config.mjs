import { defineConfig, fontProviders } from "astro/config";
import mdx from "@astrojs/mdx";

// The site builds its own localized routes (src/i18n/routes.ts) because the URLs are translated.
export default defineConfig({
    site: "https://julie-therapie.com",
    trailingSlash: "always",
    server: { port: 4444 },
    devToolbar: { enabled: false },
    integrations: [mdx()],
    // Fonts are downloaded at build time and served from the site: visitors send no request to Google.
    fonts: [
        {
            provider: fontProviders.fontsource(),
            name: "Lora",
            cssVariable: "--font-serif",
            weights: [400, 600, 700],
            styles: ["normal", "italic"],
            fallbacks: ["Georgia", "serif"],
        },
        {
            provider: fontProviders.fontsource(),
            name: "Inter",
            cssVariable: "--font-sans",
            weights: [400, 500, 600, 700],
            styles: ["normal", "italic"],
            fallbacks: ["system-ui", "sans-serif"],
        },
    ],
});
