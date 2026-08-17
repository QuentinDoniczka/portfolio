import type { NavItem } from "@/lib/nav";
import type { SuggestionKind } from "@/lib/suggestions";

export const SITE_NAME = "Ombrustudio";

export const SITE_TAGLINE = "Studio de développement web, C# et Unity";

export const SITE_DESCRIPTION =
  "Ombrustudio conçoit des sites et des applications web accessibles, et développe en C# sous Unity. Parcourez les réalisations du studio par thème ou par recherche.";

export const CONTACT_EMAIL = "ombrustudio@gmail.com";

export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "Accueil" },
  { href: "/a-propos", label: "À propos" },
  { href: "/contact", label: "Contact" },
];

export const LEGAL_LINKS: readonly NavItem[] = [
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/conditions-generales", label: "Conditions générales" },
];

export const ABOUT_PARAGRAPHS: readonly string[] = [
  "Ombrustudio est un studio de développement indépendant basé à Strasbourg, en région Grand Est : une entreprise individuelle en micro-entreprise, immatriculée en 2026. Derrière, un interlocuteur unique et disponible à plein temps, Quentin Doniczka — master en management et ingénierie informatique obtenu en 2026, et trois ans d'alternance chez Siemens, de 2023 à 2026, comme développeur full-stack IoT et Cloud sur des applications web connectées soumises à de fortes exigences de sécurité, de fiabilité et de qualité logicielle.",
  "La méthode tient en peu de choses. Un cadrage court d'abord, pour savoir ce qui sera livré et à qui. Ensuite un avancement par itérations livrables, avec un environnement de recette accessible en continu : le projet se regarde et se corrige en cours de route, jamais à la fin. Chaque évolution passe par des tests automatisés et des contrôles d'accessibilité, et chaque mise en ligne est réversible — revenir à la version précédente doit rester l'affaire de quelques minutes, pas d'un chantier.",
  "Les engagements sont assumés et vérifiables : des technologies libres, le code source remis au client, aucune dépendance à une plateforme propriétaire, une réversibilité totale et un hébergement en France. L'accessibilité y est traitée comme un critère bloquant plutôt que comme une finition : un écran qui ne se parcourt pas au clavier ou dont le contraste échoue n'est pas livré, quel que soit son rendu.",
];

type ContactCopy = {
  lead: string;
  paragraphs: readonly string[];
  briefIntro: string;
  briefItems: readonly string[];
};

export const CONTACT_COPY: ContactCopy = {
  lead: "Une idée de projet ou une question ? Écrivez directement par e-mail.",
  paragraphs: [
    "Pas de formulaire de contact ici, et c'est un choix : le site est statique, sans back-end ni base de données, donc rien de ce qu'un visiteur y saisirait n'est stocké ni transmis à un tiers. L'e-mail reste le seul canal.",
    "Réponse sous deux jours ouvrés, par l'interlocuteur qui réalise ensuite le projet, disponible à plein temps. Basé à Strasbourg, en région Grand Est : réunions possibles sur place dans la région, à distance partout ailleurs.",
  ],
  briefIntro: "Pour gagner un aller-retour, un premier message gagne à préciser :",
  briefItems: [
    "la nature du projet ;",
    "l'échéance visée ;",
    "le cadre budgétaire, s'il est déjà fixé.",
  ],
};

export const SEARCH_COPY = {
  label: "Rechercher un projet",
  placeholder: "unity",
  submit: "Rechercher",
  /** Spells out the gesture expected of a recruiter landing on the page: type the profile sought. */
  invitation:
    "Vous cherchez un profil précis ? Tapez-le : « devops », « unity », « .net », « docker »…",
  noSuggestions: "Aucune suggestion — appuyez sur Entrée pour lancer la recherche.",
};

export const SUGGESTION_KIND_LABELS: Record<SuggestionKind, string> = {
  theme: "Thème",
  tech: "Techno",
  project: "Projet",
};

export const LAYOUT_COPY = {
  skipToContent: "Aller au contenu principal",
  legalNavLabel: "Informations légales",
};

export const DRAWER_COPY = {
  trigger: "Menu",
  themesNavLabel: "Réalisations par thème",
  pagesNavLabel: "Pages du site",
  emptyTheme: "Bientôt",
};

export const BACK_TO_HOME_LABEL = "Retour à l'accueil";

export const NOT_FOUND_COPY = {
  heading: "Page introuvable",
  message: "La page demandée n'existe pas ou a été déplacée.",
  seeWork: "Voir les réalisations",
};

export const NO_SEARCH_RESULTS_MESSAGE = "Aucun projet ne correspond à cette recherche.";

export function projectCountLabel(count: number): string {
  return `${count} projet${count > 1 ? "s" : ""}`;
}

/**
 * Mirrors the config exports of app/opengraph-image.tsx, which reads this object back.
 * `url` is the route that file convention generates: moving or renaming
 * `src/app/opengraph-image.tsx` silently turns this into a 404 in every page's og:image.
 */
export const OG_IMAGE = {
  url: "/opengraph-image",
  alt: SITE_NAME,
  width: 1200,
  height: 630,
};

/**
 * Metadata is only shallowly merged: a page that declares `openGraph` replaces the
 * root layout's object wholesale, including the image injected by the file convention.
 * Every page-level `openGraph` must therefore spread this base.
 */
export const OPEN_GRAPH_BASE = {
  siteName: SITE_NAME,
  locale: "fr_FR",
  images: [OG_IMAGE],
};
