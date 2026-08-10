import { SearchBox, type SearchBoxCopy } from "@/components/search-box";
import { SEARCH_COPY, SUGGESTION_KIND_LABELS } from "@/content/site";
import { getSearchSuggestions } from "@/features/projects/suggestions";

const SEARCH_BOX_COPY: SearchBoxCopy = {
  label: SEARCH_COPY.label,
  placeholder: SEARCH_COPY.placeholder,
  submit: SEARCH_COPY.submit,
  noSuggestions: SEARCH_COPY.noSuggestions,
  kindLabels: SUGGESTION_KIND_LABELS,
};

type SiteSearchProps = {
  initialQuery?: string;
};

/** Single wiring point between the catalogue, the French copy and the client search box. */
export function SiteSearch({ initialQuery = "" }: SiteSearchProps) {
  return (
    <SearchBox
      key={initialQuery}
      action="/work"
      suggestions={getSearchSuggestions()}
      copy={SEARCH_BOX_COPY}
      initialQuery={initialQuery}
    />
  );
}
