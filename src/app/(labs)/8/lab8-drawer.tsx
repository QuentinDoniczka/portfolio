import Link from "next/link";
import { groupProjectsByTheme } from "@/content/projects";
import { DRAWER_COPY, NAV_ITEMS, SITE_NAME, projectCountLabel } from "@/content/site";
import { THEME_COPY, themesByLabel } from "@/content/taxonomy";
import { projectHref, themeHref } from "@/lib/routes";

/**
 * Never `SiteDrawer`: its id is hard-coded, and a second instance on the same page would
 * duplicate it (invalid HTML) and misfire `globals.css`'s scroll lock on the wrong element.
 * `palette.css` in this folder locks scroll on this exact id below 48rem.
 */
const LAB8_DRAWER_ID = "lab-8-drawer";

/**
 * `z-[45]`: above the panel (`z-40`), below the root layout's skip link (`z-50`). The trigger
 * is `fixed left-6 top-6` (1.5rem), well inside the 6rem edge matte of `[data-fx-field]`
 * (§2.4): it always sits on `--bg` pure, never on the raw field, which is what keeps
 * `--border` above 3:1 against it (§3.2).
 */
const SUMMARY_CLASS =
  "fixed left-6 top-6 z-[45] flex min-h-11 w-fit list-none cursor-pointer items-center gap-2 rounded-chip border border-border bg-surface px-3 text-foreground transition-colors duration-(--duration-quick) ease-(--ease-cine) hover:border-accent hover:text-accent focus-visible:border-accent active:opacity-90";

/** "Lien du drawer" in 8.md's motion table: couleur vers --accent, translate-x-1, --duration-quick. */
const DRAWER_LINK_MOTION =
  "transition-[color,translate] duration-(--duration-quick) ease-(--ease-cine) hover:translate-x-1 hover:text-accent focus-visible:translate-x-1 focus-visible:text-accent active:opacity-80";

const THEME_LINK_CLASS = `flex min-h-11 items-center justify-between gap-3 text-[0.9375rem] font-medium text-foreground ${DRAWER_LINK_MOTION}`;

const PROJECT_LINK_CLASS = `flex min-h-11 items-center rounded-chip px-3 text-sm text-muted ${DRAWER_LINK_MOTION}`;

const PAGE_LINK_CLASS = `flex min-h-11 items-center text-sm text-foreground ${DRAWER_LINK_MOTION}`;

/**
 * Native `<details>`/`<summary>`, panel always in the prerendered HTML even closed - that is
 * what keeps every theme and project link crawlable without JS. No manual `aria-expanded`
 * (the element already carries its own state) and no `DrawerAutoClose` (client component).
 * Ported from `4/lab4-drawer.tsx` unchanged besides the id and class renames.
 */
export function Lab8Drawer() {
  const projectsByTheme = groupProjectsByTheme();

  return (
    <details id={LAB8_DRAWER_ID} className="group">
      <summary className={SUMMARY_CLASS}>
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="h-5 w-5 group-open:hidden"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="hidden h-5 w-5 group-open:block"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
        </svg>
        <span className="font-mono text-[0.8125rem] font-medium uppercase leading-none tracking-[0.18em]">
          {DRAWER_COPY.trigger}
        </span>
      </summary>

      {/* `.panel` is what `lab8-drawer-open` in palette.css targets on `details[open]`. */}
      <div className="panel fixed inset-y-0 left-0 z-40 w-[min(86vw,21rem)] overflow-y-auto border-r border-border bg-surface p-6 md:w-96">
        <p className="font-mono text-[0.8125rem] font-medium uppercase leading-none tracking-[0.18em] text-muted">
          {SITE_NAME}
        </p>

        <nav aria-label={DRAWER_COPY.themesNavLabel} className="mt-10">
          <ul className="flex flex-col gap-6">
            {themesByLabel().map((theme) => {
              const themeProjects = projectsByTheme[theme];

              return (
                <li key={theme}>
                  <Link href={themeHref(theme)} className={THEME_LINK_CLASS}>
                    {THEME_COPY[theme].label}
                    <span className="font-mono text-[0.75rem] leading-[1.4] tracking-[0.08em] text-muted">
                      {projectCountLabel(themeProjects.length)}
                    </span>
                  </Link>

                  {themeProjects.length === 0 ? (
                    <p className="px-3 py-2 text-sm text-muted">{DRAWER_COPY.emptyTheme}</p>
                  ) : (
                    <ul className="mt-1 flex flex-col">
                      {themeProjects.map(({ meta }) => (
                        <li key={meta.slug}>
                          <Link href={projectHref(meta.slug)} className={PROJECT_LINK_CLASS}>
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

        <hr className="my-8 border-border" />

        <nav aria-label={DRAWER_COPY.pagesNavLabel}>
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={PAGE_LINK_CLASS}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </details>
  );
}
