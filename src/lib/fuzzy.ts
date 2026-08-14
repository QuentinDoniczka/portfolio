const SCORE_EXACT = 100;
const SCORE_PREFIX = 90;
const SCORE_WORD_PREFIX = 80;
const SCORE_CONTAINS = 70;
const SCORE_FUZZY = 60;
export const SCORE_PER_TYPO = 10;

const TYPO_TOLERANCE_MIN_LENGTH = 4;
const SECOND_TYPO_MIN_LENGTH = 7;
/** "ux" buried inside "aux" is an accident of spelling, while "ux" typed whole is an intent — exact and prefix already caught the latter. */
const CONTAINS_MIN_QUERY_LENGTH = 3;

/**
 * A two-letter query has no room for a typo without matching the whole catalogue,
 * so tolerance only opens up once the query is long enough to stay discriminating.
 */
function typoBudget(queryLength: number): number {
  if (queryLength < TYPO_TOLERANCE_MIN_LENGTH) {
    return 0;
  }

  return queryLength < SECOND_TYPO_MIN_LENGTH ? 1 : 2;
}

/**
 * Damerau-Levenshtein distance (adjacent transpositions cost 1, so "devpos" is one
 * typo away from "devops"). Returns `budget + 1` as soon as the answer cannot fit
 * the budget, which is all callers need to know.
 */
function editDistance(a: string, b: string, budget: number): number {
  const giveUp = budget + 1;

  if (Math.abs(a.length - b.length) > budget) {
    return giveUp;
  }

  let twoRowsBack: number[] = [];
  let previousRow: number[] = Array.from({ length: b.length + 1 }, (_, index) => index);

  for (let i = 1; i <= a.length; i += 1) {
    const currentRow: number[] = [i];
    let rowBest = i;

    for (let j = 1; j <= b.length; j += 1) {
      const substitutionCost = a[i - 1] === b[j - 1] ? 0 : 1;
      let distance = Math.min(
        currentRow[j - 1] + 1,
        previousRow[j] + 1,
        previousRow[j - 1] + substitutionCost,
      );

      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        distance = Math.min(distance, twoRowsBack[j - 2] + 1);
      }

      currentRow.push(distance);
      rowBest = Math.min(rowBest, distance);
    }

    if (rowBest > budget) {
      return giveUp;
    }

    twoRowsBack = previousRow;
    previousRow = currentRow;
  }

  const distance = previousRow[b.length];

  return distance > budget ? giveUp : distance;
}

/**
 * Ranks how well `query` matches `term` — both already normalized, `term` possibly
 * multi-word. `null` means no match at all; higher is a better match.
 */
export function scoreTerm(term: string, query: string): number | null {
  if (term.length === 0 || query.length === 0) {
    return null;
  }

  if (term === query) {
    return SCORE_EXACT;
  }

  if (term.startsWith(query)) {
    return SCORE_PREFIX;
  }

  const words = term.split(" ");

  if (words.length > 1 && words.some((word) => word.startsWith(query))) {
    return SCORE_WORD_PREFIX;
  }

  if (query.length >= CONTAINS_MIN_QUERY_LENGTH && term.includes(query)) {
    return SCORE_CONTAINS;
  }

  const budget = typoBudget(query.length);

  if (budget === 0) {
    return null;
  }

  let best: number | null = null;

  for (const word of words) {
    const distance = editDistance(word, query, budget);

    if (distance <= budget) {
      const score = SCORE_FUZZY - distance * SCORE_PER_TYPO;

      if (best === null || score > best) {
        best = score;
      }
    }
  }

  return best;
}
