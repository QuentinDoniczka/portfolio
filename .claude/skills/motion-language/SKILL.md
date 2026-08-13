---
name: motion-language
description: Motion and inline-SVG reference for this site — the CSS-first escalation ladder, duration/easing tables, choreography rules, reduced-motion tiers, SVG authoring rules, and the on-demand generator for reactive background effects (canvas/WebGL field layers). Load before adding ANY animation, transition, scroll effect, hover micro-interaction, page transition, animated icon, generative or cursor-reactive background. Also load when reviewing motion someone else wrote, or when porting a pasted component from 21st.dev / v0 / a shadcn registry.
---

# Motion Language — Ombrustudio

Motion is a layer over a page that already works. If the markup is not complete, accessible and server-rendered, stop: there is nothing to animate yet.

Timing, easing and choreography tables below are adapted from LottieFiles' `motion-design` skill (MIT) and Material Design 3, then constrained to this project's architecture.

## References — load on demand, not upfront

This file is the spec for element motion. Five reference files carry the parts that only matter for a specific job:

| File | Load when |
|---|---|
| **`references/surfaces.md`** | **First, for almost every motion task.** The motion program of this site surface by surface — project cards, search, card→detail continuity, theme chips, the drawer, the reading pages — and the budget hierarchy that decides where motion goes. |
| `references/fx-layer.md` | The demand is a **background that moves on its own and reacts to the cursor**. Rung 6: the mount gate, the canvas harness, the palette bridge, the readability envelope, the governor. Non-negotiable contract, paid for on twelve lab variants. |
| `references/field-recipes.md` | **Choosing** such a background. Eight parameterised families (node field, ribbon mesh, warped noise, glyph halftone, cursor projector, contour plate, drift wall, video plate), their knobs, costs and degradations — plus the variant sheet to fill before writing code. |
| `references/composition.md` | Copy, display type and entrance choreography **over** a live background. Word/character reveals without a library, oversized type, hover/focus pairs. |
| `references/intake-pasted-components.md` | A component arrives pasted from **21st.dev, v0, a shadcn registry or a chat**. Placement, the fourteen recurring defects, the substitution table, the port procedure. |

**Generating a background on demand** = pick the family in `field-recipes.md` §0, fill the variant sheet at the end of that file, implement on the harness in `fx-layer.md` §9. The sheet is the brief and the review checklist in one.

**But check `surfaces.md` first.** This is a portfolio: one hero band, then a catalogue. A background effect is the *last* item in this site's motion budget, behind the project card, the search, and the card→detail transition. A brief that spends everything on the arrival and nothing on the cards has optimised the wrong five seconds.

## 0. The one constraint that outranks everything

This is a **static vitrine, Server Components by default, exactly two `"use client"` files**. Every animation must survive that. A motion technique that requires a third client component is not "nicer" — it is a bundle regression on a site whose whole value is that it loads instantly and crawls perfectly.

`motion` (v13, `motion/react` — formerly framer-motion) **is installed**. It is the last rung, not the first.

## 1. The Ladder — climb only as far as you must

Try each rung in order. Stop at the first that does the job. **Always state which rung you used and why the one above failed.** An unexplained rung 5 is a rejected diff.

| Rung | Technique | Cost | Covers |
|---|---|---|---|
| **1** | CSS transitions on state — `hover:`, `focus-visible:`, `active:`, `[open]`, `:has()`, `[aria-current]` | 0 JS | Most of a vitrine's motion |
| **2** | CSS `@keyframes` on paint | 0 JS | One-shot entrances |
| **3** | Scroll-driven CSS — `animation-timeline: view()` / `scroll()` | 0 JS, off main thread | Scroll reveals, parallax, progress bars |
| **4** | View Transitions — `@view-transition { navigation: auto; }` | 0 JS | Route-to-route continuity |
| **5** | `motion/react` in a leaf Client Component | **+bundle, +hydration** | Layout/FLIP, gestures, springs, runtime-unknown stagger |
| **6** | **FX layer** — canvas2D / raw WebGL2 in an inert leaf, rAF loop | **+bundle, +CPU/GPU, +battery** | A continuous *field* over `(x, y, t, pointer)`: ambient + cursor-reactive backgrounds |

Rungs 1–5 animate **elements**. Rung 6 animates a **field** — a function sampled every frame — which no CSS expresses. It is not a shortcut past rung 5; it is a different object with a heavier contract, in `references/fx-layer.md`. Never climb to 6 for something an element animation does: a cursor projector (rung 1, ~20 lines) answers "I want it to react to my cursor" completely, and covers most of these demands.

