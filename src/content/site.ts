import type { NavItem } from "@/lib/nav";
import type { SuggestionKind } from "@/lib/suggestions";

export const SITE_NAME = "Ombrustudio";

export const SITE_TAGLINE = "Studio de développement Unity, .NET et web";

export const SITE_DESCRIPTION =
  "Ombrustudio conçoit des jeux Unity, des applications .NET et des interfaces web. Parcourez les réalisations du studio par thème ou par recherche.";

export const CONTACT_EMAIL = "contact@ombrustudio.com";

export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "Accueil" },
  { href: "/a-propos", label: "À propos" },
  { href: "/contact", label: "Contact" },
];

export const LEGAL_LINKS: readonly NavItem[] = [
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/conditions-generales", label: "Conditions générales" },
];

type SocialLink = {
  href: string;
  label: string;
};

export const SOCIAL_LINKS: readonly SocialLink[] = [
  { href: "https://github.com/ombrustudio", label: "GitHub" },
  { href: "https://www.linkedin.com/company/ombrustudio", label: "LinkedIn" },
];

export const ABOUT_PARAGRAPHS: readonly string[] = [
  "Ombrustudio est un studio de développement indépendant qui construit des jeux, des applications et des outils sur mesure. A COMPLETER : présentation du studio, de son histoire et de sa manière de travailler.",
  "Chaque projet part d'un cadrage court, puis avance par itérations livrables. A COMPLETER : méthode de travail, rythme des livraisons et modalités de collaboration.",
  "Les technologies principales sont Unity, .NET et le web moderne, avec une attention constante portée à la qualité et à l'automatisation. A COMPLETER : compétences détaillées et références.",
];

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
  socialNavLabel: "Réseaux sociaux",
  legalNavLabel: "Informations légales",
};

export const DRAWER_COPY = {
  trigger: "Menu",
  themesNavLabel: "Réalisations par thème",
  pagesNavLabel: "Pages du site",
  emptyTheme: "Bientôt",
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
