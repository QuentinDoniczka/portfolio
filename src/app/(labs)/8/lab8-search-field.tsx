import { SearchBox, type SearchBoxCopy } from "@/components/search-box";
import { SEARCH_COPY, SUGGESTION_KIND_LABELS } from "@/content/site";
import { getSearchSuggestions } from "@/features/projects/suggestions";

/**
 * No exported `SEARCH_BOX_COPY_BASE` exists - that object is local to `site-search.tsx`.
 * This variant composes its own copy from the real content instead. Placeholder "unity":
 * the round 2 corpus isolates one variable (ROUND-2 §4), and `/8` inherits it from `/4` for
 * that reason - it is also the one technology of the five a non-technical recruiter reads as
 * a product name, and it resolves to both a real theme and a real project.
 */
const LAB8_SEARCH_COPY: SearchBoxCopy = {
  label: SEARCH_COPY.label,
  placeholder: "unity",
  submit: SEARCH_COPY.submit,
  noSuggestions: SEARCH_COPY.noSuggestions,
  kindLabels: SUGGESTION_KIND_LABELS,
};

/**
 * The halo lives on an `::after`, `-z-10`, behind the opaque input painted by `SearchBox`
 * itself (`bg-background`) - it is decorative only, never the focus signal. The native
 * `:focus-visible` outline from globals.css paints in front and is never touched here.
 * `max-w-[34rem]`, not `/4`'s `38rem`: the frozen hero skeleton of ROUND-2 §2 fixes it.
 */
const HALO_CLASS =
  "after:pointer-events-none after:absolute after:inset-0 after:-z-10 after:rounded-card after:bg-accent after:opacity-0 after:blur-2xl after:transition-opacity after:duration-(--duration-base) after:ease-(--ease-cine) hover:after:opacity-[0.14] focus-within:after:opacity-[0.14]";

export function Lab8SearchField() {
  return (
    <div className={`relative w-full max-w-[34rem] ${HALO_CLASS}`}>
      <SearchBox
        action="/work"
        suggestions={getSearchSuggestions()}
        copy={LAB8_SEARCH_COPY}
        initialQuery=""
      />
    </div>
  );
}
