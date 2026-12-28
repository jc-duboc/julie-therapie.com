import type { Locale, Localized } from "../i18n/routes";

// Facts about the practice. They are written once here and shown in every language.
export const practice = {
    name: "Julie-Christine Duboc",
    siteName: "Julie Thérapie",
    // Company number, establishment number and address: https://annuaire-entreprises.data.gouv.fr/entreprise/414020172
    siren: "414 020 172",
    siret: "414 020 172 00063",
    // The public register lists this number for both titles, psychologue and psychothérapeute: https://annuaire.esante.gouv.fr
    // It replaced the ADELI number in 2024.
    rpps: "10009226225",
    address: { street: "4 route de la Haye-le-Comte, Pavillon 3", postalCode: "27400", city: "Louviers" },
    phone: { national: "07 69 97 05 80", international: "+33 7 69 97 05 80", dial: "+33769970580" },
    email: "juliechristineduboc@gmail.com",
    linkedin: "https://www.linkedin.com/in/julie-christine-duboc-9b894a328/",
    youtube: "https://www.youtube.com/@juliechristineduboc",
    instagram: "https://www.instagram.com/juliechristineduboc/",
    // Google Business Profile
    googleMaps: "https://www.google.com/maps?cid=2147540158884102335",
    repository: "https://github.com/jc-duboc/julie-therapie.com",
    // Change the text and the values below it together: search engines read the values.
    hours: {
        text: {
            fr: "du lundi au samedi, de 9h à 21h",
            en: "Monday to Saturday, 9 am to 9 pm (French time)",
            es: "de lunes a sábado, de 9:00 a 21:00 (hora de Francia)",
        },
        days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        opens: "09:00",
        closes: "21:00",
    },
};

// Length and price of each type of session: used by the price table and the session cards.
export const sessions = {
    verbal: {
        minutes: 40,
        euros: 50,
        name: {
            fr: "Psychothérapie classique (verbale)",
            en: "Talking therapy",
            es: "Psicoterapia clásica (verbal)",
        },
    },
    body: {
        minutes: 40,
        euros: 50,
        name: { fr: "Thérapie psychocorporelle", en: "Body-oriented therapy", es: "Terapia psicocorporal" },
    },
    combined: {
        minutes: 90,
        euros: 90,
        name: {
            fr: "Séance mixte (verbale + corporelle)",
            en: "Combined session (talking therapy + body-oriented therapy)",
            es: "Sesión combinada (verbal + corporal)",
        },
    },
    couple: {
        minutes: 90,
        euros: 90,
        name: { fr: "Thérapie de couple", en: "Couples therapy", es: "Terapia de pareja" },
    },
} satisfies Record<string, { minutes: number; euros: number; name: Localized }>;

export type SessionId = keyof typeof sessions;

// Other lengths on offer, shown in their own table.
export const otherLengths = [
    { minutes: 30, euros: 40 },
    { minutes: 50, euros: 60 },
    { minutes: 60, euros: 70 },
    { minutes: 75, euros: 80 },
];

export function formatPrice(euros: number, locale: Locale): string {
    const region = { fr: "fr-FR", en: "en-GB", es: "es-ES" }[locale];
    return new Intl.NumberFormat(region, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(euros);
}

export function formatDuration(minutes: number, locale: Locale): string {
    if (minutes < 60) return `${minutes} min`;
    const [hours, rest] = [Math.floor(minutes / 60), minutes % 60];
    if (locale === "fr") return rest ? `${hours}h${rest}` : `${hours}h`;
    return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

export function phoneFor(locale: Locale): string {
    return locale === "fr" ? practice.phone.national : practice.phone.international;
}
