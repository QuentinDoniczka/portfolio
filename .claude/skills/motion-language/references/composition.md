# Composition Recipes — copy, type and entrance over a moving background

`field-recipes.md` covers what moves *behind*. This file covers what sits *on top*: the reveal of the copy, the type scale that survives a live background, and the choreography that ties them together.

Every pasted hero reference reaches for `motion/react` here. Almost none of it needs to.

> **This file is about one band.** The hero is a single section on `/`. For the surfaces a visitor actually spends time on — cards, search, catalogue, project pages — go to `surfaces.md`. Sections 2 (entrance ladder), 5 (buttons and links) and 6 (anti-patterns) apply site-wide; the rest is hero-specific.

---

## 1. Hero anatomy

Freeze the skeleton, vary the treatment. A hero that reorders its own slots is a redesign, not a variant.

1. **eyebrow** — the site name, small, tracked
2. **`h1`** — the *tagline*, never the site name alone. "Ombrustudio" at 7.5rem teaches a recruiter nothing. One `h1` per page.
3. **lead** — one sentence, the invitation
4. **the action** — the search field, centred; it is the vanishing point of the composition
5. **the veil** — under slots 1–4 (`fx-layer.md` §6)
6. **the background** — server layer, then canvas on top

Free per variant: palette, type scale, weight, tracking, measure, vertical rhythm, veil treatment. Frozen: the order, the nature of the five elements, and the fact that the field stays the focal point.

---

## 2. The entrance ladder

**Rung 1 — no entrance at all.** The default for above-the-fold content. SKILL.md §5 is explicit: the hero is visible at paint; delaying LCP for a fade is a self-inflicted Core Web Vitals wound. A hero that is *already there* when the page paints, over a background that is *already moving*, reads faster and more confident than any staggered reveal.

**Rung 2 — CSS `@keyframes` on load, opacity only, ≤ 200ms, no delay on the LCP element.** Use when the direction genuinely needs a settling gesture.

**Rung 3 — `animation-timeline: view()`** for anything below the fold. This is where reveals belong.

**Rung 5 — `motion/react`.** Only for gesture-driven or layout (FLIP) work. A word-by-word entrance is never in this category, whatever the pasted reference does.

### The word / character stagger, without a library

Both pasted references implement this with `motion` + `useInView` + a per-index `delay`. It is rung 2–3 work, and here it costs zero JS.

```tsx
// Server Component. The index is a *dynamic* value, so an inline custom property is
// correct here — AGENTS.md bans style={} for static values, not for computed ones.
<h2 className="reveal-words">
  {text.split(" ").map((word, i) => (
    <span key={`${word}-${i}`} style={{ "--i": i } as React.CSSProperties}>
      {word}{" "}
    </span>
  ))}
</h2>
```

```css
@supports (animation-timeline: view()) {
  .reveal-words > span {
    display: inline-block;
    opacity: 0;                                    /* initial state ONLY behind @supports */
    translate: 0 0.6em;
    animation: hero-word-rise linear both;
    animation-timeline: view();
    animation-range: entry 10% cover 30%;
    /* stagger via range, not delay: a scroll timeline ignores animation-delay */
    animation-range-start: calc(entry 10% + var(--i) * 2%);
  }
}
@keyframes hero-word-rise { to { opacity: 1; translate: 0 0; } }
```

For a **load-time** stagger instead (below the fold is rare for a tagline), `animation-delay: calc(var(--i) * 50ms)` on a rung-2 keyframe, with the whole sequence capped at 400ms.

Rules that hold either way:

- **Stagger 40–60ms between siblings, total sequence ≤ 400ms.** Split by *word*, never by character, above ~6 words: 40 characters × 80ms is a four-second animation and the last letter reads as broken.
- **Never split text a screen reader must read.** Splitting into `<span>`s is safe for AT, but do not insert `aria-hidden` wrappers or per-letter elements that break word boundaries for text selection and search-in-page.
- `white-space` collapses between `inline-block` spans — emit the trailing space inside the span, or set `margin-right: 0.25em` from CSS (not from `style={}`, that one is static).
- **Never leave a word at `opacity: 0`** when the animation doesn't run. Initial state behind `@supports`, always.

