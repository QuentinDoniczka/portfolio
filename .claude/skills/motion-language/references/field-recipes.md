# Field Recipes — the paint-layer catalogue

> **Scope check before you open this file.** This site is a portfolio: a field layer belongs to **one band on `/`**, never behind the project grid, a project page or an editorial page. It is also the *last* item in the motion budget, behind the project card, the search and the card→detail transition — see `surfaces.md`. Come back here once that is settled.

A background effect is a **field function** — a value sampled over `(x, y, t, pointer)` — plus a **primitive** that draws it. Change the primitive and the same maths reads as a completely different site. That is the whole generator: pick a family, set its knobs, pick the palette, honour `fx-layer.md`.

Every recipe here is written as *what it is / field / primitive / knobs / dominant cost / governor lever / degrades to / wrong when*. Nothing below is a component to copy — it is a specification to emit.

---

## 0. Pick the family

| The demand sounds like | Family | Rung | JS |
|---|---|---|---|
| "constellation", "network", "connected dots", "nodes" | **A. Node field** | 6 | yes |
| "waves", "silk", "ribbons", "flowing lines", "aurora" | **B. Ribbon mesh** | 6 | yes |
| "gradient that breathes", "liquid", "smoke", "nebula", "shader" | **C. Warped noise** | 6 (WebGL2) | yes |
| "terminal", "matrix", "ASCII", "halftone", "dot matrix" | **D. Glyph halftone** | 6 | yes |
| "spotlight follows my cursor", "grid that lights up" | **E. Projector mask** | 1 | ~20 lines |
| "topographic", "contour lines", "engraved", "blueprint" | **F. Contour plate** | 2 | **none** |
| "the tech stack as decor", "kinetic type wall", "marquee" | **G. Drift wall** | 2 | **none** |
| "cinematic", "film", "video hero" | **H. Video plate** | 1 | none |

**Default to E, F or G.** They cost nothing, they survive every degraded state, and on a recruiter-facing portfolio they are frequently *better* — a wall of real stack names (G) tells a visitor something a particle field never will. Reach for A–D only when the direction genuinely needs a continuous field, and say why.

---

## A. Node field

*The `aether-flow-hero` family.*

**Field** — N free-floating points with constant velocity, reflecting off the edges. Every pair within `linkRadius` is drawn as a segment whose alpha falls off with distance. The pointer repels points inside `pointerRadius` with force ∝ `(radius − d) / radius`.

**Primitive** — `arc()` fills for the nodes, `stroke()` for the links.

**Knobs**

| Knob | Range | Effect |
|---|---|---|
| `density` | 1 node / 9000–20000 px² | crowd vs constellation |
| `linkRadius` | 90–160 CSS px | how woven the mesh reads |
| `speed` | 0.1–0.4 px/frame | ambient drift |
| `pointerRadius` | 120–260 px | how far the cursor's presence is felt |
| `pointerForce` | repel or attract | repel = "it avoids me", attract = "it gathers" |
| `nodeSize` | 1–3 px | dust vs beads |

**Dominant cost** — the link pass is **O(n²)**. 230 nodes = 26k pair tests per frame; 500 nodes = 125k. This is the one family where density and cost are not linear, and it is the reason the pasted reference feels fine at 1080p and dies on a 4K monitor.

**Mandatory correction to the reference**: it compares a *squared* distance against `(width/7) * (height/7)`, a product of dimensions — the units don't match, so the threshold means nothing and drifts with viewport size. Compare squared distance against `linkRadius²`, a constant. Same for the alpha ramp: `1 - d² / linkRadius²`, not `1 - d² / 20000`.

**Governor lever** — spatial hashing if you must keep the look, otherwise cut `density` by √2 (halves nodes *and* quarters pairs). Never DPR: this family is stroke-bound, not fill-bound.

**Budget to write** — "≤ 220 nodes, ≤ 900 drawn segments per frame".

**Degrades to** — a static SVG constellation in the server layer, ~40 nodes, generated once.

**Wrong when** — the site claims craft. This is the single most recognisable "AI hero background" on the internet; a recruiter has seen it forty times this month. If you use it, deform it: asymmetric density, links only to the *k* nearest, or nodes that carry meaning (one per project).

---

## B. Ribbon mesh

*The `aether-ribbon-mesh` family — the closest to a signature look.*

**Field** — `R` horizontal polylines. Each vertex `y` is a sum of sines at different frequencies and phases, multiplied by an **edge envelope** `sin(πx / width)` so every ribbon pins to zero amplitude at both edges. Low-frequency noise modulates frequency and amplitude so the loop never reads as a loop.

**Primitive** — `stroke()` on a polyline, one per ribbon, sampled every `step` px.

**Knobs**

