import { projectGridClass } from "./project-grid";

const SKELETON_CARD_COUNT = 2;

export function ProjectSearchResultsFallback() {
  return (
    <div className="space-y-4">
      <p role="status" className="sr-only">
        Chargement des résultats…
      </p>
      <div className="h-5 w-48 animate-pulse rounded-sm bg-surface" />
      <ul className={projectGridClass(SKELETON_CARD_COUNT)} aria-hidden="true">
        {Array.from({ length: SKELETON_CARD_COUNT }).map((_, index) => (
          <li key={index}>
            <div className="flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface">
              <div className="h-40 w-full animate-pulse bg-background" />
              <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="h-5 w-3/4 animate-pulse rounded-sm bg-background" />
                <div className="h-4 w-full animate-pulse rounded-sm bg-background" />
                <div className="h-4 w-1/4 animate-pulse rounded-sm bg-background" />
                <div className="mt-auto flex gap-2">
                  <div className="h-6 w-16 animate-pulse rounded-chip bg-background" />
                  <div className="h-6 w-16 animate-pulse rounded-chip bg-background" />
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
