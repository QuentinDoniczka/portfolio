import { THEMES, type Theme } from "@/lib/taxonomy";

type ThemeCopy = {
  label: string;
  heading: string;
  description: string;
};

export const THEME_COPY: Record<Theme, ThemeCopy> = {
  unity: {
    label: "Unity",
    heading: "Projets Unity",
    description:
      "Jeux et expériences interactives développés avec Unity : gameplay, rendu, animation et outils d'édition.",
  },
  dotnet: {
    label: ".NET",
    heading: "Projets .NET",
    description:
      "Applications et services bâtis sur l'écosystème .NET : C#, MAUI, ASP.NET Core et accès aux données.",
  },
  web: {
    label: "Web",
    heading: "Projets web",
    description:
      "Interfaces et API web : rendu côté serveur, intégration responsive, accessibilité et performances.",
  },
  devops: {
    label: "DevOps",
    heading: "Projets DevOps",
    description:
      "Automatisation de la chaîne de livraison : intégration continue, conteneurs, tests et déploiements reproductibles.",
  },
};

/** Alphabetical by displayed label, not by slug: the menu is read, not queried. */
export function themesByLabel(): readonly Theme[] {
  return [...THEMES].sort((a, b) =>
    THEME_COPY[a].label.localeCompare(THEME_COPY[b].label, "fr"),
  );
}
