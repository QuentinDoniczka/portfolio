import Link from "next/link";
import { groupProjectsByTheme } from "@/content/projects";
import { THEME_MENU_COPY, projectCountLabel } from "@/content/site";
import { THEME_COPY, themesByLabel } from "@/content/taxonomy";
import { themeHref } from "@/lib/routes";
import { ThemeProjectList } from "./theme-project-list";

const TRIGGER_CLASS =
  "flex min-h-11 min-w-11 list-none cursor-pointer items-center justify-center rounded-chip border border-border bg-surface transition-colors duration-150 group-hover/root:border-accent";

const PANEL_CLASS = "absolute right-0 top-full z-10 w-64 pt-2";

const LIST_CLASS =
  "flex flex-col rounded-card border border-border bg-surface p-2 shadow-sm";

const THEME_LINK_CLASS =
  "flex min-h-11 items-center justify-between gap-3 rounded-chip px-3 py-2 text-sm text-foreground transition-colors duration-150 hover:bg-background hover:text-accent";

/**
 * A mouse reveals the panel on hover; the keyboard and touch open it through the summary.
 * The `open` attribute therefore lags behind what a mouse user sees, which is deliberate:
 * the two audiences never overlap and only the summary path is exposed to assistive tech.
 */
export function ThemeMenu() {
  const projectsByTheme = groupProjectsByTheme();

  return (
    <details className="group/root relative w-fit fine-pointer:hover:details-content-visible">
      <summary aria-label={THEME_MENU_COPY.trigger} className={TRIGGER_CLASS}>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="h-5 w-5 text-foreground"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </summary>

      <nav aria-label={THEME_MENU_COPY.navLabel} className={PANEL_CLASS}>
        <ul className={LIST_CLASS}>
          {themesByLabel().map((theme) => {
            const themeProjects = projectsByTheme[theme];

            return (
              <li key={theme} className="group/theme relative">
                <Link href={themeHref(theme)} className={THEME_LINK_CLASS}>
                  {THEME_COPY[theme].label}
                  <span className="text-xs text-muted">
                    {projectCountLabel(themeProjects.length)}
                  </span>
                </Link>

                <ThemeProjectList projects={themeProjects} />
              </li>
            );
          })}
        </ul>
      </nav>
    </details>
  );
}
