import { getAllProjects, getThemeCounts } from "@/content/projects";
import { projectCountLabel } from "@/content/site";
import { THEME_COPY, themesByLabel } from "@/content/taxonomy";
import { projectHref, themeHref } from "@/lib/routes";
import type { Suggestion } from "@/lib/suggestions";
import { normalizeText } from "@/lib/text";

type TechEntry = {
  /** First spelling met while walking the projects — stack labels ("C#") come before keywords ("csharp"). */
  label: string;
  projectCount: number;
};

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
  const entries = new Map<string, TechEntry>();

  for (const { meta } of getAllProjects()) {
    const countedForThisProject = new Set<string>();

    for (const term of [...meta.stack, ...meta.keywords]) {
      const normalized = normalizeText(term);

      if (normalized.length === 0 || excluded.has(normalized)) {
        continue;
      }

      const entry = entries.get(normalized) ?? { label: term, projectCount: 0 };

      if (!countedForThisProject.has(normalized)) {
        entry.projectCount += 1;
        countedForThisProject.add(normalized);
      }

      entries.set(normalized, entry);
    }
  }

  return [...entries]
    .sort(([, a], [, b]) => a.label.localeCompare(b.label, "fr"))
    .map(([normalized, entry]) => ({
      id: `tech:${normalized}`,
      kind: "tech" as const,
      label: entry.label,
      hint: projectCountLabel(entry.projectCount),
      href: `/work?q=${encodeURIComponent(entry.label)}`,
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
