<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Ombrustudio — portfolio vitrine

Site vitrine statique. Pas de back-end, pas d'auth, pas de base de données : tout le contenu vit dans `src/content/`. Cible principale : un recruteur qui arrive sans savoir quoi chercher.

## Où va un fichier

| Dossier | Contenu | Règle |
|---|---|---|
| `src/app/` | segments App Router uniquement (`page.tsx`, `layout.tsx`, `not-found.tsx`, `robots.ts`, `sitemap.ts`, `opengraph-image.tsx`) | Server Components. Le root layout est le **seul** point de composition où le chrome (`components/`) et le contenu métier (`features/`) se rencontrent. |
| `src/components/` | chrome réutilisable, agnostique du contenu | Prop-driven. **N'importe jamais `src/content/`.** |
| `src/content/` | données éditoriales et copy visible | Un dossier par projet sous `content/projects/`. |
| `src/features/<domain>/` | composants et logique métier | Tout ce qui importe `@/content/projects` vit ici, pas dans `components/`. Pas d'import entre features. |
| `src/lib/` | modules purs et agnostiques du domaine | N'importe jamais depuis `app`/`features`/`components`. |

Direction des dépendances : `app` → `features` → `content` / `components` → `lib`.

Fichiers en kebab-case. Exports de composants en PascalCase et **nommés** — pas de default export hors fichiers App Router.

## Frontières à ne jamais violer

- Server Component par défaut. `"use client"` uniquement sur la feuille qui a besoin d'état, d'effet ou d'une API navigateur.
- Un Client Component n'importe jamais un module server-only.
- Le JSON-LD `Organization` reste dans `src/app/page.tsx` — le monter dans le layout l'émettrait sur toutes les routes.

Le projet ne contient que **trois** fichiers `"use client"` :

- `components/search-box.tsx` — la liste de suggestions.
- `components/drawer-auto-close.tsx` — la fermeture impérative du drawer.
- `components/hero-particle-field.tsx` — le champ de particules canvas2D du hero d'accueil, barreau 6 de l'échelle motion. Une boucle `rAF` sur un `<canvas>` est un *champ* échantillonné chaque frame : aucun barreau CSS ne l'exprime. Le fichier n'a ni état React ni rendu : un `useRef`, un effet impératif, un teardown. Il est **additif** — le hero est fini sans lui (`--hero-bg` sert le fond noir en HTML prérendu), donc le portail se dégrade en silence sous `prefers-reduced-motion`, sans JS ou sans contexte 2D. Le `<canvas>` est un élément remplacé : il se dimensionne par ses attributs `width`/`height`, pas par `inset-0`. D'où `size-full` sur l'élément, et le **host** — jamais le canvas — comme seule chose mesurée et observée. Refermer cette boucle a déjà produit un document de 33 millions de pixels de haut.

En ajouter un quatrième doit être une décision consciente, pas un réflexe.

## Navigation

La seule surface de navigation est le drawer gauche (`components/site-drawer.tsx`) : un `<details>`/`<summary>` natif **non-modal**, rendu par le root layout à tous les breakpoints. Pas de backdrop, pas d'`inert`, pas de focus trap, pas d'`aria-expanded` manuel — le `<details>` natif porte déjà l'état ouvert/fermé, l'ajouter à la main serait le bug.

Conséquence structurante : le markup du panneau est **toujours** dans le HTML prérendu, même fermé. C'est ce qui garde chaque lien thème et projet crawlable sans JS, et ce qui garde tout le panneau hors du bundle client. Passer le drawer en composant contrôlé casserait les deux.

- `features/projects/components/theme-drawer-nav.tsx` — le catalogue thèmes → projets. Un thème vide affiche « Bientôt », il n'est jamais masqué.
- `components/drawer-pages-nav.tsx` — les pages du site, sous le catalogue.
- `components/drawer-auto-close.tsx` — la seule chose pour laquelle le drawer a besoin de JS : fermeture au changement de route et à Échap, en impératif. `cacheComponents` conserve l'état DOM du `<details>` d'une navigation à l'autre et le root layout ne se démonte jamais, donc rien ne le referme tout seul.
- Le scroll lock est dans `globals.css`, ancré sur `#site-drawer` et limité à `width < 48rem` — au-delà, le panneau n'occulte pas la page et la bloquer serait une régression.

## Design et motion

Deux skills projet portent les décisions visuelles. Les charger **avant** d'écrire du style ou de l'animation, pas après.

- `design-language` — test des cinq secondes (le visiteur est un recruteur qui arrive sans savoir quoi chercher), familles esthétiques, checklist anti-slop, discipline des tokens, méthode de vérification du contraste, les cinq états d'interaction.
- `motion-language` — l'échelle CSS-first (transitions → keyframes → `animation-timeline: view()` → View Transitions → `motion/react`, puis en tout dernier une couche FX canvas2D/WebGL en boucle `rAF`), tables de durées et d'easings, chorégraphie, contrat `prefers-reduced-motion`, règles SVG inline.

`design-system/MASTER.md`, quand il existe, est le contrat visuel produit par `lead-ux-nextjs` : il prime sur le goût de chacun et se lit avant toute page.

`motion` (v13, `motion/react`) est installé mais **n'est pas le défaut** : c'est l'avant-dernier barreau de l'échelle. Une animation qui crée un quatrième fichier `"use client"` se justifie ou ne se fait pas.

## Contraintes projet

- Tailwind v4 uniquement. Tokens dans `globals.css` via `@theme`. Pas de CSS Modules, pas de `style={}` pour des valeurs statiques.
- TypeScript strict : pas de `any`, pas de `@ts-ignore`, pas de cast `as` de confort.
- Accessibilité obligatoire : HTML sémantique, `aria-label` distinct sur chaque landmark `<nav>`, focus visible, cibles tactiles `min-h-11`.
- `typedRoutes: true` — lancer `npm run build` **avant** `tsc --noEmit` après avoir ajouté une route, sinon `tsc` travaille sur des types de routes périmés et signale de faux positifs.
- `IS_INDEXABLE` est piloté par `NEXT_PUBLIC_INDEXABLE` et vaut `false` tant que la copy est en placeholder : `robots.ts` renvoie alors `Disallow: /`. Attendu, pas un défaut.
