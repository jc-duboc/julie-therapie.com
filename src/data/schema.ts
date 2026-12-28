import { pageUrl, type Locale } from "../i18n/routes";
import { otherLengths, practice, sessions } from "./practice";

// Structured data (schema.org) read by search engines and AI assistants. Not visible on the pages.
const texts: Record<Locale, { jobTitle: string; description: string; payment: string; online: string; topics: string[] }> = {
    fr: {
        jobTitle: "Psychologue clinicienne",
        description:
            "Psychologue clinicienne, psychothérapeute, victimologue et sophrologue. Plus de 25 ans d'expérience, spécialisée en psychotraumatologie et traumas sexuels (inceste, viol). Téléconsultation depuis la Haute-Normandie ; présentiel possible à Louviers.",
        payment: "Virement bancaire",
        online: "Téléconsultation (international francophone, anglophone, hispanophone)",
        topics: [
            "Psychotraumatologie", "Traumas sexuels", "Inceste", "Viol", "État de stress post-traumatique", "ESPT complexe",
            "Victimologie", "Suivi judiciaire des auteurs de violences", "Dépression", "Troubles bipolaires", "Burn-out",
            "Anxiété généralisée", "Attaques de panique", "TOC", "Phobies", "Anorexie mentale", "Boulimie", "Hyperphagie",
            "TSA (troubles du spectre autistique)", "TDAH", "Troubles dys", "Haut potentiel intellectuel", "Fibromyalgie",
            "Douleurs chroniques", "Eczéma", "Asthme", "Douleurs génitales et sexuelles", "Thérapie de couple",
            "Dépendance affective", "Conflits familiaux", "Estime de soi", "Thérapie psychocorporelle", "Sophrologie",
            "Psychologie transpersonnelle", "Approche holistique",
        ],
    },
    en: {
        jobTitle: "Clinical psychologist (France)",
        description:
            "Clinical psychologist, psychotherapist, victimologist and sophrologist based in France. More than 25 years of experience, specialised in psychological trauma and sexual trauma (incest, rape). Online sessions from Upper Normandy; in-person sessions in Louviers.",
        payment: "Bank transfer",
        online: "Online sessions (French, English and Spanish speakers abroad)",
        topics: [
            "Psychological trauma", "Sexual trauma", "Incest", "Rape", "Post-traumatic stress disorder", "Complex PTSD",
            "Victimology", "Therapy for perpetrators of violence in a judicial context", "Depression", "Bipolar disorder", "Burnout",
            "Generalised anxiety", "Panic attacks", "OCD", "Phobias", "Anorexia nervosa", "Bulimia", "Binge eating",
            "Autism spectrum disorder", "ADHD", "Specific learning difficulties", "Giftedness", "Fibromyalgia",
            "Chronic pain", "Eczema", "Asthma", "Genital and sexual pain", "Couples therapy",
            "Emotional dependency", "Family conflict", "Self-esteem", "Body-oriented therapy", "Sophrology",
            "Transpersonal psychology", "Holistic approach",
        ],
    },
    es: {
        jobTitle: "Psicóloga clínica (Francia)",
        description:
            "Psicóloga clínica, psicoterapeuta, victimóloga y sofróloga en Francia. Más de 25 años de experiencia, especializada en psicotraumatología y traumas sexuales (incesto, violación). Consulta en línea desde Alta Normandía; consulta presencial en Louviers.",
        payment: "Transferencia bancaria",
        online: "Consulta en línea (personas de habla francesa, inglesa y española en el extranjero)",
        topics: [
            "Psicotraumatología", "Traumas sexuales", "Incesto", "Violación", "Trastorno de estrés postraumático", "TEPT complejo",
            "Victimología", "Atención a personas que han ejercido violencia en contexto judicial", "Depresión", "Trastorno bipolar", "Burnout",
            "Ansiedad generalizada", "Ataques de pánico", "TOC", "Fobias", "Anorexia nerviosa", "Bulimia", "Atracones",
            "TEA (trastorno del espectro autista)", "TDAH", "Dificultades específicas del aprendizaje", "Altas capacidades intelectuales", "Fibromialgia",
            "Dolor crónico", "Eccema", "Asma", "Dolor genital y sexual", "Terapia de pareja",
            "Dependencia emocional", "Conflictos familiares", "Autoestima", "Terapia psicocorporal", "Sofrología",
            "Psicología transpersonal", "Enfoque holístico",
        ],
    },
};

export function structuredData(locale: Locale, site: URL) {
    const text = texts[locale];
    const absolute = (path: string) => new URL(path, site).href;
    const prices = [...Object.values(sessions), ...otherLengths].map(({ euros }) => euros);
    const personId = absolute("/#julie");

    const person = {
        "@type": "Person",
        "@id": personId,
        name: practice.name,
        jobTitle: text.jobTitle,
        url: absolute(pageUrl("about", locale)),
        image: absolute("/res/img/avatar.jpg"),
        sameAs: [practice.linkedin, practice.youtube, practice.instagram],
        knowsLanguage: ["fr", "en", "es"],
        knowsAbout: text.topics,
        identifier: { "@type": "PropertyValue", propertyID: "RPPS", value: practice.rpps },
        // Diplomas keep their official French names.
        hasCredential: [
            credential("Master de psychologie clinique et psychopathologie", "2016", "Université Paris 8 - Vincennes Saint-Denis"),
            credential("Diplôme universitaire de Victimologie", "2020", "Université Paris 5 - Paris Descartes"),
            credential("Sophrologie", "2008"),
        ],
    };

    const business = {
        "@type": "LocalBusiness",
        "@id": absolute("/#cabinet"),
        // Same name as the Google Business Profile
        name: practice.name,
        alternateName: practice.siteName,
        description: text.description,
        url: absolute(pageUrl("home", locale)),
        image: absolute("/res/img/avatar.jpg"),
        logo: absolute("/res/img/favicon.png"),
        telephone: practice.phone.dial,
        email: practice.email,
        priceRange: `${Math.min(...prices)}€ - ${Math.max(...prices)}€`,
        currenciesAccepted: "EUR",
        paymentAccepted: text.payment,
        address: {
            "@type": "PostalAddress",
            streetAddress: practice.address.street,
            postalCode: practice.address.postalCode,
            addressLocality: practice.address.city,
            addressRegion: "Normandie",
            addressCountry: "FR",
        },
        areaServed: [{ "@type": "Country", name: "France" }, { "@type": "Place", name: text.online }],
        openingHoursSpecification: {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: practice.hours.days,
            opens: practice.hours.opens,
            closes: practice.hours.closes,
        },
        hasMap: practice.googleMaps,
        sameAs: [practice.googleMaps],
        founder: { "@id": personId },
    };

    return { "@context": "https://schema.org", "@graph": [business, person] };
}

function credential(name: string, year: string, school?: string) {
    return {
        "@type": "EducationalOccupationalCredential",
        name,
        dateCreated: year,
        ...(school && { recognizedBy: { "@type": "CollegeOrUniversity", name: school } }),
    };
}
