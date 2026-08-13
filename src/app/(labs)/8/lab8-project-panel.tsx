import Link from "next/link";
import type { Project } from "@/lib/taxonomy";
import { projectHref } from "@/lib/routes";

const MAX_VISIBLE_STACK = 4;

type Lab8ProjectPanelProps = {
  project: Project;
};

/**
 * No `cover` exists on either project today: the panel carries its visual weight through
 * void, rule and the real stack list instead of a placeholder image. `data-reveal` is a hook
 * for `dev-motion-nextjs`, meant to sit inside a `data-reveal-row` grid so siblings can be
 * staggered by range instead of delay. Ported from `4/lab4-project-panel.tsx` unchanged.
 */
export function Lab8ProjectPanel({ project }: Lab8ProjectPanelProps) {
  const { meta } = project;
  const visibleStack = meta.stack.slice(0, MAX_VISIBLE_STACK);
  const hiddenStackCount = meta.stack.length - visibleStack.length;

  return (
    <article
      data-reveal
      className="flex min-h-[20rem] flex-col justify-between gap-8 rounded-card border border-border bg-surface p-8 transition-[translate,border-color] duration-(--duration-base) ease-(--ease-cine) hover:-translate-y-0.5 hover:border-accent focus-within:-translate-y-0.5 focus-within:border-accent"
    >
      <p className="font-mono text-[0.8125rem] leading-[1.4] tracking-[0.08em] text-muted">
        {meta.year}
      </p>

      <div className="flex flex-col gap-3">
        <h3 className="text-[clamp(1.375rem,2.4vw,1.875rem)] font-medium leading-[1.15] tracking-[-0.01em]">
          <Link
            href={projectHref(meta.slug)}
            className="text-foreground underline-offset-4 outline-none transition-colors duration-(--duration-quick) ease-(--ease-cine) hover:text-accent hover:underline focus-visible:text-accent active:opacity-80"
          >
            {meta.title}
          </Link>
        </h3>
        <p className="max-w-[52ch] leading-[1.6] text-muted">{meta.summary}</p>
      </div>

      <ul className="flex flex-wrap gap-2 font-mono text-[0.9375rem]">
        {visibleStack.map((tech) => (
          <li key={tech} className="rounded-chip border border-border px-3 py-1 text-muted">
            {tech}
          </li>
        ))}
        {hiddenStackCount > 0 && (
          <li className="rounded-chip border border-border px-3 py-1 text-muted">
            +{hiddenStackCount}
          </li>
        )}
      </ul>
    </article>
  );
}
