import type { Metadata } from "next";
import { Suspense } from "react";
import { PageMain } from "@/components/page-main";
import { ProjectSearchResults } from "@/features/projects/components/project-search-results";
import { ProjectSearchResultsFallback } from "@/features/projects/components/project-search-results-fallback";
import { SiteSearch } from "@/features/projects/components/site-search";
import { ThemeChips } from "@/features/projects/components/theme-chips";
import { firstSearchParam } from "@/lib/search";

export const metadata: Metadata = {
  title: "Recherche",
  description: "Recherchez un projet Ombrustudio par mot-clé ou filtrez par thème.",
  robots: { index: false, follow: true },
};

type SearchParamsProps = Pick<PageProps<"/work">, "searchParams">;

/** `searchParams` is runtime data: reading it here keeps the rest of the page prerendered. */
async function SubmittedSiteSearch({ searchParams }: SearchParamsProps) {
  const params = await searchParams;

  return <SiteSearch initialQuery={firstSearchParam(params.q) ?? ""} />;
}

export default function WorkPage(props: PageProps<"/work">) {
  return (
    <PageMain>
      <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">Recherche</h1>

      <Suspense fallback={<SiteSearch />}>
        <SubmittedSiteSearch searchParams={props.searchParams} />
      </Suspense>

      <ThemeChips />

      <Suspense fallback={<ProjectSearchResultsFallback />}>
        <ProjectSearchResults searchParams={props.searchParams} />
      </Suspense>
    </PageMain>
  );
}
