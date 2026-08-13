# Rung 6 — The FX Layer

A painted background that is **ambient** (it moves on its own) and **reactive** (it answers the pointer), driven by a `requestAnimationFrame` loop on a `<canvas>`.

This is the rung above `motion/react`, not a detour around it. It exists because rungs 1–5 animate *elements*, and an FX layer animates a *field* — a continuous function of `(x, y, t, pointer)` sampled every frame. No amount of CSS expresses that. But it is also the only rung that can burn a laptop battery behind a paragraph of text, so it carries the heaviest contract in this skill.

Everything below was paid for on `src/app/(labs)/7..12` — twelve variants, each defect found the hard way. Do not re-derive it.

---

## 1. What an FX layer is allowed to be

**It replaces a finished layer. It never fills a hole.**

The server-rendered background (CSS gradients, inline SVG, a drifting wall of real text) must be a complete, presentable composition on its own. The canvas fades in **on top of it**, in `opacity` only, ~400ms, without displacing anything. If the page needs the canvas to look finished, the static layer failed and the canvas is covering for it.

Consequences that follow mechanically:

- A `<canvas>` is never an LCP candidate (LCP candidates are images, `<image>` in SVG, video posters, `background-image`, and text blocks). The `h1` paints first, always.
- No context (locked-down corporate machine, blacklisted GPU) → silent no-op, never a gap.
- Crawler, JS off, `reduce`, mobile → four states, four presentable pages.

---

## 2. Anatomy — five slots, this stacking order

```
--bg  →  server layer  →  canvas  →  veil  →  copy
```

| Slot | Owner | Rule |
|---|---|---|
| 1. Ground | `--bg` token | — |
| 2. Server layer | `dev-ux-nextjs` | Static, tokenised, presentable with zero JS |
| 3. Canvas | `dev-motion-nextjs` | `aria-hidden="true"`, `pointer-events: none`, `hidden` until the runtime starts |
| 4. Veil | `dev-ux-nextjs` | `--bg` at **≥ 0.82 alpha**, sized on the section, not on the copy |
| 5. Copy | already shipped | Never moved, never dimmed, never blended |

The order is what makes the contrast numbers true. It does not follow from taste.

---

## 3. The mount gate

The loop starts only if **every** condition holds, checked at runtime:

| Condition | Rule |
|---|---|
| `prefers-reduced-motion` | `no-preference` **required**. Under `reduce` the effect does not mount **at all** — no frozen frame, no rAF, no listener, no GPU memory. Attach a `change` listener to tear down live. |
| Width | `(min-width: 48rem)` |
| Pointer | `(any-pointer: fine)` — **not** `(pointer: fine)`, which queries the *primary* pointer and kills the effect on a touchscreen laptop that has a trackpad |
| Context | `getContext(...)` non-null |

Mobile sees the server layer. That is a decision, not a regression: a phone has no cursor, so half the effect is dead weight, on the screen where contrast is hardest and battery matters most. The server layer may carry a slow ambient animation (rung 2), so mobile is not static — just not reactive.

---

## 4. The harness — nine non-negotiable pieces

### 4a. Unmask → measure → size

The canvas ships `hidden` in the prerendered HTML. An element in `display: none` returns **zeros** from `getBoundingClientRect()`. Sizing the drawing buffer before removing `hidden` gives a 0 × 0 canvas — a black screen. This is the natural trap of the pattern.

Reveal happens on the **next** frame: going from `display: none` to `opacity: 1` in the same frame fires no transition, and the 400ms fade silently disappears.

**No React state for this.** `useState` lifted in an effect is refused by `npm run lint` (`react-hooks/set-state-in-effect`) and cascades a render on every mount. The canvas renders unconditionally with `hidden`; the runtime unmasks it.

**No `next/dynamic` with `ssr: false`** — build error inside a Server Component in App Router.

### 4b. DPR without compounding

```ts
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);   // correct
ctx.scale(dpr, dpr);                       // BUG: compounds on every resize
```

`ctx.scale` multiplies the existing transform. Resize twice and everything is drawn at 4×. This is a live bug in the pasted `aether-ribbon-mesh` reference and it is invisible until someone drags a window edge.

### 4c. Listeners on the section, never on `window`

`{ passive: true }`, on the hero `<section>`. Rect cached by `ResizeObserver` — one `getBoundingClientRect()` per `pointermove` is a forced reflow.

**Cache the rect in document coordinates, not viewport**: store `rect.left + scrollX` / `rect.top + scrollY`, read `event.pageX` / `event.pageY`. The naive `event.clientX - rect.left` is wrong from the first scroll, and the bug is invisible in testing until someone scrolls.

