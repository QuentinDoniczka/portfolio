# Surfaces — the motion program of this portfolio

Read this **before** `field-recipes.md`. A reactive background is one band on one route. This file covers the surfaces a visitor actually spends time on, and it is where most of this site's motion budget belongs.

## The hierarchy that decides where motion goes

The five-second test happens on arrival. **The decision happens in the cards and on the project page.** A recruiter who is impressed by the hero and then cannot tell two projects apart has been entertained, not convinced.

So, in order:

1. `ProjectCard` — the most repeated interactive object on the site
2. Search results appearing / replacing — the site's core interaction
3. Card → project detail continuity
4. `ThemeChips` and the drawer catalogue — orientation
5. The project page's reading rhythm
6. **Then** the hero background

Anything at 6 that costs more than everything at 1–5 combined is a misallocated budget. Say so when it happens.

---

## 0. Three things missing from `globals.css` today

Verified against the current file. Fix these before writing surface motion — otherwise every recipe below hardcodes what should be a token.

- **No `--duration-*` custom properties.** SKILL.md §2 prescribes them; `project-card.tsx` and `theme-chips.tsx` both ship a raw `duration-150` instead. Add the `:root` block.
- **No `--ease-*` in `@theme`.** Everything currently runs on the browser default (`ease`), which is neither of the two curves the spec asks for.
- **No global `prefers-reduced-motion` block.** SKILL.md §6 says declare it once by neutralising the tokens. Until it exists, every animation has to re-declare its own contract, and one of them will forget.

These three are a single small commit, and they are a prerequisite for everything below.

---

## 1. `ProjectCard` — the card is not a target yet

Today the `<article>` carries no interaction state at all, and only the title `<Link>` reacts (`hover:text-accent`). The visitor sees a card, aims at a card, and hits a 20px-tall text link. On touch that is the whole affordance.

**Fix it with the stretched-link pattern — rung 1, zero JS, no extra element:**

```tsx
<article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface
                    transition-[border-color,translate] duration-(--duration-base) ease-standard
                    has-[a:hover]:border-accent has-[a:focus-visible]:border-accent
                    has-[a:hover]:-translate-y-0.5 has-[a:focus-visible]:-translate-y-0.5">
  …
  <Link
    href={projectHref(meta.slug)}
    className="transition-colors duration-(--duration-quick) hover:text-accent
               after:absolute after:inset-0 after:content-['']"
  >
    {meta.title}
  </Link>
```

What this buys, and why each part is there:

- `:has()` puts the state on the card while the **link** stays the only focusable, announced element. No `tabindex`, no click handler, no client component.
- `has-[a:focus-visible]` is the mandatory twin of `has-[a:hover]`. Keyboard users get the same card-level feedback; the global `:focus-visible` outline still draws on the link itself.
- The `after:inset-0` overlay makes the whole card the hit area. It must sit on the link, not the article — otherwise it is a click target with no accessible name.
- **`translate`, not `box-shadow` or `scale`.** A lift of 2px reads; a scale on a card containing an image resamples the image every frame. Never `top`/`margin`.
- One property leading, one supporting (SKILL.md §4: two reads polished, three reads busy). Border colour + lift. Not border + lift + shadow + image zoom.

**The cover image**: if you animate it, `scale(1.03)` on the `<Image>` inside the fixed-height `overflow-hidden` box, `--duration-slow`, and nothing else. This is the one place a third property is defensible, because the image *is* the card's subject.

**Grid entrance**: rung 3, `animation-timeline: view()`, staggered by `--i` per card, range `entry 10% cover 30%`. With two projects in `src/content/projects` today, a stagger is nearly invisible — **do not build it until the catalogue justifies it.** Initial state behind `@supports`, always.

---

## 2. Search — the interaction that carries the site

`SearchBox` is one of exactly two `"use client"` files. It is also the element `ROUND-2.md` §2 makes the hero's vanishing point. Its motion matters more than any background.