**Rung 5 is allowed only when all of these hold** — otherwise stop and report to the lead:
- the effect is genuinely impossible on rungs 1–4;
- `"use client"` sits on the **smallest leaf**, never a page, layout, or content wrapper;
- the animated content is decorative, or already present in the parent's server-rendered HTML;
- you report the added bundle cost explicitly.

### Rung 3 — the fallback rule that matters

`animation-timeline` is ~85% global (Chrome/Edge 115+, Safari 18+; Firefox still flagged). Unsupported browsers must land on the **final** state, never the initial one. So wrap the *initial* state in the support query, never the final one:

```css
@supports (animation-timeline: view()) {
  .reveal {
    opacity: 0;                              /* initial state ONLY behind @supports */
    translate: 0 1.5rem;
    animation: reveal linear both;           /* `both` is required: without it, scrolling back snaps */
    animation-timeline: view();
    animation-range: entry 15% cover 35%;
  }
}
@keyframes reveal { to { opacity: 1; translate: 0 0; } }
```

`animation-duration` is ignored on a scroll timeline — scroll position drives progress. Omit it.

## 2. Duration

Declare durations as plain custom properties in `:root` (Tailwind v4 has **no** `--duration-*` theme namespace — verified in `node_modules/tailwindcss/theme.css`) and consume them with `duration-(--duration-base)`.

```css
:root {
  --duration-instant: 100ms;  /* tooltip, tiny feedback */
  --duration-quick:   150ms;  /* hover, press, toggle */
  --duration-base:    220ms;  /* card, chip, icon state */
  --duration-slow:    360ms;  /* drawer, overlay, focus shift */
  --duration-page:    450ms;  /* route transition — ceiling for this site */
}
```

| Element | Duration | Why |
|---|---|---|
| Tooltip / micro-feedback | 80–120ms | must feel instant |
| Button press / toggle | 120–180ms | responsive feedback |
| Icon state change | 150–250ms | legible transition |
| Card / chip enter-exit | 200–350ms | spatial awareness |
| Drawer / overlay | 300–400ms | focus shift |
| Route transition | 400–600ms | context switch |

Three modifiers:
- **Distance scales duration** — 100px = base, 200px ≈ 1.3×, 400px ≈ 1.6×.
- **Entrances run 30–50% longer than exits.** Users care about what arrives, not what leaves.
- **Above 500ms on a portfolio reads as slow, not premium.** `--duration-page` is the hard ceiling.

## 3. Easing

Direction dictates the family: **entrance → decelerate** (ease-out), **exit → accelerate** (ease-in), **on-screen state change → both ends smooth** (ease-in-out), **ambient loop → sine-based**. Never `linear` except for continuous loops and scroll timelines.

Expose these through `@theme` — `--ease-*` **is** a real Tailwind v4 namespace, so each one becomes an `ease-<name>` utility:

```css
@theme {
  --ease-standard:   cubic-bezier(0.2, 0, 0, 1);        /* MD3 default, on-screen */
  --ease-emphasized: cubic-bezier(0.05, 0.7, 0.1, 1);   /* entrances, attention */
  --ease-exit:       cubic-bezier(0.3, 0, 1, 1);        /* dismissals */
}
```

**Signature easing:** pick ONE curve for ~80% of the site — here `--ease-standard`. A site with five easings has none.

**Overshoot** (`cubic-bezier(0.175, 0.885, 0.32, 1.275)`) is reserved for playful products. This one is not: a recruiter-facing portfolio reads Premium/Corporate — 0–3% overshoot, or none.

## 4. Choreography

- **Three layers.** Primary (what the eye follows) → secondary (supporting: shadow settling, icon shifting) → ambient (background life). Flat-feeling motion is usually a missing secondary layer, not a wrong duration.
- **One hero per view.** If everything animates, nothing is emphasized.
- **Stagger:** 40–60ms between siblings, **total sequence ≤ 400ms**. The last card in a list must not feel broken.
- **Minimum properties.** One animated property reads direct, two reads polished, three or more reads busy.
- **Secondary follows primary by ~50ms** — a shadow that lands with its card looks pasted on.

## 5. Performance — non-negotiable

