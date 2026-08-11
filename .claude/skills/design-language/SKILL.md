---
name: design-language
description: Visual design reference for this site — aesthetic families, the anti-slop checklist that kills default AI-frontend fingerprints, token discipline against the existing globals.css, contrast verification method, and the five-second recruiter test. Load before choosing a style, writing tokens, designing a page layout, or reviewing UI for visual quality.
---

# Design Language — Ombrustudio

The audience is **one recruiter, arriving cold, who does not know what to look for**. Every visual decision is judged on whether it helps that person orient within five seconds. Decoration that delays comprehension is a defect, not a flourish.

Data lives elsewhere: query `ui-ux-pro-max` for curated styles, palettes, font pairings and UX rules (`scripts/search.py "<query>" --domain style|color|typography|ux`). Motion is defined in the `motion-language` skill. This file holds the judgment those tools do not have.

## 1. The five-second test

Every page must answer, above the fold, without scrolling and without hover:

| Page | The recruiter must grasp |
|---|---|
| Home | who this is, what they build, and where to go next |
| Theme page | what this skill area contains, and which projects prove it |
| Project page | what the project is, what was actually built, and with what |

If a visual choice makes any of those slower to read, it loses. This test outranks aesthetics, and it outranks personal preference.

## 2. Aesthetic families — name one, commit to it

Anchor the direction in a recognised family, not an adjective salad. Naming the family is what makes a design reviewable: "does this match Editorial Minimalism?" is answerable; "does this look good?" is not.

| Family | Signals | Reference | Risk here |
|---|---|---|---|
| **Editorial Minimalism** | calm neutrals, serif headlines, generous whitespace, restrained accent | Linear, Stripe, Vercel | forgettable if the type scale is timid — the contrast between h1 and body must be decisive |
| **Terminal-Core** | monospace, phosphor accent on dark, dense | Warp, Raycast, Ollama | narrows the audience; reads juvenile when overdone |
| **Warm Editorial** | clay / cream / terracotta, serif body, low-ego | Claude, Notion, Resend | needs real written content to carry it |
| **Data-Dense Pro** | tight spacing, information first | PostHog, ClickHouse | hostile to a first-time visitor — wrong for this audience |
| **Cinematic Dark** | oversized type, gradients, motion-forward | RunwayML, ElevenLabs | motion budget conflicts with the zero-JS architecture |

Pick one. Name 2–3 reference products. Justify against **this audience** in two sentences. Blending two families without saying so is how a site ends up looking generic.

## 3. Anti-slop — the default AI-frontend fingerprint

These are the tells that make a site read as machine-generated. Reject them on sight, in design and in review:

- **Indigo/violet gradient on near-black.** The single most recognisable tell. Note that this project currently ships `--accent: #4f46e5` — exactly that default indigo. Keeping it is allowed, but it must be an argued choice, not an inherited one.
- **Glassmorphic card soup** — `backdrop-blur` on everything, so nothing reads as foreground.
- **Emoji as section icons or bullets.** Inline SVG with `currentColor`, always.
- **The three-column feature grid** with generic icons and eight-word headings.
- **"Built with ❤️"**, rocket emojis, "✨ Powered by AI" footers.
- **Gradient text on headings** as a substitute for typographic hierarchy.
- **Uniform card grids** where every item has identical visual weight — nothing is emphasized, so nothing is read.
- **Hero copy that says nothing**: "Building beautiful digital experiences." Say what was actually built.
- **Five accent colors.** One accent, used sparingly, reads more confident than a palette.
- **Shadow on everything.** Elevation is a hierarchy signal; spend it.

## 4. Token discipline

`src/app/globals.css` already defines the system. **Extend it; never open a parallel one.**

- Existing: `--bg --surface --border --fg --muted --accent --accent-fg --focus`, mirrored under `@media (prefers-color-scheme: dark)`, exposed via `@theme inline`, plus `--radius-card --radius-chip --container-content`.
- **Never a raw hex in a component.** If a value is needed twice, it is a token.
- **Never `style={}` for a static value**, never CSS Modules. Tailwind v4 utilities, tokens in `@theme`.
- **Both palettes are designed together**, never one then the other. Dark mode here is system-driven (`prefers-color-scheme`), not toggled — there is no `.dark` class to hang overrides on.
- New semantic token before new raw value: `--color-accent-subtle` beats `bg-[#eef]`.

## 5. Contrast — state numbers, never assert compliance

- Body text ≥ 4.5:1 against its actual background. Large text (≥18.66px bold / ≥24px) ≥ 3:1.
- **Non-text UI boundaries ≥ 3:1** (WCAG 1.4.11). `--border` carries every control outline on this site — search input, idle chips, buttons — so it must clear 3:1 against **both** `--bg` and `--surface`, in **both** palettes. Any palette change must re-verify all four pairs and report the ratios.
- `--surface` must stay a perceptible step from `--bg` so a card reads as a card without leaning on its border alone.
- **Color is never the only signal.** Pair with an icon, a label, or a weight change.
- Report ratios as numbers. "Contrast is fine" is not a verification.

## 6. Typographic hierarchy

- One family pair, maximum. A third font is a decision to argue, not to make.
- The h1→body size ratio is what makes a page feel designed. Timid scales are the most common failure mode of "clean" minimalism.
- Line length 60–75 characters for prose. `--container-content` exists for this.
- Line-height ~1.2 for headings, ~1.6 for body.
- Letter-spacing: slight negative tracking on large headings only. Never on body.
- Hierarchy comes from size, weight and space — **not** from color alone, and never from a gradient.

## 7. Interaction states — all five, every time

An interactive element is not done until it has: **rest, hover, focus-visible, active, and disabled** (where disabled applies). The most common gap in review is a hover state with no matching `:focus-visible`, which silently makes the element keyboard-invisible.

- Focus ring is currently `2px solid var(--focus)` with 2px offset. Never remove it, never transition it to transparent, never rely on `:focus` alone.
- Touch targets `min-h-11` (44px), per `AGENTS.md`.
- **Never hover-only affordances** — touch devices never see them, so the information must exist without hover.

## 8. Architectural constraints that shape design

Design decisions on this site are architecture decisions. Before specifying a pattern, know:

- **Server Components by default, exactly two `"use client"` files.** Any pattern needing runtime state (carousel, tabs, accordion, modal, command palette, theme toggle) costs a client component. Flag it explicitly so the lead can price it.
- **One navigation surface**: the native non-modal `<details>` drawer, always present in the prerendered HTML. No second nav, no mobile-only menu, no modal.
- **All content is in `src/content/`.** Design for the copy that exists, not for lorem ipsum.
- **SEO is the point.** Nothing that hides content from a crawler, nothing that delays LCP.

## 9. Review checklist

1. Family named, and the page matches it.
2. Zero items from the anti-slop list.
3. Zero raw hex; all values from tokens.
4. Contrast ratios stated as numbers, all four `--border` pairs verified if the palette moved.
5. All five interaction states present on every interactive element.
6. Five-second test passes on every page touched.
7. Both palettes checked, not just the one you were looking at.
8. Client component count unchanged, or explicitly argued.
