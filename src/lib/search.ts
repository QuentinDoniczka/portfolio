import type { Project, ProjectMeta } from "@/lib/taxonomy";
import { scoreTerm } from "@/lib/fuzzy";
import { normalizeTokens } from "@/lib/text";

/** A repeated `?q=` yields an array; a blank one is the same as no query at all. */
export function firstSearchParam(
  value: string | string[] | undefined,
): string | undefined {
  const first = Array.isArray(value) ? value[0] : value;
  const trimmed = first?.trim();

  return trimmed !== undefined && trimmed.length > 0 ? trimmed : undefined;
}

function buildSearchIndex(meta: ProjectMeta): readonly string[] {
  return normalizeTokens(
    [
      meta.title,
      meta.summary,
      meta.role,
      ...meta.themes,
      ...meta.stack,
      ...meta.keywords,
      ...(meta.aliases ?? []),
    ].join(" "),
  );
}

function matchesQuery(meta: ProjectMeta, query: string): boolean {
  const tokens = normalizeTokens(query);

  if (tokens.length === 0) {
    return true;
  }

  const index = buildSearchIndex(meta);

  // Same tolerance as the suggestion list: a recruiter who mistyped "devpos" in the
  // input still lands on results after pressing Enter.
  return tokens.every((token) => index.some((word) => scoreTerm(word, token) !== null));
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
