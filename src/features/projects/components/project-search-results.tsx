import Link from "next/link";
import { INLINE_LINK_CLASS } from "@/components/ui-classes";
import { filterProjects, firstSearchParam } from "@/lib/search";
import { getAllProjects } from "@/content/projects";
import { NO_SEARCH_RESULTS_MESSAGE, projectCountLabel } from "@/content/site";
import { ProjectGrid } from "./project-grid";

type ProjectSearchResultsProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

export async function ProjectSearchResults({ searchParams }: ProjectSearchResultsProps) {
  const params = await searchParams;
  const q = firstSearchParam(params.q);

  const results = filterProjects(getAllProjects(), { q });
  const count = projectCountLabel(results.length);

  return (
    <div className="space-y-4">
      <h2 className="sr-only">Résultats</h2>
      <div className="flex flex-wrap items-center gap-4">
        <p role="status" className="text-sm text-muted">
          {q !== undefined ? `Résultats pour « ${q} » — ${count}` : count}
        </p>
        {q !== undefined && (
          <Link href="/work" className={INLINE_LINK_CLASS}>
            Effacer
          </Link>
        )}
      </div>
      <ProjectGrid projects={results} emptyMessage={NO_SEARCH_RESULTS_MESSAGE} />
    </div>
  );
}
