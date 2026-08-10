# Project Structure
Generated: 2026-08-10 22:25

ombrustudio-front/
├── .claude/
│   ├── agents/
│   │   ├── brainstorm-nextjs.md
│   │   ├── dev-nextjs.md
│   │   ├── devops-nextjs.md
│   │   ├── leaddev-nextjs.md
│   │   ├── refacto-nextjs.md
│   │   └── review-nextjs.md
│   ├── commands/
│   │   └── lead-nextjs.md
│   ├── skills/
│   │   ├── refacto/
│   │   │   └── SKILL.md
│   │   └── update-structure/
│   │       └── SKILL.md
│   ├── settings.local.json
│   └── STRUCTURE.md
├── public/  (0 files)
├── src/
│   ├── app/
│   │   ├── contact/
│   │   │   └── page.tsx
│   │   ├── projects/
│   │   │   └── [slug]/
│   │   │       └── page.tsx
│   │   ├── tags/
│   │   │   └── [theme]/
│   │   │       └── page.tsx
│   │   ├── work/
│   │   │   └── page.tsx
│   │   ├── favicon.ico
│   │   ├── globals.css
│   │   ├── icon.svg
│   │   ├── layout.tsx
│   │   ├── not-found.tsx
│   │   ├── opengraph-image.tsx
│   │   ├── page.tsx
│   │   ├── robots.ts
│   │   └── sitemap.ts
│   ├── components/
│   │   ├── json-ld.tsx
│   │   ├── page-main.tsx
│   │   ├── search-box.tsx
│   │   ├── site-footer.tsx
│   │   ├── site-header.tsx
│   │   └── ui-classes.ts
│   ├── content/
│   │   ├── projects/
│   │   │   ├── projet-app-dotnet-maui/
│   │   │   │   └── index.ts
│   │   │   ├── projet-jeu-unity/
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   ├── site.ts
│   │   └── taxonomy.ts
│   ├── features/
│   │   └── projects/
│   │       ├── components/
│   │       │   ├── project-body.tsx
│   │       │   ├── project-card.tsx
│   │       │   ├── project-grid.tsx
│   │       │   ├── project-search-results-fallback.tsx
│   │       │   ├── project-search-results.tsx
│   │       │   ├── site-search.tsx
│   │       │   ├── theme-chips.tsx
│   │       │   ├── theme-menu.tsx
│   │       │   └── theme-project-list.tsx
│   │       └── suggestions.ts
│   └── lib/
│       ├── fuzzy.ts
│       ├── routes.ts
│       ├── search.ts
│       ├── seo.ts
│       ├── site.ts
│       ├── suggestions.ts
│       ├── taxonomy.ts
│       └── text.ts
├── .dockerignore
├── .env.example
├── .gitignore
├── AGENTS.md
├── CLAUDE.md
├── Dockerfile
├── README.md
├── compose.yaml
├── eslint.config.mjs
├── next.config.ts
├── package-lock.json
├── package.json
├── postcss.config.mjs
└── tsconfig.json

## Conventions

- **`src/app/`** — App Router segments only (`page.tsx`, `layout.tsx`, `not-found.tsx`, and the file conventions `robots.ts`, `sitemap.ts`, `opengraph-image.tsx`, `icon.svg`). Server Components.
- **`src/components/`** — content-agnostic, prop-driven chrome reusable across features. `search-box.tsx` is the only `"use client"` file in the project.
- **`src/content/`** — editorial data and user-facing copy. `content/projects/` holds one folder per project; `content/site.ts` and `content/taxonomy.ts` hold site-wide strings.
- **`src/features/<domain>/`** — domain-specific components and logic. Anything importing `@/content/projects` lives here, not in `src/components/`. No cross-feature imports.
- **`src/lib/`** — pure, domain-agnostic modules (routing helpers, fuzzy matching, text normalization, SEO, taxonomy types).
- Dependency direction: `app` → `features` → `content` / `components` → `lib`.
- Files are kebab-case; component exports are PascalCase and named (no default exports outside App Router files).