### The scroll reveal

Rung 3, and it is the single most common place where a pasted component does rung-3 work with an `IntersectionObserver`. See SKILL.md §1 for the `@supports` fallback pattern — unsupported browsers must land on the **final** state.

---

## 3. Oversized type over a live background

The `prisma-hero` move — a display word at `20vw` bled to the bottom edge — is the highest-impact, lowest-cost thing in any of the pasted references. It needs no JS at all.

```
font-size:      clamp(3rem, 19vw, 16rem)   — viewport-fluid, floored and capped
line-height:    0.85                        — display type only, never body
letter-spacing: -0.07em                     — tightens as size grows
```

Constraints on this project:

- **Clamp both ends.** A raw `20vw` is 96px on a phone and 700px on an ultrawide. The floor keeps it readable; the ceiling keeps it from swallowing the fold.
- **Negative tracking is a display-size effect.** At body size it destroys legibility. Bind it to the same breakpoint as the size.
- **`line-height: 0.85` clips descenders on some faces.** Check `g`, `y`, `p` against the box before shipping.
- **This is the worst-case element for the worst-pixel rule** (`fx-layer.md` §6): a 4rem letter crossing a hairline shows it a filled stem and an empty counter in turn. The average contrast is meaningless. Measure the densest state, in motion.
- **It is usually the LCP element.** No entrance delay on it.

---

## 4. Choreography over a moving field

SKILL.md §4 holds (three layers, one hero per view, minimum properties). Two additions specific to a live background:

**The background is already the ambient layer.** If the field breathes, the copy must not. Adding a hover lift, a shadow settle *and* a drifting field gives three competing ambient signals and the composition reads as noise. Over an FX layer, the copy gets **one** interaction state and nothing idle.

**Reactivity is the entrance.** A field that answers the cursor within 100ms of the first pointer move has already made the "this is alive" point that a staggered fade was trying to make. Do both and you have paid twice for one impression.

---

## 5. Buttons and links over a field

The pasted references use inline `onMouseEnter` handlers writing `e.currentTarget.style.color`. On this project that is three violations at once: it forces a Client Component, it bypasses the tokens, and it never fires for a keyboard user.

```
hover:  CSS only
focus:  focus-visible, same or stronger treatment than hover — never weaker
active: a distinct pressed state, 120–180ms
```

The pill-with-arrow pattern (`gap` growing on hover, the arrow disc scaling) is good, and it is pure CSS:

```html
<a class="group inline-flex items-center gap-2 transition-[gap] duration-(--duration-quick) hover:gap-3 focus-visible:gap-3">
  Label
  <span class="transition-transform duration-(--duration-quick) group-hover:scale-110 group-focus-visible:scale-110">…</span>
</a>
```

`gap` is a layout property. It is the one deliberate exception in this file, and only because the travel is 4px inside an inline-flex box with no siblings to reflow — measure it, and if it shows in the frame chart, animate `translate` on the icon instead.

**Every hover affordance needs its `focus-visible` twin.** A touch device never sees hover, and a keyboard user never sees it either.

---

## 6. Anti-patterns specific to this composition

- A staggered word reveal on the `h1` above the fold — it delays LCP to look busy.
- `mix-blend-difference` on hero copy. Unmeasurable contrast (`fx-layer.md` §6).
- A decorative `h1` ("AETHER") over a real page. The `h1` is the tagline; a background's name is not a heading.
- Hardcoded hex on copy (`color: "#E1E0CC"`) when `--fg` / `--muted` exist and theme correctly.
- `h-screen` on a hero — use `min-h-[100svh]`; `vh` on mobile is measured against the collapsed toolbar and clips the fold.
- An icon library pulled in for two arrows. Inline SVG in a Server Component, `currentColor`, `aria-hidden` (SKILL.md §8).
- A `cn()` helper redefined per file with an untyped `...classes` signature. This project doesn't have one and doesn't need one; if a variant genuinely needs conditional classes, template literals are typed and free.
