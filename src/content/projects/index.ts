import type { Project, Theme } from "@/lib/taxonomy";
import { project as carteAccesMassifsWordpress } from "@/content/projects/carte-acces-massifs-wordpress";
import { project as carteSupervisionTempsReel } from "@/content/projects/carte-supervision-temps-reel";
import { project as portfolioOmbrustudio } from "@/content/projects/portfolio-ombrustudio";
import { project as prototypeMobaUnity } from "@/content/projects/prototype-moba-unity";
import { project as refonteVisuelleMtbrabant } from "@/content/projects/refonte-visuelle-mtbrabant";
import { project as rogueliteAutoBattler2d } from "@/content/projects/roguelite-auto-battler-2d";
import { project as siteVitrineDameDestria } from "@/content/projects/site-vitrine-dame-destria";

const PROJECTS: readonly Project[] = [
  carteAccesMassifsWordpress,
  carteSupervisionTempsReel,
  portfolioOmbrustudio,
  prototypeMobaUnity,
  refonteVisuelleMtbrabant,
  rogueliteAutoBattler2d,
  siteVitrineDameDestria,
];

export function getAllProjects(): readonly Project[] {
  return [...PROJECTS].sort((a, b) => {
    if (a.meta.year !== b.meta.year) {
      return b.meta.year - a.meta.year;
    }

    return a.meta.title.localeCompare(b.meta.title, "fr");
  });
}

export function getProjectSlugs(): readonly string[] {
  return getAllProjects().map((project) => project.meta.slug);
}

export function getProjectBySlug(slug: string): Project | undefined {
  return PROJECTS.find((project) => project.meta.slug === slug);
}

export function getProjectsByTheme(theme: Theme): readonly Project[] {
  return getAllProjects().filter((project) => project.meta.themes.includes(theme));
}

/** One sort and one pass for the whole taxonomy, where `getProjectsByTheme` costs both per theme. */
export function groupProjectsByTheme(): Record<Theme, readonly Project[]> {
  const grouped: Record<Theme, Project[]> = { unity: [], dotnet: [], web: [], devops: [] };

  for (const project of getAllProjects()) {
    for (const theme of project.meta.themes) {
      grouped[theme].push(project);
    }
  }

  return grouped;
}

export function getThemeCounts(): Record<Theme, number> {
  const counts: Record<Theme, number> = { unity: 0, dotnet: 0, web: 0, devops: 0 };

  for (const project of PROJECTS) {
    for (const theme of project.meta.themes) {
      counts[theme] += 1;
    }
  }

  return counts;
}