- **Animate `transform` and `opacity` only.** Never `width`, `height`, `top`, `left`, `margin`, or anything that triggers layout. `clip-path` and `filter` are composited but not free — use deliberately.
- **Zero CLS.** Motion must never change layout. Reserve space before animating into it.
- **No entrance animation on above-the-fold content.** The hero is visible at paint. Delaying LCP for a fade is a self-inflicted Core Web Vitals wound.
- **Never re-implement a native timeline.** A scroll `IntersectionObserver` or a scroll event listener for a reveal is rung-3 work done wrong.
- **`will-change` only on an element about to animate, and only against measured jank.** It costs memory; it is not a speed-up.

## 6. Reduced motion — tiered, never "off"

`prefers-reduced-motion: reduce` means *reduce*, not *remove*. Cross-fades stay (they convey state), travel and parallax go, loops stop. Never leave a user stuck on an `opacity: 0` initial state.

Declare it **once, globally**, by neutralising the tokens — every future animation then inherits the behaviour instead of re-declaring it:

```css
@media (prefers-reduced-motion: reduce) {
  :root {
    --duration-instant: 1ms; --duration-quick: 1ms; --duration-base: 1ms;
    --duration-slow: 1ms;    --duration-page: 1ms;
  }
  *, *::before, *::after {
    animation-duration: 1ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 1ms !important;
    scroll-behavior: auto !important;
  }
}
```

Then verify: with reduce on, **every element is in its final state and the page is fully usable**. That check is part of the definition of done.

## 7. Content must never hide behind motion

No initial `opacity: 0` that survives when the animation does not run — JS off, unsupported browser, crawler, reduced motion. **The final state is the default; motion is the deviation.** This is a hard SEO rule on this site, not a preference.

## 8. Inline SVG

- **Inline SVG in a Server Component is the default.** No request, no hydration, themeable, ships in the prerendered HTML.
- **No icon library.** This project has no icon dependency and does not need one.
- **Never emoji as a functional icon.**
- `fill="currentColor"` / `stroke="currentColor"` so icons follow `--fg`, `--muted`, `--accent` in both palettes. Never hardcode a hex inside an SVG that must theme.
- Decorative: `aria-hidden="true"` + `focusable="false"`. Meaningful: `role="img"` + `<title>` as first child, wired via `aria-labelledby`.
- Always set `viewBox`; size with Tailwind (`size-5`), not raw `width`/`height` attributes.
- Strip editor cruft (`<metadata>`, `id="Layer_1"`, `xmlns:serif`, inline `style`) from anything pasted in.
- **Animating SVG:** use CSS on SVG children with `transform-box: fill-box; transform-origin: center;`. Avoid SMIL (`<animate>`) — inconsistent and unthemeable. Path morphing (`d`) needs a measured reason.
- **Over ~4 KB of path data**, it stops being an icon: move it to a `.svg` in `public/` served through `next/image` instead of re-inlining it on every render.
- When generating SVG: constrain the prompt to basic shapes, 2–3 colors max, flat/line-art vocabulary. LLMs write clean `rect`/`circle`/`line` and hallucinate dense `path` coordinates — generate, render, review, refine.

## 9. Anti-patterns — reject on sight

- `"use client"` added to a page, layout or content wrapper to enable an animation.
- A JS scroll listener or `IntersectionObserver` for a reveal that rung 3 does natively.
- `animate-pulse` / skeletons on a static site with no loading state to represent.
- Entrance animations delaying LCP on the hero.
- Parallax that hijacks scroll or makes text unreadable mid-travel.
- Hover-only affordances — touch devices never see them.
- Motion durations hardcoded per component instead of read from tokens.
- Transitioning `outline` to transparent, or any effect that hides `:focus-visible`.
- Five different easings across one site.
- Adding a library to solve what `transition-transform` already solves.
- A rAF background loop with no mount gate, no governor, no suspension when the tab is hidden.
- `matchMedia` read into React state to pick colours, or `mix-blend-difference` to "solve" contrast.
- Following a pasted component's install instructions (`shadcn init`, `lucide-react`, `framer-motion`) instead of porting its idea — see `references/intake-pasted-components.md`.

## 10. Checklist before declaring motion done

1. Rung used, and why the rung above was insufficient.
2. Durations and easings read from tokens — zero magic numbers in class strings.
3. `transform`/`opacity` only; CLS unchanged.
4. Reduced-motion verified: final state everywhere, page usable.
5. JS disabled: all content visible, nothing stuck at `opacity: 0`.
6. Focus ring visible during and after every transition.
7. Client component count unchanged — or explicitly argued and approved.
8. `npx tsc --noEmit`, `npm run lint`, `npm run build` all green.
