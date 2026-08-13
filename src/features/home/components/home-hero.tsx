import type { ReactNode } from "react";
import { HeroParticleField } from "@/components/hero-particle-field";
import { SEARCH_COPY, SITE_NAME, SITE_TAGLINE } from "@/content/site";

/** Read by HeroParticleField to find its host box, its pointer origin and its listeners. */
const HERO_HOST_ID = "home-hero";

/**
 * Slot 3 of the hero FX stack — see the stack, stated once, next to --hero-veil in globals.css.
 *
 * The ellipse is sized on a bounded maximum, never on the copy's intrinsic height: type is
 * clamped, so the block never exceeds ~690 x 492 px at any viewport (3-line h1 at its 5.5rem
 * ceiling). The 0.82 core runs to 65% of a 44rem x 28rem radius = 915 x 582 px, centred. The
 * field keeps its full strength on the left and right thirds and along the top and bottom edges.
 */
const HERO_VEIL_CLASS =
  "pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_44rem_28rem_at_50%_50%,var(--hero-veil)_0%,var(--hero-veil)_65%,transparent_100%)]";

/**
 * The drawer trigger is `fixed left-6 top-6` with a `min-w-11` box, so it floats over this hero
 * at x 24-68px whatever the scroll offset — hence a full-height band rather than a corner patch.
 * Its border reads 5.30:1 (light) / 4.36:1 (dark) against the black ground, but only 1.46:1
 * against a lilac segment passing directly behind it.
 *
 * Opaque --hero-bg masked to a PLATEAU, not a ramp: fully opaque out to 72px — past the chip's
 * right edge at 68px — then a 24px fade to nothing. A plain two-stop gradient across the same
 * 96px would already be down to ~29% alpha at that right edge, putting the border back at
 * 1.79:1 and under the 3:1 non-text floor. Black on black: invisible when the canvas is absent,
 * costs nothing.
 */
const HERO_EDGE_MATTE_CLASS =
  "pointer-events-none absolute inset-y-0 left-0 -z-10 w-24 bg-hero-bg [mask-image:linear-gradient(to_right,#000_0,#000_72px,transparent_96px)]";

/**
 * `search` is a slot, not an import: SiteSearch belongs to the projects feature and AGENTS.md
 * forbids one feature importing another. The root route composes the two.
 */
type HomeHeroProps = {
  search: ReactNode;
};

/**
 * Composition and type scale ported from the lab 8 visual round (design-system/labs/8.md),
 * the variant the owner picked. Its palette is deliberately not ported: globals.css keeps its
 * own tokens. Its background effect is here, as `HeroParticleField`.
 *
 * `bg-hero-bg` is the hero, not a backdrop for the canvas: it is server-rendered, so a crawler,
 * a visitor with JS off, one under `prefers-reduced-motion` and any device the canvas gates out
 * all get the same correct black band with legible light copy. Delete <HeroParticleField /> and
 * the hero is plain, never broken — which is also what lets the field's governor retire
 * mid-session without taking the page with it.
 *
 * That opaque black holds at every theme, so the copy cannot use --fg/--muted (dark in the light
 * palette) — it uses the theme-invariant --hero-fg/--hero-muted pair declared in globals.css
 * instead, sized and measured against #000000 there.
 *
 * `PageMain` is not used around this: its fixed `max-w-content px-4 py-12` wrapper would clip the
 * hero to the content column, and the hero runs edge to edge for its background.
 */
/**
 * `h-dvh`, not `min-h-[86svh]`: the owner wants exactly one viewport and no page scroll, and
 * `dvh` — unlike `vh` — tracks the browser chrome collapsing on mobile instead of leaving a
 * scrolling sliver once it does.
 *
 * Padding is asymmetric on purpose, not aesthetic: `pb` reserves `--search-panel-max-h` (globals.css)
 * plus a small margin, so the suggestion panel — absolutely positioned, `top-full` under the
 * search box — always has that much real room below it before it would ever reach the section's
 * own bottom edge. The type scale folds `dvh` into its `clamp()` alongside the existing `vw` term
 * (`min(7.2vw, 8dvh)`) so a short-but-wide viewport (a laptop window resized flat, not just a
 * narrow phone) shrinks the h1 too — `vw` alone never would, and at 5.5rem on a 600px-tall
 * viewport the three-line h1 alone would already be close to the whole budget.
 */
const HERO_PADDING_CLASS =
  "px-6 pt-[clamp(2rem,6dvh,4rem)] pb-[calc(var(--search-panel-max-h)+1.5rem)] sm:px-10";

export function HomeHero({ search }: HomeHeroProps) {
  return (
    <section
      id={HERO_HOST_ID}
      className={`relative isolate flex h-dvh flex-col bg-hero-bg ${HERO_PADDING_CLASS}`}
    >
      <HeroParticleField hostId={HERO_HOST_ID} />
      <div aria-hidden="true" className={HERO_EDGE_MATTE_CLASS} />
      <div aria-hidden="true" className={HERO_VEIL_CLASS} />

      <div className="mx-auto flex w-full max-w-content flex-1 flex-col items-center justify-center gap-[clamp(0.5rem,2.5dvh,2rem)] text-center">
        <p className="font-mono text-[0.8125rem] font-medium uppercase leading-none tracking-[0.18em] text-hero-muted">
          {SITE_NAME}
        </p>

        <h1 className="max-w-[15ch] text-[clamp(2.5rem,min(7.2vw,8dvh),5.5rem)] font-semibold leading-[0.95] tracking-[-0.035em] text-hero-fg">
          {SITE_TAGLINE}
        </h1>

        <p className="max-w-[46ch] text-[clamp(1rem,1.3vw,1.1875rem)] leading-[1.55] text-hero-muted">
          {SEARCH_COPY.invitation}
        </p>

        <div className="w-full max-w-[34rem]">{search}</div>
      </div>
    </section>
  );
}
