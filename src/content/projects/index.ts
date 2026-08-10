import type { Project, Theme } from "@/lib/taxonomy";
import { project as projetAppDotnetMaui } from "@/content/projects/projet-app-dotnet-maui";
import { project as projetJeuUnity } from "@/content/projects/projet-jeu-unity";

const PROJECTS: readonly Project[] = [projetJeuUnity, projetAppDotnetMaui];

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

export function getThemeCounts(): Record<Theme, number> {
  const counts: Record<Theme, number> = { unity: 0, dotnet: 0, web: 0, devops: 0 };

  for (const project of PROJECTS) {
    for (const theme of project.meta.themes) {
      counts[theme] += 1;
    }
  }

  return counts;
}