| Knob | Range | Effect |
|---|---|---|
| `layers` | 1–2 | second layer in `multiply` adds depth; a third reads muddy |
| `ribbonCount` | 8–18 per layer | comb vs veil |
| `step` | 4–8 px | smoothness vs cost, linear |
| `freqScale` | 0.002–0.009 | long swell vs tight ripple |
| `ampScale` | 20–70 px | calm vs turbulent |
| `speedScale` | 0.6–1.2 | — |
| `bandOffset` | `height × 0.02–0.05` | ribbon spacing |
| `deflectRadius` | 220–400 px | cursor influence width, gaussian falloff |
| `deflectAmp` | 20–60 px | how much the mesh yields |

**Dominant cost** — total stroked length. No pixel count predicts it; only the governor measures it. DPR ≤ 2, 2M px ceiling.

**Governor lever** — `step × 2` (halves vertices *and* stroke segments), then `ribbonCount × 0.6`. Resolution last.

**Budget to write** — "≤ 18 ribbons × ≤ 160 segments = ≤ 2900 path segments per frame, ≤ 40 live particles".

**Degrades to** — 5–7 of the same curves emitted as server-rendered inline SVG paths, static, revealed once by `stroke-dashoffset`.

**Wrong when** — the copy sits mid-height. Ribbons cross text horizontally, which is exactly where a hairline noise-out is worst (see `fx-layer.md` §6, the worst-pixel rule). Band them above or below the copy, or extend the veil to the full section.

---

## C. Warped noise (WebGL2)

**Field** — simplex noise with **domain warp**: sample noise at a position that is itself offset by a second noise sample. Two warp passes give the "liquid smoke" read; three is invisible and doubles the cost. Coloured by ramping between `--fx-floor` and `--fx-peak` with the accent on the crest.

**Primitive** — a single full-screen triangle derived from `gl_VertexID`. No buffer, no attribute, no geometry.

**Knobs** — `octaves` (2), `warpPasses` (2), `warpStrength` (0.3–1.2), `scale`, `speed`, `crestSharpness` (a `smoothstep` window), plus pointer offset lerped with gaussian falloff and a click ring computed from a single impact-time uniform (**not** a particle system).

**Dominant cost** — fill rate. ~2.9M fragments at DPR 1.5, ~40 ALU. Per-pixel this is the *cheapest* reactive family — the GPU is idle on a static site.

**Governor lever** — resolution, genuinely, here.

**Note on figures** — an ALU count × fragment count compared to vendor throughput is a **computed ceiling, not a measurement**. Real GPUs never hit peak, `exp()`/`pow()` go through reduced-rate special units, drivers serialise. Useful for sizing, not a performance promise. Measure.

**Degrades to** — a static CSS multi-stop radial/conic gradient composition in the server layer. Often 90% as good, which is worth knowing before you write a shader.

**Wrong when** — nobody on the team can read GLSL. An unmaintainable 60-line shader is a liability on a portfolio that must last two years.

---

## D. Glyph halftone

**Field** — a grid of monospace glyphs (`·` `:` `+` `*` `#`) whose density follows a slow scalar field. The cursor is a **light source**: nearby cells climb the glyph ramp and the luminance ramp, distant cells fall back.

**Primitive** — one `fillText` per cell. `ctx.font` set **once**, outside the loop.

**Knobs** — `cellSize` (≥ 22px), `ramp` (the glyph sequence, 4–6 entries), `fieldSpeed`, `lightRadius`, `falloff`.

**Dominant cost** — paint calls. Ceiling **4M px with a DPR floor of 1** — below DPR ≈ 1.5 a mono's stems antialias into mush and the grid stops reading as characters. The floor beats the ceiling; the overrun is bounded memory (28 MB at 3840 CSS px), not time, because cell count and draw calls stay capped.

**Governor lever** — `cellSize × √2`. Halves cells *and* paints. DPR does nothing here.

**Budget to write** — "cell ≥ 22px → ≤ 2600 glyphs per frame at 1440p, one `fillText` per changed cell".

**Hard content rule** — it is a halftone, not a terminal. **Never a fake shell, never a fake log, never invented output.** A background that pretends to print text a recruiter can half-read is a lie about the product.

**Degrades to** — a CSS `repeating-linear-gradient` dot screen.

---

## E. Projector mask — the cheapest reactivity there is

**Field** — none. A `radial-gradient` used as `mask-image`, centred on `--hero-mx` / `--hero-my`.

**Primitive** — CSS. A dot grid (`repeating-linear-gradient` + `background-size`) shows in `--accent` inside the mask radius with a soft falloff, and in `--border` outside. A second, wider, slower dot layer drifts in `translate` for ambience.

**JS** — ~20 lines: write `--hero-mx` / `--hero-my` on the section on `pointermove`, coalesced into a rAF. No render loop, no canvas, **no colour bridge** (the CSS reads `var(--accent)` directly).

