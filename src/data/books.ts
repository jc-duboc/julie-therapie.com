import type { Localized } from "../i18n/routes";

interface Book {
    title: string;
    subtitle: string;
    image: string;
    year: number;
    pages: number;
    publisher: Localized;
    url: string;
    category: Localized;
    description: Localized;
}

// Most recent first. Titles and subtitles stay in French: the books exist only in French.
export const books: Book[] = [
    {
        title: "À l’enfant",
        subtitle: "Pour une bientraitance éducative",
        image: "/res/img/livres/a-l-enfant.jpg",
        year: 2022,
        pages: 50,
        publisher: { fr: "Auto-édition", en: "Self-published", es: "Autoedición" },
        url: "https://www.amazon.fr/dp/B0BNTZ6PCP",
        category: { fr: "Parentalité & éducation", en: "Parenting & education", es: "Crianza y educación" },
        description: {
            fr: "Un texte court accompagné de photographies, en hommage à l’enfance – celle que nous avons été, celle que nous avons eue, celle qui demeure en nous. Un plaidoyer pour la bientraitance éducative et un rappel de l’impact des violences faites aux enfants.",
            en: "A short text with photographs, in tribute to childhood: the child we were, the childhood we had, the child who lives on in us. A plea for raising children with kindness and respect, and a reminder of the impact of violence against children.",
            es: "Un texto breve acompañado de fotografías, en homenaje a la infancia: el niño que fuimos, la infancia que tuvimos y el niño que sigue en nosotros. Un alegato a favor del buen trato en la educación y un recordatorio del impacto de la violencia contra los niños.",
        },
    },
    {
        title: "Incestée",
        subtitle: "Le combat d’une victime",
        image: "/res/img/livres/incestee.jpg",
        year: 2021,
        pages: 296,
        publisher: { fr: "Bookelis", en: "Bookelis", es: "Bookelis" },
        url: "https://www.amazon.fr/dp/2957666707",
        category: { fr: "Trauma & inceste", en: "Trauma & incest", es: "Trauma e incesto" },
        description: {
            fr: "Témoignage et analyse clinique d’un parcours de victime d’inceste. Avec son regard de psychologue, Julie y propose des outils thérapeutiques pour les personnes négligées, maltraitées ou abusées dans leur enfance. Préface de Gérard Lopez.",
            en: "A personal account of experiencing incest, accompanied by a clinical analysis. From her perspective as a psychologist, Julie offers therapeutic tools for people who were neglected, mistreated or abused as children. Foreword by Gérard Lopez.",
            es: "Testimonio y análisis clínico del recorrido de una víctima de incesto. Desde su mirada de psicóloga, Julie propone herramientas terapéuticas para las personas que sufrieron negligencia, maltrato o abusos en la infancia. Prólogo de Gérard Lopez.",
        },
    },
];