The canvas is inert. Clicks are listened on the `<section>`, not the canvas — otherwise the layer eats clicks on the search field and the links. Accessibility corollary: *the page* reacts, not a mysterious rectangle. `aria-hidden="true"` alone; no `role`, no `tabindex`.

### 4d. One loop, suspended when unseen

A single rAF, stopped by `IntersectionObserver` (ratio 0) and by `visibilitychange`. A background tab that keeps painting is a bug report waiting to happen.

### 4e. Two budgets, never one

- **Evaluation budget** — how many cells / segments / fragments are *computed*.
- **Paint-call budget** — how many `fillText` / `fillRect` / `stroke` actually *fire*.

The second decides jank. A recipe that quotes one number probably quotes the wrong one. Write both, in figures, in the brief: "≤ 18 ribbons × ≤ 160 segments, ≤ 40 live particles". "Stays light" is not reviewable.

### 4f. The pixel ceiling depends on the dominant cost

There is no universal ceiling. Name what bounds you:

| Dominant cost | Example | Ceiling |
|---|---|---|
| Fill-rate | full-screen shader | DPR ≤ 1.5, **2M px** |
| Paint calls | glyph grid | **4M px**, DPR floor 1 |
| Stroke rasterisation | hairline polylines | DPR ≤ 2, **2M px** |

When a floor and a ceiling collide, **the floor wins** and the overrun is bounded *memory*, not time. At 2560 × 1440 CSS / DPR 1 — the most common desktop configuration — a 2M ceiling would force DPR 0.80, rasterising *below* native and upsampling. A 2px mono stem lands on 1.6 physical pixels and gets interpolated into mush.

### 4g. A paint budget never applies to a box containing text

Capping a hero's `max-height` to bound the repainted surface becomes a truncation risk the moment the copy overflows — and the day it happens is a wide desktop with a three-line `h1`. The budget belongs to **the painted layer**, which has its own bounded height and fades out below it. The section follows its content and never truncates it. Raising the ceiling only moves the cliff.

### 4h. The governor — mandatory, ~12 lines

Median frame time over the first 60 frames > 22ms → cut the dominant cost once. If it persists, stop the loop and leave the server layer.

**The remedy must reduce the dominant cost, not the resolution by reflex.** Halving DPR removes zero paint calls: on a glyph grid the lever is cell size × √2 (which halves cells *and* paints); on a shader it really is resolution.

The exit is **always a ~400ms fade to the server layer, never a cut**. A canvas that vanishes instantly reads as a crash.

Verify the governor fires at least once (DevTools 4× CPU throttle). An unfired governor is dead code and you don't know what it does on the day it matters.

### 4i. Full teardown

rAF cancelled, listeners removed, observers disconnected, `loseContext()` on WebGL.

---

## 5. Colours come from CSS, never from JS

Reading `prefers-color-scheme` through `matchMedia` into React state — what both pasted canvas references do — means SSR on the wrong branch, a flash on the first frame, and a double render. **Forbidden.**

Next to each hex, declare its mirror as **three space-separated 0–1 floats**:

```css
.hero-fx {
  --accent: #4f46e5;
  --fx-accent-rgb: 0.310 0.275 0.898;  /* mirror of --accent, for the canvas */
  --fx-floor: #ffffff;                  /* the bare page ground */
  --fx-peak:  #d8d8e4;                  /* the luminance extreme the effect reaches */
}
```

The client sheet does `.split(" ").map(Number)`: no parser, no `oklch()` / `color-mix()` surprise, no `any`. Read in `useLayoutEffect`, **from the canvas element itself** (not `documentElement`) — the stylesheet is in `<head>`, the scope class is an ancestor, the cascade is resolved, zero wrong-colour frames.

On `matchMedia('(prefers-color-scheme: dark)')` change, **re-read the computed style**. The media query is a signal, never a source of values. No palette lives in JS.

A layer with no JS reader writes no `--fx-*-rgb` triplet — a dead token silently drifts from its hex.

---

## 6. Readability — the luminance envelope

`mix-blend-difference` is **forbidden**. It makes contrast unmeasurable, therefore unreviewable. (Both pasted canvas references use it.)

Instead: an effect declares its envelope with `--fx-floor` and `--fx-peak` and **stays inside it** — no pixel of the effect leaves the interval. Copy sits on a `--bg` veil at **≥ 0.82 alpha**. Contrast is measured against the composite (veil over `--fx-peak`) and **reported as a number**.

**Naming**: `--fx-floor` is the bare ground; `--fx-peak` is the luminance extreme the effect reaches moving away from it. On a light palette the effect goes dark, so `--fx-peak` is the *lower* value. Contrast is always measured against `--fx-peak`, whichever direction. An effect living in both palettes measures **both extremes in both palettes**.

