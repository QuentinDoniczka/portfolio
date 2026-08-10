import type { Project } from "@/lib/taxonomy";
import { ProjectCard } from "./project-card";

const GRID_BASE_CLASS = "grid grid-cols-1 gap-6 sm:grid-cols-2";

/**
 * Shared with the search fallback skeleton: identical geometry prevents a reflow on stream-in.
 * The track count is capped to the item count so a short list leaves no empty column.
 */
export function projectGridClass(itemCount: number): string {
  return itemCount < 3 ? GRID_BASE_CLASS : `${GRID_BASE_CLASS} lg:grid-cols-3`;
}

type ProjectGridProps = {
  projects: readonly Project[];
  emptyMessage: string;
};

export function ProjectGrid({ projects, emptyMessage }: ProjectGridProps) {
  if (projects.length === 0) {
    return <p className="text-sm text-muted">{emptyMessage}</p>;
  }

  return (
    <ul className={projectGridClass(projects.length)}>
      {projects.map((project) => (
        <li key={project.meta.slug}>
          <ProjectCard project={project} />
        </li>
      ))}
    </ul>
  );
}
