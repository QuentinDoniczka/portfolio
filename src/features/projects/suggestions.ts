import { getAllProjects, getThemeCounts } from "@/content/projects";
import { projectCountLabel } from "@/content/site";
import { THEME_COPY, themesByLabel } from "@/content/taxonomy";
import { projectHref, themeHref } from "@/lib/routes";
import { filterProjects } from "@/lib/search";
import type { Suggestion } from "@/lib/suggestions";
import { normalizeText } from "@/lib/text";

function themeSuggestions(): readonly Suggestion[] {
  const counts = getThemeCounts();

  return themesByLabel().map((theme) => ({
    id: `theme:${theme}`,
    kind: "theme",
    label: THEME_COPY[theme].label,
    hint: projectCountLabel(counts[theme]),
    href: themeHref(theme),
    terms: [...new Set([normalizeText(THEME_COPY[theme].label), theme])],
  }));
}

/** Stack entries and keywords collapse onto one row when they normalize the same ("C#" / "csharp"). */
function techSuggestions(excluded: ReadonlySet<string>): readonly Suggestion[] {
  const projects = getAllProjects();
  /** Normalized term → the spelling shown. Every stack label is walked before any keyword, so
   * "C#" wins over "csharp" whatever the order of the projects that own them. */
  const labels = new Map<string, string>();

  for (const terms of [
    projects.flatMap(({ meta }) => meta.stack),
    projects.flatMap(({ meta }) => meta.keywords),
  ]) {
    for (const term of terms) {
      const normalized = normalizeText(term);

      if (normalized.length === 0 || excluded.has(normalized) || labels.has(normalized)) {
        continue;
      }

      labels.set(normalized, term);
    }
  }

  // The row enumerates stack and keywords only, but its count comes from the matcher that
  // serves the destination — aliases widen the result page, so they have to widen the hint.
  return [...labels]
    .sort(([, a], [, b]) => a.localeCompare(b, "fr"))
    .map(([normalized, label]) => ({
      id: `tech:${normalized}`,
      kind: "tech" as const,
      label,
      hint: projectCountLabel(filterProjects(projects, { q: label }).length),
      href: `/work?q=${encodeURIComponent(label)}`,
      terms: [normalized],
    }));
}

function projectSuggestions(): readonly Suggestion[] {
  return getAllProjects().map(({ meta }) => ({
    id: `project:${meta.slug}`,
    kind: "project",
    label: meta.title,
    hint: String(meta.year),
    href: projectHref(meta.slug),
    terms: [...new Set([normalizeText(meta.title), normalizeText(meta.slug)])],
  }));
}

/**
 * The whole catalogue is handed to the search box as props: it is a few dozen short
 * rows, so matching stays client-side and instant instead of round-tripping per keystroke.
 */
export function getSearchSuggestions(): readonly Suggestion[] {
  const themes = themeSuggestions();
  const themeTerms = new Set(themes.flatMap((suggestion) => suggestion.terms));

  return [...themes, ...techSuggestions(themeTerms), ...projectSuggestions()];
}
