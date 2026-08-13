import Link from "next/link";
import { DRAWER_LINK_CLASS } from "@/components/ui-classes";
import { groupProjectsByTheme } from "@/content/projects";
import { DRAWER_COPY, projectCountLabel } from "@/content/site";
import { THEME_COPY, themesByLabel } from "@/content/taxonomy";
import { themeHref, projectHref } from "@/lib/routes";

const THEME_LINK_CLASS =
  "flex min-h-11 items-center gap-2 text-sm font-semibold text-foreground transition-colors duration-(--duration-quick) ease-standard hover:text-accent";

export function ThemeDrawerNav() {
  const projectsByTheme = groupProjectsByTheme();

  return (
    <nav aria-label={DRAWER_COPY.themesNavLabel}>
      <ul className="flex flex-col gap-4">
        {themesByLabel().map((theme) => {
          const themeProjects = projectsByTheme[theme];

          return (
            <li key={theme}>
              <Link href={themeHref(theme)} className={THEME_LINK_CLASS}>
                {THEME_COPY[theme].label}
                <span className="text-xs font-normal text-muted">
                  {projectCountLabel(themeProjects.length)}
                </span>
              </Link>

              {themeProjects.length === 0 ? (
                <p className="px-3 py-2 text-sm text-muted">{DRAWER_COPY.emptyTheme}</p>
              ) : (
                <ul aria-label={THEME_COPY[theme].label} className="flex flex-col">
                  {themeProjects.map(({ meta }) => (
                    <li key={meta.slug}>
                      <Link href={projectHref(meta.slug)} className={DRAWER_LINK_CLASS}>
                        {meta.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