**Knobs** — `dotSpacing`, `dotSize`, `radius` (14–28rem), `falloff` (the gradient's mid stop), `driftPeriod`.

**Cost** — one composited mask repaint.

**Degrades to** — the grid plus the slow drift, no projector. Under `reduce` or on mobile that is the whole effect, and it is fine.

**Use this first.** It is rung 1, it answers "I want it to react to my cursor" completely, and it costs one small client file. Nine demands out of ten stop here.

---

## F. Contour plate — zero JS

**Field** — a scalar height field evaluated at build time (a pure function, never at runtime), traced into ~14 isolines.

**Primitive** — **server-rendered inline SVG**. `stroke="var(--accent)"`. Revealed once at load by `stroke-dashoffset`, textured by a **static** `feTurbulence` (fixed `baseFrequency`, never animated). Groups thicken on `:hover`.

**The only family whose effect exists in the prerendered HTML** — visible to a crawler, visible with JS off, visible under `reduce`. Zero client files, zero colour bridge.

**Cost** — one filter rasterisation at mount, composited afterwards.

**Wake it on `:focus-within`** rather than on the pointer, and it answers at the keyboard too — which every pointer-driven family in this file never does.

---

## G. Drift wall — zero JS, and the background *is* information

**Field** — none. Rows of very large real strings drifting at different speeds and directions in `transform` only, on **mutually prime periods** so the loop is never visible. Low opacity, masked out at the centre to clear the reading field.

**Content** — the actual technology strings the site covers, read from `src/content/`. All in the DOM, `aria-hidden`. **Zero invented words** — a wall showing a technology the portfolio doesn't cover disqualifies the whole thing.

**Why it wins arguments** — a recruiter spots the technology they came for *in the decor*. It is the strongest possible answer to "this looks like a template", and it costs nothing.

**Under `reduce`** — the drift stops, the wall stays, complete and legible.

---

## H. Video plate

*The `prisma-hero` family.*

**Composition** — `<video autoPlay loop muted playsInline>` in `object-cover`, a noise overlay in `mix-blend-overlay` at low opacity, and a vertical gradient scrim (`from-black/30 via-transparent to-black/60`) to guarantee copy contrast.

**Non-negotiable on this project**

- **Self-host.** The pasted reference points at somebody else's CloudFront bucket. A third-party origin you don't control is a broken hero the day it 404s.
- **`poster`** is mandatory — it is the LCP candidate, and it is what a visitor sees before the first byte of video lands.
- Under `prefers-reduced-motion: reduce`, **do not play**. Render the poster. `autoPlay` + `reduce` is a straightforward accessibility failure.
- Budget the file: a hero loop over ~2 MB costs more than the effect is worth on a site whose whole pitch is that it loads instantly.
- The scrim replaces the veil of `fx-layer.md` §6, but the same rule applies: **measure the contrast against the composite and write the number**.

**Wrong when** — there is no real footage. Stock video of an abstract gradient is the most template-looking thing on this list.

---

## Orthogonal modifiers

These compose with any of A–D. Each is a knob set, not a family.

### Impulse ring
A press stores `(x, y, age)`. `age` drives an expanding radius; cells/vertices/fragments near the ring front are displaced by a gaussian in `|d − radius|`. **One shared time origin, no per-particle system.** Decay over ~1.2–2s, then null.

### Particle burst
20–40 short-lived points spawned at the press, velocity damped `× 0.98`/frame, alpha = `life / maxLife`. Cap the live count and splice from the tail. It reads as a physical response for ~1s and costs almost nothing — but it is a paint-call cost, so it counts against the second budget.

### Pointer deflection
Gaussian falloff `exp(−(d / radius)²)` — never a hard cutoff, which reads as a mechanical edge. Lerp the pointer with `1 − exp(−k·dt)`, not `× 0.1`: the second is frame-rate dependent and moves faster on a 144Hz monitor.

### Ambient breathing
Two sines on mutually prime periods (e.g. 7.3s and 11.9s). Any single period is visible within thirty seconds, and a visible loop is what makes a background read as a screensaver.

---

## The variant sheet

Fill this before writing a line. It **is** the brief; it is also what the review checks against.

```
Family:            <A–H>            Rung: <1 | 2 | 6>
Why not one rung lower: <one sentence>
Knobs:             <name: value, ...>
Server layer:      <what a visitor sees with JS off — must be presentable>
Palette:           --fx-floor <hex> / --fx-peak <hex> / --fx-accent-rgb <triplet>, both schemes
Envelope check:    veil alpha <n>, copy vs composite <n.nn>:1 light / <n.nn>:1 dark
Out-of-flow audit: <complete list, each with a verdict>
Evaluation budget: <figure>
Paint budget:      <figure>
Dominant cost:     <fill-rate | paint calls | stroke length | pair tests>
Governor lever:    <what gets cut, and why it reduces the dominant cost>
Degrades to:       JS off <…> / reduce <…> / mobile <…> / no context <…>
Keyboard:          <does anything answer :focus-within? if not, say so>
```
