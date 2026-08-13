import type { Metadata } from "next";
import { getAllProjects } from "@/content/projects";
import { CONTACT_EMAIL, SEARCH_COPY, SITE_NAME, SITE_TAGLINE, SOCIAL_LINKS } from "@/content/site";
import { FxNoiseField } from "./fx-noise-field";
import { Lab8Drawer } from "./lab8-drawer";
import { Lab8HeroField } from "./lab8-hero-field";
import { Lab8ProjectPanel } from "./lab8-project-panel";
import { Lab8SearchField } from "./lab8-search-field";
import { Lab8ThemeList } from "./lab8-theme-list";
import "./palette.css";

export const metadata: Metadata = {
  title: "Lab 8 — Champ de bruit à domaine déformé",
};

const SECTION_HEADING_CLASS =
  "text-[clamp(1.75rem,3.5vw,2.75rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-foreground";

const SOCIAL_LINK_CLASS =
  "inline-flex min-h-11 items-center font-mono text-[0.8125rem] leading-[1.4] tracking-[0.08em] text-muted underline-offset-4 outline-none transition-colors duration-(--duration-quick) ease-(--ease-cine) hover:text-accent hover:underline focus-visible:text-accent focus-visible:underline active:opacity-80";

/**
 * Lab 8 — Champ de bruit a domaine deforme. Static layer only (8.md §10 passe 1): the page is
 * the finished, beautiful state with zero JavaScript, including the server layer of the FX
 * (`Lab8HeroField`, §6.1) — the render everyone gets on mobile, `reduce`, JS off, crawlers and
 * any machine without a WebGL2 context.
 *
 * `./fx-noise-field` does not exist yet: it is `dev-motion-nextjs`'s passe-2 deliverable (the
 * project's third `"use client"` file), and per 8.md §7/§10 it never touches this file — the
 * import below is the forward reference that lets it land without editing the hero markup.
 * This is why passe 1 does not run `tsc`/`build`/`lint`.
 *
 * Stacking order, exactly as 8.md §5 mandates: `-z-20` `Lab8HeroField` (server FX), `-z-[15]`
 * `FxNoiseField` (canvas, opaque once mounted), `-z-10` the scrim, then the hero copy. The
 * hero — wordmark, h1, lead, search field, scrim, both FX layers — carries no entry animation
 * (8.md §8): it paints in its final state on first paint, same rule as `/4`.
 *
 * The scrim is sized to the whole `<section>` (same rect as `Lab8HeroField`), not to the copy
 * block's own height: a defect found on `/11` and generalized by the lead — `SearchBox`'s
 * suggestions list is `position: absolute` and does not grow its parent, so a content-hugging
 * scrim leaves it exposed on the raw effect the moment it renders. See `[data-fx-scrim]` and
 * `[data-fx-drawer-guard]` in `palette.css` for the two-part fix and its reasoning.
 */
export default function Lab8Page() {
  const projects = getAllProjects();

  return (
    <div data-lab className="lab-8 min-h-dvh bg-background text-foreground">
      <Lab8Drawer />

      {/* Scroll-progress hook for the motion pass, ported from /4. No styling here: an empty,
          class-less div computes to 0x0 and is invisible until palette.css's bloc C (passe 2)
          gives it shape. */}
      <div data-scrub aria-hidden="true" />

      {/* Protects the open drawer panel's right border, which spans the full viewport height
          and so cannot rely on a scrim that feathers out near the top/bottom of the hero.
          Zero width, zero visibility, whenever the drawer is closed. */}
      <div data-fx-drawer-guard aria-hidden="true" />

      <main id="main">
        {/* No `overflow-hidden` here: unlike /4's ported section, nothing in this hero bleeds
            past its own bounds anymore. The grain layers' 8rem debord is clipped by
            `[data-fx-field]`'s own `overflow: hidden` (a different element, palette.css), and
            the canvas/scrim are both `inset-0`. Section-level clipping would only ever cut off
            `SearchBox`'s absolutely-positioned suggestions panel, which does not grow this
            flex column and can extend well past its bottom edge on a populated query. */}
        <section className="relative isolate flex min-h-[86svh] flex-col px-6 py-24 sm:px-10">
          <Lab8HeroField />
          <FxNoiseField />
          <div data-fx-scrim aria-hidden="true" />

          <div className="mx-auto flex w-full max-w-content flex-1 flex-col items-center justify-center gap-8 text-center">
            <p className="font-mono text-[0.8125rem] font-medium uppercase leading-none tracking-[0.18em] text-muted">
              {SITE_NAME}
            </p>

            <h1 className="max-w-[15ch] text-[clamp(2.5rem,7.2vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.035em] text-foreground">
              {SITE_TAGLINE}
            </h1>

            {/* Above the field, not below like /4: ROUND-2 §2 freezes this order. */}
            <p className="max-w-[46ch] text-[clamp(1rem,1.3vw,1.1875rem)] leading-[1.55] text-muted">
              {SEARCH_COPY.invitation}
            </p>

            <Lab8SearchField />
          </div>
        </section>

        <section aria-labelledby="lab8-themes-heading" className="mx-auto max-w-content px-6 py-20 sm:px-10 sm:py-28">
          <h2 id="lab8-themes-heading" className={SECTION_HEADING_CLASS}>
            Thèmes
          </h2>
          <div className="mt-10">
            <Lab8ThemeList />
          </div>
        </section>

        <section aria-labelledby="lab8-projects-heading" className="mx-auto max-w-content px-6 py-20 sm:px-10 sm:py-28">
          <h2 id="lab8-projects-heading" className={SECTION_HEADING_CLASS}>
            Projets
          </h2>
          <div data-reveal-row className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <Lab8ProjectPanel key={project.meta.slug} project={project} />
            ))}
          </div>
        </section>

        <section
          aria-labelledby="lab8-contact-heading"
          data-reveal
          className="relative isolate overflow-hidden px-6 py-24 text-center sm:px-10 sm:py-32"
        >
          {/* Key light retained from /4 (8.md §7.2): sourced from the /8 envelope tokens
              instead of the retired --lab4-key, still a plain two-stop gradient toward --bg. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[32rem] opacity-60 [background:radial-gradient(ellipse_65%_55%_at_50%_100%,var(--fx-peak),var(--bg)_62%)]"
          />

          <h2 id="lab8-contact-heading" className={SECTION_HEADING_CLASS}>
            Contact
          </h2>

          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="mt-6 inline-flex min-h-11 items-center text-[clamp(1.75rem,3.5vw,2.75rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-foreground underline decoration-border decoration-1 underline-offset-8 outline-none transition-colors duration-(--duration-quick) ease-(--ease-cine) hover:text-accent hover:decoration-accent focus-visible:text-accent active:opacity-90"
          >
            {CONTACT_EMAIL}
          </a>

          <ul className="mt-10 flex flex-wrap items-center justify-center gap-8">
            {SOCIAL_LINKS.map((social) => (
              <li key={social.href}>
                <a href={social.href} rel="noreferrer" target="_blank" className={SOCIAL_LINK_CLASS}>
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
