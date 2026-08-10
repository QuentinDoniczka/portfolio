import type { Project, ProjectMeta } from "@/lib/taxonomy";

/** Looked up before punctuation is stripped, otherwise "c#" would collapse to "c". */
const TERM_ALIASES: Readonly<Record<string, string>> = {
  "c#": "csharp",
  ".net": "dotnet",
  "asp.net": "aspnet",
  ef: "efcore",
  "ci/cd": "ci",
};

const DIACRITICS = /\p{Diacritic}/gu;
const NON_ALPHANUMERIC = /[^a-z0-9]/g;
const WHITESPACE = /\s+/;

function normalizeWord(word: string): string {
  const deaccented = word.toLowerCase().normalize("NFD").replace(DIACRITICS, "");

  if (Object.hasOwn(TERM_ALIASES, deaccented)) {
    return TERM_ALIASES[deaccented];
  }

  return deaccented.replace(NON_ALPHANUMERIC, "");
}

function normalizeText(text: string): string {
  return text
    .split(WHITESPACE)
    .map(normalizeWord)
    .filter((word) => word.length > 0)
    .join(" ");
}

function buildSearchIndex(meta: ProjectMeta): string {
  return normalizeText(
    [
      meta.title,
      meta.summary,
      meta.role,
      ...meta.themes,
      ...meta.stack,
      ...meta.keywords,
    ].join(" "),
  );
}

function matchesQuery(meta: ProjectMeta, query: string): boolean {
  const tokens = normalizeText(query)
    .split(WHITESPACE)
    .filter((token) => token.length > 0);

  if (tokens.length === 0) {
    return true;
  }

  const index = buildSearchIndex(meta);

  return tokens.every((token) => index.includes(token));
}

type ProjectFilters = {
  q?: string;
};

export function filterProjects(
  projects: readonly Project[],
  filters: ProjectFilters,
): readonly Project[] {
  const { q } = filters;

  if (q === undefined) {
    return projects;
  }

  return projects.filter((project) => matchesQuery(project.meta, q));
}