### The orphan-chrome inventory

Any chrome floating outside the veil measures its contrast against the raw effect. Found independently on three separate variants — **a variant that didn't measure it didn't avoid it, it didn't see it.**

- It is not always the drawer `<summary>`. On one variant it was a full-width search band whose rules escaped the veil ellipse: 1.56:1.
- **The `SearchBox` suggestion panel escapes any veil sized on content height.** It is `position: absolute` — up to 8 rows × ~38px ≈ 300px that do not count in the block's intrinsic height. Measured at **1.29:1**. Invisible until someone types a multi-result query, i.e. invisible to any review that just looks at the page.

The fix is structural, and has two valid forms:
1. **Extend the veil to the full remaining height of the section** (same rect as the effect), copy centred inside. Closes the whole class.
2. **A local matte sized on `SearchBox`'s known maximum footprint** (`MAX_SUGGESTIONS` × row height) — for a direction where a full veil would become a white rectangle.

Forbidden in both cases: **sizing the protection on the intrinsic height of the copy.** That number expires at the first extra suggestion.

Cheapest matte: `box-shadow: 0 0 0 0.5rem var(--bg)` — a hard ring of page ground, no blur, no offset, so a matte and not an elevation. A 2px focus ring at 2px offset fits inside.

Do a **complete inventory** of out-of-flow elements, not a spot check: drawer `<summary>`, skip link, open drawer panel, suggestion panel. Some are safe by geometric clearance — verify, don't assume. The canonical form of this bug is *some pixels, some viewport widths, never on a screenshot*: a 4rem letter passing behind a hairline shows it a filled stem and an empty counter in turn. The worst pixel counts, not the average.

---

## 7. Global names collide — prefix everything

Three families, same trap. The App Router **keeps the stylesheet of an already-visited route** during a client navigation, so two routes' sheets coexist in the document.

- **`@keyframes`** — animation names are document-global. `@keyframes hero-drift`, never `@keyframes drift`.
- **`@property`** — a **document** at-rule. Writing it under a scope class does **not** isolate it. Two registrations of the same name with different `initial-value` fight, last bundled wins. **Never register a `--fx-*` name with `@property`** — those names are shared by contract. Animate a locally-named `--hero-fx-edge` instead.
- **JS-driven custom properties** — `--hero-mx`, never `--mx`.

Unregistered custom properties scope normally under a class. That is the whole mechanism.

---

## 8. Banned outright

- `three` — as a dependency or via CDN `<script>`. Uncontrolled third-party origin, no types (so `any`), double-mount in StrictMode, and the live-WebGL-context ceiling is reached by clicking around a few routes.
- Any new npm dependency for an effect.
- `mix-blend-difference` for readability (§6).
- `matchMedia` read into React state (§5).
- `window` listeners for a section-scoped effect (§4c).
- `next/dynamic` with `ssr: false` inside a Server Component.

WebGL is done as **raw WebGL2, single triangle derived from `gl_VertexID`**: no buffer, no attribute, no geometry, `drawArrays(TRIANGLES, 0, 3)`, teardown via `loseContext()`. That is less code than the boilerplate it replaces.

---

## 9. Canonical harness

Adapt this; do not reinvent it. The field function is the only slot that changes between recipes — see `field-recipes.md`.

