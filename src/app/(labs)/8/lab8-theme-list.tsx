import Link from "next/link";
import { getThemeCounts } from "@/content/projects";
import { projectCountLabel } from "@/content/site";
import { THEME_COPY, themesByLabel } from "@/content/taxonomy";
import { themeHref } from "@/lib/routes";

/**
 * Full-width rows read as a film credits roll, not a card grid. `data-reveal` is a hook for
 * `dev-motion-nextjs`: each row keeps its own scroll position, so the vertical stagger of the
 * reveal is free once the motion pass adds its `view()` timeline - no `animation-delay` needed.
 * Ported from `4/lab4-theme-list.tsx` unchanged besides the durations token names it already
 * shares with `/8` (identical semantic tokens, ROUND-2 §3).
 */
const ROW_CLASS =
  "group flex min-h-11 flex-col gap-3 border-b border-border py-8 outline-none transition-colors duration-(--duration-base) ease-(--ease-cine) hover:border-accent focus-visible:border-accent active:opacity-90 sm:flex-row sm:items-baseline sm:gap-8";

export function Lab8ThemeList() {
  const counts = getThemeCounts();
  const themes = themesByLabel();

  return (
    <ul className="flex flex-col border-t border-border">
      {themes.map((theme, index) => (
        <li key={theme}>
          <Link href={themeHref(theme)} data-reveal className={ROW_CLASS}>
            <span className="flex items-baseline gap-4 sm:w-72 sm:shrink-0">
              <span className="font-mono text-[0.8125rem] leading-[1.4] tracking-[0.08em] text-muted transition-colors duration-(--duration-base) ease-(--ease-cine) group-hover:text-accent group-focus-visible:text-accent">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="text-[clamp(1.375rem,2.4vw,1.875rem)] font-medium leading-[1.15] tracking-[-0.01em] text-foreground">
                {THEME_COPY[theme].label}
              </span>
            </span>

            <span className="max-w-[42ch] leading-[1.6] text-muted sm:flex-1">
              {THEME_COPY[theme].description}
            </span>

            <span className="flex shrink-0 items-center gap-3 font-mono text-[0.8125rem] leading-[1.4] tracking-[0.08em] text-muted sm:justify-end">
              {projectCountLabel(counts[theme])}
              <svg
                aria-hidden="true"
                focusable="false"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4 shrink-0 transition-transform duration-(--duration-base) ease-(--ease-cine) group-hover:translate-x-1 group-focus-visible:translate-x-1"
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
