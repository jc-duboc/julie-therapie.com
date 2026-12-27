import type { APIRoute } from "astro";
import { defaultLocale, locales, pageIds, pageUrl } from "../i18n/routes";

// Written here because the official sitemap plugin cannot pair pages whose addresses are translated.
export const GET: APIRoute = ({ site }) => {
    const absolute = (path: string) => new URL(path, site).href;
    const entries = pageIds.flatMap((page) => {
        const alternates = [...locales, "x-default" as const]
            .map((language) => {
                const address = absolute(pageUrl(page, language === "x-default" ? defaultLocale : language));
                return `<xhtml:link rel="alternate" hreflang="${language}" href="${address}"/>`;
            })
            .join("");
        return locales.map((locale) => `<url><loc>${absolute(pageUrl(page, locale))}</loc>${alternates}</url>`);
    });
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join("\n")}
</urlset>
`;
    return new Response(xml, { headers: { "Content-Type": "application/xml" } });
};
