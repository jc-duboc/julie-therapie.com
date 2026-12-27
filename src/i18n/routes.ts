export const locales = ["fr", "en", "es"] as const;
export type Locale = (typeof locales)[number];
export type Localized = Record<Locale, string>;

export const defaultLocale: Locale = "fr";

// Page id (= name of the .mdx file) -> address of the page in each language.
const slugs = {
    home: { fr: "", en: "", es: "" },
    problems: { fr: "problemes-traites", en: "areas-of-practice", es: "problemas-tratados" },
    consultations: { fr: "consultations", en: "sessions-and-fees", es: "consultas-y-tarifas" },
    booking: { fr: "prise-de-rdv", en: "book-an-appointment", es: "pedir-cita" },
    about: { fr: "a-propos", en: "about", es: "sobre-mi" },
    resources: { fr: "ressources", en: "resources", es: "recursos" },
    books: { fr: "ressources/livres", en: "resources/books", es: "recursos/libros" },
    videos: { fr: "ressources/videos", en: "resources/videos", es: "recursos/videos" },
    tools: { fr: "ressources/outils", en: "resources/tools", es: "recursos/herramientas" },
    legal: { fr: "mentions-legales", en: "legal-notice", es: "aviso-legal" },
} satisfies Record<string, Localized>;

export type PageId = keyof typeof slugs;

// Pages that are written but not published: they are not built, and a link to one of them stops the build.
const hiddenPages: PageId[] = ["tools"];
export const pageIds = (Object.keys(slugs) as PageId[]).filter((id) => !hiddenPages.includes(id));

export function pageUrl(id: PageId, locale: Locale): string {
    if (!pageIds.includes(id)) throw new Error(`Unknown or hidden page "${id}". Published pages: ${pageIds.join(", ")}`);
    const segments = [locale === defaultLocale ? "" : locale, slugs[id][locale]].filter(Boolean);
    return segments.length ? `/${segments.join("/")}/` : "/";
}

export function localeOf(url: URL): Locale {
    return locales.find((locale) => url.pathname.startsWith(`/${locale}/`)) ?? defaultLocale;
}
