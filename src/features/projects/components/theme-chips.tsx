import Link from "next/link";
import { themeHref } from "@/lib/routes";
import type { Theme } from "@/lib/taxonomy";
import { THEME_COPY, themesByLabel } from "@/content/taxonomy";
import { projectCountLabel } from "@/content/site";
import { getThemeCounts } from "@/content/projects";

const CHIP_BASE_CLASS =
  "inline-flex min-h-11 items-center gap-1 rounded-chip px-4 py-1 text-sm transition-colors duration-(--duration-quick) ease-standard";

const CHIP_ACTIVE_CLASS = "border border-accent bg-accent font-semibold text-accent-foreground";

const CHIP_IDLE_CLASS = "border border-border bg-surface text-foreground hover:border-accent";

type ThemeChipsProps = {
  activeTheme?: Theme;
};

/** Counts are derived here on purpose: the three call sites would otherwise repeat the same lookup. */
export function ThemeChips({ activeTheme }: ThemeChipsProps) {
  const counts = getThemeCounts();

  return (
    <nav aria-label="Thèmes">
      <ul className="flex flex-wrap gap-2">
        {themesByLabel().map((theme) => {
          const isActive = theme === activeTheme;
          const count = counts[theme];

          return (
            <li key={theme}>
              <Link
                href={themeHref(theme)}
                aria-current={isActive ? "page" : undefined}
                className={`${CHIP_BASE_CLASS} ${isActive ? CHIP_ACTIVE_CLASS : CHIP_IDLE_CLASS}`}
              >
                {THEME_COPY[theme].label}
                <span aria-hidden="true">({count})</span>
                <span className="sr-only">{projectCountLabel(count)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