```tsx
"use client";

import { useEffect, useRef } from "react";

const GATE = "(min-width: 48rem) and (any-pointer: fine)";
const REDUCE = "(prefers-reduced-motion: reduce)";
const GOVERNOR_SAMPLE = 60;
const GOVERNOR_BUDGET_MS = 22;
const FADE_MS = 400;

export type FieldFrame = {
  ctx: CanvasRenderingContext2D;
  width: number;   // CSS px
  height: number;  // CSS px
  time: number;    // seconds, dt-accumulated
  pointer: { x: number; y: number; active: boolean }; // section-local CSS px, lerped
  impulse: { x: number; y: number; age: number } | null; // seconds since press
  palette: readonly [number, number, number][];
  quality: number; // 1 = full, 0.5 = governed down once
};

export type FieldRuntime = {
  /** Read once, after palette + size are known. Allocate here, not per frame. */
  init?: (frame: FieldFrame) => void;
  draw: (frame: FieldFrame) => void;
};

export function useFieldLayer(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  sectionRef: React.RefObject<HTMLElement | null>,
  runtime: FieldRuntime,
  paletteVars: readonly string[],
) {
  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    if (window.matchMedia(REDUCE).matches) return;   // gate: no mount at all
    if (!window.matchMedia(GATE).matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;                                 // gate: silent no-op

    // --- palette bridge: read from the element, never from matchMedia -------
    const readPalette = () => {
      const cs = getComputedStyle(canvas);
      return paletteVars.map((v) => {
        const [r, g, b] = cs.getPropertyValue(v).trim().split(" ").map(Number);
        return [r, g, b] as [number, number, number];
      });
    };
    let palette = readPalette();

    // --- unmask -> measure -> size (order is not negotiable) ----------------
    canvas.hidden = false;
    let width = 0;
    let height = 0;
    let quality = 1;

    const size = () => {
      const rect = section.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2) * quality;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);         // setTransform, NOT scale
    };
    size();

    // --- pointer: document coords, cached rect, section-scoped --------------
    const origin = { x: 0, y: 0 };
    const syncOrigin = () => {
      const r = section.getBoundingClientRect();
      origin.x = r.left + window.scrollX;
      origin.y = r.top + window.scrollY;
    };
    syncOrigin();

    const pointer = { x: width / 2, y: height / 2, tx: width / 2, ty: height / 2, active: false };
    let impulse: { x: number; y: number; age: number } | null = null;

    const onMove = (e: PointerEvent) => {
      pointer.tx = e.pageX - origin.x;
      pointer.ty = e.pageY - origin.y;
      pointer.active = true;
    };
    const onLeave = () => { pointer.active = false; };
    const onDown = (e: PointerEvent) => {
      impulse = { x: e.pageX - origin.x, y: e.pageY - origin.y, age: 0 };
    };

    section.addEventListener("pointermove", onMove, { passive: true });
    section.addEventListener("pointerleave", onLeave, { passive: true });
    section.addEventListener("pointerdown", onDown, { passive: true });

    const ro = new ResizeObserver(() => { size(); syncOrigin(); });
    ro.observe(section);

    // --- loop, suspended when unseen ---------------------------------------
    let raf = 0;
    let running = false;
    let last = performance.now();
    let time = 0;
    const samples: number[] = [];
    let governed = false;

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      time += dt;

      const k = 1 - Math.exp(-9 * dt);                // frame-rate independent lerp
      pointer.x += (pointer.tx - pointer.x) * k;
      pointer.y += (pointer.ty - pointer.y) * k;
      if (impulse) {
        impulse.age += dt;
        if (impulse.age > 2) impulse = null;
      }

      runtime.draw({ ctx, width, height, time, pointer, impulse, palette, quality });

      // --- governor: cut the dominant cost once, then bail out to the server layer
      if (!governed && samples.push(dt * 1000) >= GOVERNOR_SAMPLE) {
        const median = [...samples].sort((a, b) => a - b)[GOVERNOR_SAMPLE >> 1];
        governed = true;
        if (median > GOVERNOR_BUDGET_MS) {
          if (quality === 1) {
            quality = 0.5;                            // <- replace with the recipe's real lever
            size();
            governed = false;
            samples.length = 0;
          } else {
            canvas.style.opacity = "0";               // fade out, never cut
            window.setTimeout(() => { canvas.hidden = true; }, FADE_MS);
            return;
          }
        }
      }

      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    io.observe(section);

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    // --- live theme + reduced-motion changes -------------------------------
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    const onScheme = () => { palette = readPalette(); };
    scheme.addEventListener("change", onScheme);

    const reduce = window.matchMedia(REDUCE);
    const onReduce = () => { if (reduce.matches) { stop(); canvas.hidden = true; } };
    reduce.addEventListener("change", onReduce);

    runtime.init?.({ ctx, width, height, time, pointer, impulse, palette, quality });

    // reveal on the NEXT frame, so the opacity transition actually runs
    requestAnimationFrame(() => { canvas.style.opacity = "1"; });

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      scheme.removeEventListener("change", onScheme);
      reduce.removeEventListener("change", onReduce);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
      section.removeEventListener("pointerdown", onDown);
    };
  }, [canvasRef, sectionRef, runtime, paletteVars]);
}
```

The canvas element itself:

```tsx
<canvas
  ref={canvasRef}
  hidden
  aria-hidden="true"
  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-(--duration-page)"
/>
```

---

## 10. Definition of done — on top of SKILL.md §10

1. Mount gate implemented, all four conditions.
2. Both budgets written in figures.
3. Dominant cost named, ceiling chosen accordingly, governor lever matches it.
4. Governor **observed firing** under 4× CPU throttle.
5. `--fx-floor` / `--fx-peak` declared; contrast measured against the composite and **reported as a number**, in both palettes.
6. Complete out-of-flow inventory done, including the `SearchBox` suggestion panel at maximum footprint.
7. Four degraded states checked: JS off, `reduce`, mobile, no context.
8. Every global name prefixed; no `@property` on an `--fx-*`.
9. Full teardown verified across a client navigation, twice.
