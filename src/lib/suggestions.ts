import type { Route } from "next";
import { SCORE_PER_TYPO, scoreTerm } from "@/lib/fuzzy";
import type { ProjectHref, ThemeHref } from "@/lib/routes";
import { normalizeText } from "@/lib/text";

/** Suggestions open at two letters: "ci", "2d" and "c#" are real entries of the catalogue. */
const MIN_SUGGESTION_QUERY_LENGTH = 2;

const MAX_SUGGESTIONS = 8;

export type SuggestionKind = "theme" | "tech" | "project";

/**
 * `Route` alone resolves to the static routes only: its dynamic branch needs the literal
 * href as a type argument, which an array of suggestions cannot carry. The dynamic
 * segments are therefore spelled out here.
 */
export type SuggestionHref = Route | ThemeHref | ProjectHref;

/**
 * Breaks ties in favour of the broadest entry: a theme lists more work than a single project.
 * The whole ladder stays under one typo's penalty so a closer textual match always wins.
 */
const KIND_BONUS_STEP = Math.floor((SCORE_PER_TYPO - 1) / 3);

const KIND_BONUS: Record<SuggestionKind, number> = {
  theme: KIND_BONUS_STEP * 2,
  tech: KIND_BONUS_STEP,
  project: 0,
};

export type Suggestion = {
  id: string;
  kind: SuggestionKind;
  label: string;
  /** Secondary line (project count, year), built server-side so no content module reaches the client. */
  hint: string;
  href: SuggestionHref;
  /** Already normalized: the client compares, it never re-normalizes the catalogue. */
  terms: readonly string[];
};

/** Single source of truth for "the panel has something to say", normalization included. */
export function hasSearchableQuery(query: string): boolean {
  return normalizeText(query).length >= MIN_SUGGESTION_QUERY_LENGTH;
}

export function suggestionCountLabel(count: number): string {
  return `${count} suggestion${count > 1 ? "s" : ""}`;
}

function bestScore(suggestion: Suggestion, query: string): number | null {
  let best: number | null = null;

  for (const term of suggestion.terms) {
    const score = scoreTerm(term, query);

    if (score !== null && (best === null || score > best)) {
      best = score;
    }
  }

  return best;
}

export function matchSuggestions(
  suggestions: readonly Suggestion[],
  query: string,
): readonly Suggestion[] {
  const normalized = normalizeText(query);

  if (normalized.length < MIN_SUGGESTION_QUERY_LENGTH) {
    return [];
  }

  const scored: { suggestion: Suggestion; score: number }[] = [];

  for (const suggestion of suggestions) {
    const score = bestScore(suggestion, normalized);

    if (score !== null) {
      scored.push({ suggestion, score: score + KIND_BONUS[suggestion.kind] });
    }
  }

  return scored
    .sort(
      (a, b) =>
        b.score - a.score || a.suggestion.label.localeCompare(b.suggestion.label, "fr"),
    )
    .slice(0, MAX_SUGGESTIONS)
    .map((entry) => entry.suggestion);
}
