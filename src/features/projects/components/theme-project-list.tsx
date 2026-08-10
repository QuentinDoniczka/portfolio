import Link from "next/link";
import { projectHref } from "@/lib/routes";
import type { Project } from "@/lib/taxonomy";

/**
 * `display: none` until a mouse hovers the theme row: on a coarse pointer this level never
 * opens, and the theme link it hangs from already leads to a page listing the same projects.
 */
const PANEL_CLASS =
  "absolute right-full top-0 z-10 hidden w-64 pr-2 fine-pointer:group-hover/theme:block";

const LIST_CLASS =
  "flex flex-col rounded-card border border-border bg-surface p-2 shadow-sm";

const PROJECT_LINK_CLASS =
  "block min-h-11 rounded-chip px-3 py-2 text-sm text-foreground transition-colors duration-150 hover:bg-background hover:text-accent";

type ThemeProjectListProps = {
  projects: readonly Project[];
};

export function ThemeProjectList({ projects }: ThemeProjectListProps) {
  if (projects.length === 0) {
    return null;
  }

  return (
    <div className={PANEL_CLASS}>
      <ul className={LIST_CLASS}>
        {projects.map(({ meta }) => (
          <li key={meta.slug}>
            <Link href={projectHref(meta.slug)} className={PROJECT_LINK_CLASS}>
              {meta.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
