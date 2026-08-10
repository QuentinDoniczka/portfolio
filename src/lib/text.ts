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

/** Word-level output: matching happens per word, so callers never re-split a joined string. */
export function normalizeTokens(text: string): readonly string[] {
  return text
    .split(WHITESPACE)
    .map(normalizeWord)
    .filter((word) => word.length > 0);
}

export function normalizeText(text: string): string {
  return normalizeTokens(text).join(" ");
}
