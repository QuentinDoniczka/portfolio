import Link from "next/link";
import { getThemeCounts } from "@/content/projects";
import { projectCountLabel } from "@/content/site";
import { THEME_COPY, themesByLabel } from "@/content/taxonomy";
import { themeHref } from "@/lib/routes";

/*
 * No `outline-none` here on purpose: unlike project-card's stretched-link overlay, this <Link>
 * already *is* the full row — its own border box is the whole hit area — so the site's default
 * `:focus-visible` ring already lands in the right place and needs no overlay to redirect it to.
 * `focus-visible:border-accent` and the `group-focus-visible:*` bits below are additions to that
 * ring, not a replacement for it.
 */
const ROW_CLASS =
  "group flex min-h-11 flex-col gap-3 border-b border-border py-8 transition-colors duration-(--duration-quick) ease-standard hover:border-accent focus-visible:border-accent active:opacity-90 sm:flex-row sm:items-baseline sm:gap-8";

/**
 * Full-width rows read as a film credits roll rather than a card grid — ported from the
 * lab 8 visual round (design-system/labs/8.md §4/§5), minus its motion hooks and its
 * lab-local duration tokens, which don't exist outside `.lab-8`.
 */
export function ThemeList() {
  const counts = getThemeCounts();
  const themes = themesByLabel();

  return (
    <ul className="flex flex-col border-t border-border">
      {themes.map((theme, index) => (
        <li key={theme}>
          <Link href={themeHref(theme)} className={ROW_CLASS}>
            <span className="flex items-baseline gap-4 sm:w-72 sm:shrink-0">
              <span
                aria-hidden="true"
                className="font-mono text-meta text-muted transition-colors duration-(--duration-quick) ease-standard group-hover:text-accent group-focus-visible:text-accent"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="text-card-title font-medium text-foreground">
                {THEME_COPY[theme].label}
              </span>
            </span>

            <span className="max-w-[42ch] leading-[1.6] text-muted sm:flex-1">
              {THEME_COPY[theme].description}
            </span>

            <span className="flex shrink-0 items-center gap-3 font-mono text-meta text-muted sm:justify-end">
              {projectCountLabel(counts[theme])}
              <svg
                aria-hidden="true"
                focusable="false"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4 shrink-0 transition-transform duration-(--duration-quick) ease-standard group-hover:translate-x-1 group-focus-visible:translate-x-1"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 6l6 6-6 6" />
              </svg>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
