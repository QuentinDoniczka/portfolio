# Structure du projet

<!-- STRUCTURE:START -->
```
ombrustudio-front/
├── src/
│   ├── app/
│   │   ├── (labs)/
│   │   │   ├── 8/
│   │   │   │   ├── fx-noise-field.tsx
│   │   │   │   ├── lab8-drawer.tsx
│   │   │   │   ├── lab8-hero-field.tsx
│   │   │   │   ├── lab8-project-panel.tsx
│   │   │   │   ├── lab8-search-field.tsx
│   │   │   │   ├── lab8-theme-list.tsx
│   │   │   │   ├── page.tsx
│   │   │   │   └── palette.css
│   │   │   ├── labs.css
│   │   │   └── layout.tsx
│   │   ├── (with-footer)/
│   │   │   ├── a-propos/
│   │   │   │   └── page.tsx
│   │   │   ├── conditions-generales/
│   │   │   │   └── page.tsx
│   │   │   ├── contact/
│   │   │   │   └── page.tsx
│   │   │   ├── mentions-legales/
│   │   │   │   └── page.tsx
│   │   │   ├── projects/
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx
│   │   │   ├── tags/
│   │   │   │   └── [theme]/
│   │   │   │       └── page.tsx
│   │   │   ├── work/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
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
│   │   ├── drawer-auto-close.tsx
│   │   ├── drawer-pages-nav.tsx
│   │   ├── external-link.tsx
│   │   ├── hero-particle-field.tsx
│   │   ├── json-ld.tsx
│   │   ├── legal-prose.tsx
│   │   ├── page-main.tsx
│   │   ├── search-box.tsx
│   │   ├── site-drawer.tsx
│   │   ├── site-footer.tsx
│   │   └── ui-classes.ts
│   ├── content/
│   │   ├── projects/
│   │   │   ├── carte-acces-massifs-wordpress/
│   │   │   │   └── index.ts
│   │   │   ├── carte-supervision-temps-reel/
│   │   │   │   └── index.ts
│   │   │   ├── portfolio-ombrustudio/
│   │   │   │   └── index.ts
│   │   │   ├── prototype-moba-unity/
│   │   │   │   └── index.ts
│   │   │   ├── refonte-visuelle-mtbrabant/
│   │   │   │   └── index.ts
│   │   │   ├── roguelite-auto-battler-2d/
│   │   │   │   └── index.ts
│   │   │   ├── site-vitrine-dame-destria/
│   │   │   │   └── index.ts
│   │   │   └── index.ts
│   │   ├── legal.ts
│   │   ├── site.ts
│   │   └── taxonomy.ts
│   ├── features/
│   │   ├── home/
│   │   │   └── components/
│   │   │       └── home-hero.tsx
│   │   └── projects/
│   │       ├── components/
│   │       │   ├── project-body.tsx
│   │       │   ├── project-card.tsx
│   │       │   ├── project-grid.tsx
│   │       │   ├── project-search-results-fallback.tsx
│   │       │   ├── project-search-results.tsx
│   │       │   ├── site-search.tsx
│   │       │   ├── theme-chips.tsx
│   │       │   └── theme-drawer-nav.tsx
│   │       └── suggestions.ts
│   └── lib/
│       ├── fuzzy.ts
│       ├── nav.ts
│       ├── routes.ts
│       ├── search.ts
│       ├── seo.ts
│       ├── site.ts
│       ├── suggestions.ts
│       ├── taxonomy.ts
│       └── text.ts
├── Dockerfile
├── compose.yaml
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
└── tsconfig.json
```
<!-- STRUCTURE:END -->