- **The suggestion panel** opens and closes. Rung 1, `--duration-quick`, opacity + a 4px `translate`. Never a height animation: it is a layout property and the panel's height depends on result count.
- **Results replacing results** must not flash. Cross-fade only — travel here reads as loading, and there is no loading; the data is static and local.
- **`project-search-results-fallback.tsx` exists.** Whatever it renders must not be an `animate-pulse` skeleton: SKILL.md §9 bans skeletons on a static site with no loading state to represent. A fallback that pulses invents latency that isn't there.
- **The panel escapes every veil.** `position: absolute`, up to 8 rows × ~38px ≈ 300px outside the block's intrinsic height. This is the single most-missed contrast bug on this project — see `fx-layer.md` §6. It bites any route with a painted background under the field.
- **Empty state**: no motion. A result set that arrives at zero should read as an answer, not as a failure to load.

---

## 3. Card → detail — the free win nobody has taken

`ProjectCard` links to `/projects/[slug]`, and both sides show the same cover image. That is the textbook case for **rung 4, View Transitions** — route-to-route continuity, `0 JS`, declared in CSS:

```css
@view-transition { navigation: auto; }
```

with a `view-transition-name` derived from the slug on the cover on both sides. The cover flies from the grid into the detail page and the visitor never loses the thread.

Constraints: `--duration-page` (450ms) is the ceiling; unsupported browsers get an ordinary navigation, which is fine; and the name must be **unique per document** — two cards with the same `view-transition-name` visible at once kills the transition silently.

This is rung 4 and it is unexploited. It is worth more to a visitor than any background in `field-recipes.md`.

---

## 4. `ThemeChips` and the drawer catalogue

`ThemeChips` already carries `aria-current="page"` — the hook rung 1 needs. Today the active and idle states differ by four classes swapped at render, which means **the change between them is instant**. Transition `border-color` and `background-color` on `--duration-quick` so navigating the catalogue feels continuous rather than reloaded.

`min-h-11` is respected. Keep it.

**The drawer is a hard boundary.** `AGENTS.md` is explicit: a native non-modal `<details>`/`<summary>`, deliberately uncontrolled, panel always in the prerendered HTML. Motion on it is allowed only in forms that survive that:

- Style on `[open]` — rung 1, free.
- **Never** animate the panel's `height` from `0`. It requires controlling `open`, which breaks the crawlability that is the whole point of the design.
- `details-content` + `interpolate-size: allow-keywords` is the modern way to do it declaratively without control — check support before shipping, and make the no-support path an instant open, never a broken one.
- `drawer-auto-close.tsx` closes it on route change and Escape, imperatively. Any transition must tolerate being interrupted mid-flight by that.

---

## 5. Project detail

`project-body.tsx` is a reading surface. Reading surfaces want almost no motion.

- Rung 3 reveals on media blocks below the fold, one property, `--duration-base`. Nothing on paragraphs — text that fades in as you read is a reading tax.
- No entrance on the title: it is above the fold and it is the LCP element.
- If there is a stack/meta list, `ThemeChips`-style transitions and nothing more.

---

## 6. Editorial and legal pages

`/a-propos`, `/contact`, `/mentions-legales`, `/conditions-generales`, `not-found.tsx`.

**Motion here is a mistake.** A legal page that animates reads as unserious, and a 404 that animates reads as a joke about a failure. The global View Transition of §3 covers them for free; anything beyond that is a regression. Say no.

---

## 7. Where a field layer is actually justified on this site

One band, on `/`, behind the hero, when — and only when — the static direction has already been judged insufficient in a real comparison (that is what `src/app/(labs)/` exists for). It never runs on `/work`, `/projects/[slug]`, `/tags/[theme]` or any editorial page: those routes are content, and a moving field behind a project grid competes with the exact thing the visitor came to evaluate.

If a demand arrives for "a reactive background on the whole site", the answer is this section, then `field-recipes.md` §0 for the one band.
