import Link from "next/link";
import Image from "next/image";
import { projectHref } from "@/lib/routes";
import type { Project } from "@/lib/taxonomy";
import { THEME_COPY } from "@/content/taxonomy";

function projectInitials(title: string): string {
  const words = title.split(/\s+/).filter((word) => word.length > 0);

  return words
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

/**
 * Typography and rhythm ported from the lab 8 visual round (design-system/labs/8.md §4/§5):
 * meta year, then title, then summary, chips pinned to the bottom by `mt-auto`. The cover /
 * initials branch and `meta.themes` are kept — variant 8 dropped both for `meta.stack`, but no
 * project has a cover yet, and adding stack chips alongside themes crowded the card on the two
 * seeded projects (2-3 themes, 4-6 stack entries), so themes alone carry the footer.
 */
export function ProjectCard({ project }: { project: Project }) {
  const { meta } = project;

  return (
    /*
     * `relative` + the title link's `after:inset-0` overlay: the whole card is the hit area,
     * which is what the lift on hover already promised. The overlay must sit on the link and
     * never on the <article> — an anchor wrapping the card would swallow the <h3> into its
     * accessible name. `has-[a:…]` then drives the card state from the link's own state, so
     * there is still exactly one focusable, announced element and no click handler.
     *
     * The focus ring lives on that same `after` overlay, not on the link itself: the link's own
     * border box is only the ~28px title, so the site's default `:focus-visible` ring would draw
     * a ring far smaller than the actual hit area. `outline-none!` on the link is `!important`
     * on purpose — globals.css's `:focus-visible` rule is unlayered CSS (sits after Tailwind's
     * own `@layer utilities` block), and unlayered rules always beat layered ones regardless of
     * specificity, so a plain (non-`!`) `outline-none` utility cannot suppress it. The overlay's
     * ring uses a *negative* offset (`-outline-offset-2`) so it paints inward from the overlay's
     * own edge rather than outward from the card's — the card is `overflow-hidden`, and a
     * positive offset would be clipped there.
     */
    <article className="relative flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface transition-[translate,border-color] duration-(--duration-base) ease-standard has-[a:hover]:-translate-y-0.5 has-[a:hover]:border-accent has-[a:focus-visible]:-translate-y-0.5 has-[a:focus-visible]:border-accent">
      {meta.cover ? (
        <Image
          src={meta.cover.src}
          alt={meta.cover.alt}
          width={meta.cover.width}
          height={meta.cover.height}
          className="h-40 w-full object-cover"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-40 w-full items-center justify-center bg-background font-mono text-4xl font-medium text-muted"
        >
          {projectInitials(meta.title)}
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3 p-6">
        <p className="font-mono text-meta text-muted">{meta.year}</p>

        <h3 className="text-card-title font-medium">
          <Link
            href={projectHref(meta.slug)}
            className="text-foreground underline-offset-4 outline-none! transition-colors duration-(--duration-quick) ease-standard after:absolute after:inset-0 after:rounded-card after:content-[''] hover:text-accent hover:underline focus-visible:text-accent focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-focus active:opacity-80"
          >
            {meta.title}
          </Link>
        </h3>

        <p className="max-w-[52ch] leading-[1.6] text-muted">{meta.summary}</p>

        <ul className="mt-auto flex flex-wrap gap-2 pt-2">
          {meta.themes.map((theme) => (
            <li
              key={theme}
              className="rounded-chip border border-border px-2 py-1 text-xs text-foreground"
            >
              {THEME_COPY[theme].label}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
