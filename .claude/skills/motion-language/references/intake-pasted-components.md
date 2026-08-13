# Intake — porting a pasted component

The genre: a block of TSX arriving from 21st.dev, v0, a shadcn registry or a chat, wrapped in boilerplate that says *"copy-paste this component to `/components/ui`, install `lucide-react` and `framer-motion`."*

**Do not follow those instructions.** They describe a different project. Read the reference for its *idea*, then re-emit it against this codebase.

---

## 1. Answer the boilerplate once

| The prompt asserts | Reality here |
|---|---|
| "The codebase should support shadcn project structure" | It does not, and will not. No `components.json`, no registry, no `cn()` / `clsx` / `tailwind-merge`. |
| "Copy to `/components/ui`" | That folder does not exist. See the placement table below. |
| "Install `lucide-react`" | No. Inline SVG in a Server Component (SKILL.md §8). No icon dependency. |
| "Install `framer-motion`" | Already present as `motion` v13 (`motion/react`). It is **rung 5** — the last resort, not an install step. |
| "Fill assets with Unsplash images" | No stock imagery, no invented content. Real content from `src/content/` or nothing. |
| Tailwind / TypeScript setup | Tailwind v4 + TS strict, already configured. |

Say this once, briefly, and move on. It is not a blocker.

---

## 2. Placement

| What it is | Where it goes |
|---|---|
| Content-agnostic chrome, prop-driven | `src/components/` |
| Anything importing `@/content/projects` | `src/features/<domain>/components/` |
| A route | `src/app/<segment>/page.tsx` |
| The client FX leaf | beside its consumer, named `fx-*.tsx`, **never** in a shared module |
| Pure helpers (noise, easing, field maths) | `src/lib/` — no imports from `app`/`features`/`components` |

Named exports, PascalCase components, kebab-case files. **No default export** outside App Router files — every pasted reference in this genre uses one.

---

## 3. The defect table

Fourteen defects, observed across the three reference components this skill was distilled from. Check each one; they recur near-universally in this genre.

| # | Defect | Seen in | Fix |
|---|---|---|---|
| 1 | Untyped JS in a `.tsx` (`(...classes)`, `useRef(null)`, `class Particle` with no field types) | flow-hero | Full types. No `any`, no implicit `any` params. |
| 2 | `default export` | all three | Named export. |
| 3 | `lucide-react` for two arrows | flow-hero, prisma | Inline SVG, `currentColor`, `viewBox`, `aria-hidden="true" focusable="false"`. |
| 4 | Hardcoded hex / `rgba()` throughout | all three | Tokens. Canvas colours come from computed style via the `--fx-*-rgb` triplet bridge (`fx-layer.md` §5). |
| 5 | `matchMedia('(prefers-color-scheme: dark)')` read into React state | ribbon-mesh | Forbidden. SSR on the wrong branch, first-frame flash, double render. Read the computed style from the canvas element. |
| 6 | `mix-blend-difference` for copy legibility | ribbon-mesh | Forbidden. Luminance envelope + veil ≥ 0.82 alpha, contrast reported as a number. |
| 7 | `ctx.scale(dpr, dpr)` on every resize | ribbon-mesh | `ctx.setTransform(dpr,0,0,dpr,0,0)`. `scale` compounds — 4× after two resizes. |
| 8 | No DPR handling at all; `canvas.width = window.innerWidth` | flow-hero | Blurry on every retina display. |
| 9 | Listeners on `window`; bare `innerWidth` / `innerHeight` globals | flow-hero, ribbon-mesh | Section-scoped, `{ passive: true }`, rect cached by `ResizeObserver` in **document** coordinates. |
| 10 | No `prefers-reduced-motion` path | all three | Gate: under `reduce` the effect does not mount at all. |
| 11 | No `visibilitychange` / `IntersectionObserver` suspension | all three | A hidden tab must not paint. |
| 12 | No performance governor | all three | Median frame time > 22ms over 60 frames → cut the dominant cost, then fade out. |
| 13 | `motion/react` for a 4-item fade-up stagger and a word reveal | flow-hero, prisma | Rung 2–3. CSS keyframes or `animation-timeline: view()`. Zero JS. |
| 14 | `h-screen`; remote third-party media; inline `onMouseEnter` style writes | prisma | `min-h-[100svh]`; self-host with a `poster`; CSS `hover:` + `focus-visible:`. |

Two more that are specific to the node-field maths, worth calling out because they look correct:

- **Unit-confused thresholds** — `aether-flow-hero` compares a *squared* distance against `(width/7) * (height/7)`. The link radius therefore drifts with viewport size and means nothing in particular. Compare `d²` against `linkRadius²`.
- **Frame-rate-dependent lerp** — `this.x += (target - this.x) * 0.1` moves 2.4× faster on a 144Hz monitor. Use `1 - Math.exp(-k * dt)`.

---

## 4. The substitution table

| Pasted | Emit |
|---|---|
| `framer-motion` `variants` + `custom={i}` stagger | CSS `@keyframes` + `animation-delay: calc(var(--i) * 50ms)` |
| `useInView` + `animate` | `animation-timeline: view()` behind `@supports` |
| `useState` for a media query | computed-style read + `change` listener re-read |
| `lucide-react` icon | inline SVG, Server Component |
| `cn(...)` | template literal, or nothing |
| `style={{ color: "#hex" }}` | a token class |
| `style={{ "--i": i }}` | **keep** — a computed value in a custom property is the correct escape hatch |
| `className="h-screen"` | `min-h-[100svh]` |
| `<div>` background wrapper | `<section>` + `aria-hidden` canvas |
| a marketing `h1` from the demo | the real tagline from `src/content/` |

---

## 5. Procedure

1. **Name the family.** Map the reference onto `field-recipes.md` §0. If it doesn't map, you are looking at a new family — write its sheet before writing its code.
2. **Split kept from thrown, in writing.** The report says both. Example, for the ribbon mesh: *kept* — the trigonometry, the edge envelope, the cursor deflection, the click impulse. *Thrown* — `mix-blend-difference`, `matchMedia` in state, `window` listeners, hardcoded colours, the decorative `h1`.
3. **Fill the variant sheet** (`field-recipes.md`, last section). Budgets in figures, dominant cost named, degradation for all four states.
4. **Ship the server layer first.** `dev-ux-nextjs` delivers a complete, presentable page with **zero JS**. If it needs the canvas to look finished, it failed and the canvas is covering for it.
5. **Then the FX leaf**, on the harness in `fx-layer.md` §9. One client file, no content, `aria-hidden`, `pointer-events: none`, `hidden` until the runtime starts.
6. **Measure.** Contrast against the composite in both palettes. Frame time under 4× CPU throttle, governor observed firing.
7. **Verify** — `npx tsc --noEmit`, `npm run lint`, `npm run build`.

---

## 6. The question the boilerplate never asks

Every one of these prompts ends with *"What is the best place to use this component in the app?"* — after already telling you to install it.

On a recruiter-facing portfolio the honest answer is often **nowhere**. A connected-particle field is the most recognisable AI-generated hero on the internet; a recruiter has seen it forty times this month, and it says nothing about the work. Rungs 1–2 of `field-recipes.md` — a cursor projector, a contour plate, a drifting wall of the real stack — cost nothing, survive every degraded state, and are *more* distinctive precisely because they are not the default.

Bring that up before building. Then build whatever is decided, properly.
