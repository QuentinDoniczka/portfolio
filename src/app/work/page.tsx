import type { Metadata } from "next";
import { Suspense } from "react";
import { PageMain } from "@/components/page-main";
import { SearchField } from "@/components/search-field";
import { ProjectSearchResults } from "@/features/projects/components/project-search-results";
import { ProjectSearchResultsFallback } from "@/features/projects/components/project-search-results-fallback";
import { ThemeChips } from "@/features/projects/components/theme-chips";
import { SEARCH_COPY } from "@/content/site";

export const metadata: Metadata = {
  title: "Recherche",
  description: "Recherchez un projet Ombrustudio par mot-clé ou filtrez par thème.",
  robots: { index: false, follow: true },
};

export default function WorkPage(props: PageProps<"/work">) {
  return (
    <PageMain>
      <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">Recherche</h1>

      <SearchField
        action="/work"
        inputId="work-search-q"
        label={SEARCH_COPY.label}
        placeholder={SEARCH_COPY.placeholder}
        submitLabel={SEARCH_COPY.submit}
        hideLabel
      />

      <ThemeChips />

      <Suspense fallback={<ProjectSearchResultsFallback />}>
        <ProjectSearchResults searchParams={props.searchParams} />
      </Suspense>
    </PageMain>
  );
}
