# Labs — 6 directions visuelles en parallèle

**Ce fichier est un prompt.** Il se donne tel quel en entrée à `/lead-nextjs`, qui exécute le protocole décrit ici sans rien demander d'autre.

## 1. Objectif

Produire **6 versions de la page d'accueil**, servies sur `/1` à `/6`, à partir du **même contenu réel**. On les compare côte à côte, on en garde **une**, on supprime les cinq autres et le dossier `labs` avec.

- **3 directions classiques** (`/1` `/2` `/3`) — la mise en page, la typo et l'espace font tout le travail. Motion réduit au fonctionnel : hover, focus.
- **3 directions motion** (`/4` `/5` `/6`) — le mouvement fait partie de la proposition : reveals au scroll, parallaxe, séquences.

Toutes doivent **claquer**. Une variante « classique » n'est pas une variante fade : c'est une variante dont l'effet vient de la composition plutôt que du mouvement. On juge des portfolios, pas des maquettes de documentation.

`src/app/page.tsx` **reste intact** jusqu'à la décision finale.

## 2. Anatomie imposée — les trois éléments que les six partagent

Le layout racine (header + footer) **n'est pas imposé** : les labs s'en affranchissent (voir §4). En revanche ces trois éléments sont obligatoires dans les six variantes, parce que ce sont eux qu'on cherche à valider :

**a. Le burger, en haut à gauche.** Au clic, il ouvre une **colonne verticale sur toute la hauteur, ancrée à gauche**, contenant le catalogue thèmes → projets et les pages du site. C'est la seule surface de navigation. Chaque variante peut la traiter à sa façon — largeur, fond, animation d'ouverture, typo — mais le geste reste celui-là.

**b. La barre de recherche, centrée.** C'est le cœur de la page : le visiteur ne sait pas quoi chercher, on lui donne un champ au milieu et on l'invite à taper. Elle doit rester le point de fuite visuel de l'écran d'accueil, quelle que soit la direction.

**c. Un placeholder qui parle immédiatement.** Un **seul mot**, le plus reconnaissable possible, pas une liste. Il doit venir des technologies réellement couvertes par le site (`unity`, `docker`, `.net`, `c#`, `devops`) — **ne jamais inventer une techno absente du contenu** : un placeholder « wordpress » sur un site qui n'en fait pas est un mensonge que le recruteur découvre en une recherche.

Le placeholder se change **sans toucher au contenu ni aux composants partagés** : `SearchBox` reçoit tout son texte par la prop `copy`. Une variante compose donc son propre champ ainsi, dans son dossier :

```tsx
<SearchBox
  action="/work"
  suggestions={getSearchSuggestions()}
  copy={{ ...SEARCH_BOX_COPY_BASE, placeholder: "unity" }}
  initialQuery=""
/>
```

**d. Les mots qui défilent — dans UNE seule variante.** Sur `/6` (Kinetic Editorial), des mini-mots apparaissent et disparaissent au-dessus ou dans le champ, pour faire comprendre en trois secondes ce qu'on peut taper : `unity` → `docker` → `.net` → `c#` → `devops`. Contraintes :

- **CSS pur, zéro JavaScript.** Les mots sont tous présents dans le HTML prérendu, empilés en `position: absolute`, animés en `opacity` avec des `animation-delay` décalés sur une boucle. Un `IntersectionObserver` ou un `setInterval` est un échec du protocole.
- **Tous les mots restent dans le DOM** — c'est ce qui les garde lisibles par un crawler et par un lecteur d'écran.
- **`prefers-reduced-motion`** : la rotation s'arrête et le premier mot reste affiché. Jamais un champ vide.
- Le conteneur a une hauteur réservée : la rotation ne doit produire aucun décalage de mise en page.

Les cinq autres variantes gardent un placeholder statique. On veut pouvoir juger l'effet **isolément**.

## 3. La règle qui rend le parallélisme possible

Six agents qui écrivent dans `src/app/globals.css` en même temps produisent six conflits. **Aucune variante n'y touche.**

`globals.css` déclare déjà :

```css
@theme inline {
  --color-background: var(--bg);
  --color-foreground: var(--fg);
  /* … */
}
```

Le mot-clé `inline` fait que les utilities Tailwind émettent `var(--bg)` **sans le résoudre au build**. Conséquence : `bg-background` lit la valeur de `--bg` **au point où l'élément se trouve dans l'arbre**. Il suffit donc qu'une variante redéfinisse `--bg`, `--fg`, `--accent`… **sur son propre conteneur** pour re-thémer toute sa sous-arborescence, sans qu'un octet de `globals.css` ne bouge.

Chaque variante `N` possède :

```
src/app/(labs)/N/page.tsx        ← sa page
src/app/(labs)/N/palette.css     ← ses tokens, scopés sous .lab-N
src/app/(labs)/N/*.tsx           ← ses composants propres (barre, drawer, cartes…)
```

et `palette.css` a cette forme, jamais une autre :

```css
.lab-N {
  --bg: #…;  --surface: #…;  --border: #…;  --fg: #…;
  --muted: #…; --accent: #…; --accent-fg: #…; --focus: #…;
  --duration-quick: …; --duration-base: …;   /* motion propre à la variante */
}

@media (prefers-color-scheme: dark) {
  .lab-N { /* les mêmes tokens, palette sombre */ }
}

@media (prefers-reduced-motion: reduce) {
  .lab-N { /* neutralisation des durées */ }
}
```

La page importe son CSS (`import "./palette.css"`) et enveloppe tout dans
`<div data-lab className="lab-N min-h-dvh bg-background text-foreground">`.
Le wrapper **doit** peindre son propre fond : `body` garde la couleur de `:root`, et sans ça la variante flotte sur le fond du site. L'attribut `data-lab` est ce qui déclenche le masquage du chrome racine (§4) — il est obligatoire.

## 4. Se débarrasser du header et du footer racine

Un groupe de routes **ne s'échappe pas** du layout racine : `(labs)/layout.tsx` est imbriqué dedans, donc `SiteHeader` et `SiteFooter` s'afficheraient quand même. Les vrais layouts racine multiples exigeraient de déplacer toutes les pages existantes dans un groupe `(site)` — un refactor du site en production pour une expérience jetable. Non.

À la place, `src/app/(labs)/labs.css`, importé une seule fois par `(labs)/layout.tsx` :

```css
body:has([data-lab]) > header,
body:has([data-lab]) > footer {
  display: none;
}
```

`SiteHeader` et `SiteFooter` sont des enfants directs de `<body>`, donc la règle les atteint sans toucher à leur code.

**Conséquence à respecter absolument :** le burger racine vit **à l'intérieur** de `SiteHeader`, et `SiteDrawer` code son `id="site-drawer"` en dur. Une variante qui réutiliserait `SiteDrawer` créerait un **second élément portant le même id** — HTML invalide, et le verrou de scroll de `globals.css` (`body:has(#site-drawer[open])`) se déclencherait sur le mauvais élément.

Donc : **chaque variante écrit son propre drawer**, dans son dossier, avec un id unique `lab-N-drawer`. Un `<details>`/`<summary>` natif, comme l'original :

- panneau toujours présent dans le HTML prérendu, même fermé — c'est ce qui garde les liens thèmes et projets crawlables sans JS ;
- pas de `aria-expanded` manuel, le `<details>` porte déjà l'état ;
- pas de `DrawerAutoClose` — c'est un composant client, et les labs n'en ajoutent pas ;
- verrou de scroll éventuel : dans le `palette.css` de la variante, ancré sur son propre id.

La duplication est assumée : ces six drawers seront supprimés, et leur traitement fait justement partie de ce qu'on compare.

## 5. Fichiers partagés — interdits en écriture

Une variante qui touche un de ces fichiers casse les cinq autres :

- `src/app/globals.css`
- `src/app/layout.tsx`, `src/app/page.tsx`
- `src/app/(labs)/layout.tsx` et `src/app/(labs)/labs.css` — écrits une seule fois au démarrage
- `src/components/**`, `src/features/**` — **lus et réutilisés, jamais modifiés**
- `src/content/**` — les données éditoriales ne bougent pas
- `src/lib/**`, `src/app/sitemap.ts`, `src/app/robots.ts`

Une variante qui veut un rendu différent d'un composant existant en écrit **sa propre version dans son dossier**.

## 6. Contenu imposé — identique pour les six

La comparaison n'a de sens que si les six affichent la même chose. Chaque variante lit `src/content/` et rend **au minimum** :

1. Le nom du studio et la tagline (`SITE_NAME`, `SITE_TAGLINE`).
2. Le burger + sa colonne de navigation, et le champ de recherche centré (§2).
3. Les quatre thèmes (`THEME_COPY` : Unity, .NET, Web, DevOps) avec label et description.
4. Les projets réels (`getAllProjects()` — deux aujourd'hui). La mise en page doit rester crédible avec deux entrées comme avec douze.
5. Un point de contact (`CONTACT_EMAIL`, `SOCIAL_LINKS`).

**Zéro lorem ipsum, zéro projet inventé, zéro fausse métrique.** Une variante qui affiche « 47 projets livrés » est disqualifiée : on juge une mise en page sur le contenu qui existe vraiment.

## 7. Les six directions

### Classiques

**`/1` — Editorial Minimalism.** Neutres calmes, titraille large, beaucoup de blanc, un seul accent employé avec parcimonie. La hiérarchie typographique fait tout. Références : Linear, Vercel, Stripe. *Piège : une échelle typo timide — le rapport h1/corps doit être franc, sinon c'est du vide, pas de l'espace.*

**`/2` — Warm Editorial.** Argile, crème, terre cuite. Corps en serif, ton humain, faible ego. Références : Claude, Notion, Resend. *Piège : cette direction a besoin de texte pour exister — soigner le rythme des paragraphes.*

**`/3` — Grille suisse.** Grille stricte et visible, très gros titres, filets fins, métadonnées en mono, contraste franc avec un accent unique et saturé. Références : The Verge, Pitchfork, presse imprimée. *Piège : la grille doit tenir en mobile, pas se dissoudre.*

### Motion

**`/4` — Cinematic Dark.** Fond profond, typo surdimensionnée, dégradé maîtrisé, reveals au scroll séquencés, profondeur par parallaxe légère. Références : RunwayML, ElevenLabs. *Piège : le héros est lisible à la peinture — aucune animation d'entrée ne retarde le LCP.*

**`/5` — Terminal-Core animé.** Mono partout, accent phosphore sur fond sombre, curseur, effets de frappe et de balayage, métadonnées façon sortie de commande. Références : Warp, Raycast, Ollama. *Piège : ça vire vite au gadget — le recruteur doit lire un contenu, pas déchiffrer un thème.*

**`/6` — Kinetic Editorial.** Sections collantes qui se relaient au scroll, `animation-timeline: view()` sur les entrées, bandeau défilant, transitions franches. **C'est cette variante qui porte les mots qui défilent (§2d).** Référence : les templates Framer haut de gamme. *Piège : ne jamais confisquer le scroll ni rendre un texte illisible en cours de trajet.*

## 8. Contraintes non négociables

Une variante qui en viole une est écartée, aussi belle soit-elle.

- **Server Components.** Le projet a exactement **deux** fichiers `"use client"`, et les labs n'en ajoutent **aucun**. `SearchBox` est déjà client : on le réutilise, on ne le réécrit pas.
- **Échelle CSS-first** de la skill `motion-language`. Les variantes motion vivent aux barreaux 1 à 3 (transitions, keyframes, `animation-timeline`). Le barreau 5 (`motion/react`) est **interdit dans les labs** : si une direction en a besoin, elle le signale au lead au lieu de l'écrire.
- **`prefers-reduced-motion`** géré par variante, dans son `palette.css`. Réduire, pas supprimer : tout le contenu reste dans son état final et la page reste utilisable.
- **Rien ne se cache derrière une animation.** Pas d'`opacity: 0` initial qui survit si l'animation ne tourne pas (JS coupé, navigateur sans support, crawler). Pour les timelines de scroll, l'état initial va **dans** `@supports (animation-timeline: view())`, jamais l'état final.
- **Accessibilité** : contraste ≥ 4.5:1 pour le corps de texte, ≥ 3:1 pour les bordures de contrôle, focus visible partout, cibles `min-h-11`, HTML sémantique, `aria-label` distinct sur chaque `<nav>`.
- **Les deux palettes**, claire et sombre, livrées ensemble. Le mode sombre est piloté par `prefers-color-scheme` : il n'y a pas de classe `.dark` à accrocher.
- **`noindex`** sur tout le groupe, aucune entrée de sitemap.
- **`typedRoutes`** est actif : lancer `npm run build` **avant** `npx tsc --noEmit` après création des routes, sinon `tsc` travaille sur des types périmés et signale de faux positifs.

## 9. Déroulé

**Préparation** — une seule fois, avant le fan-out, par un seul agent :

1. `src/app/(labs)/layout.tsx` — `robots: { index: false, follow: false }`, importe `labs.css`.
2. `src/app/(labs)/labs.css` — la règle de masquage du §4.
3. `src/app/(labs)/labs/page.tsx` — un index `/labs` listant les six liens, pour comparer vite.

**Fan-out** — six chaînes lancées ensemble, une par variante, chacune isolée dans son dossier :

1. `lead-ux-nextjs` → `design-system/labs/N.md`. Format court : direction, tokens, échelle typo, motion sanctionné. C'est un delta, pas un MASTER complet.
2. `dev-ux-nextjs` → `page.tsx`, `palette.css`, drawer et composants propres.
3. `dev-motion-nextjs` → uniquement `/4` `/5` `/6`, **après** livraison du markup statique.

**Vérification** — `npm run build`, puis `npx tsc --noEmit` et `npm run lint`, une seule fois à la fin sur les six. Les variantes ne partagent aucun fichier : une erreur est forcément locale à l'une d'elles.

**Jugement** — `review-ux-nextjs` passe sur les six et produit une grille commune. Puis décision humaine dans le navigateur, sur `/labs`.

## 10. Grille de jugement

| Critère | Question |
|---|---|
| Test des 5 secondes | Un recruteur comprend-il qui c'est, ce qui est construit, et où aller ? |
| Le geste de recherche | Comprend-il **quoi taper** sans qu'on le lui explique ? |
| Distinction | Est-ce que ça ressemble à un template ? Un item de la checklist anti-slop ? |
| Tenue du contenu | Est-ce que ça tient avec 2 projets ? avec 12 ? |
| Accessibilité | Contrastes chiffrés, focus, clavier, cibles tactiles |
| Performance | LCP non retardé, CLS nul, zéro composant client ajouté |
| Reduced motion | État final partout, page utilisable |
| Les deux palettes | La sombre est-elle pensée, ou subie ? |

Une variante peut gagner sur l'effet et perdre sur la tenue du contenu. C'est le rôle de la grille : séparer les deux.

## 11. Après la décision

1. Le style retenu remonte dans `design-system/MASTER.md` — il devient le contrat du site.
2. Ses tokens migrent de `.lab-N` vers `:root` dans `globals.css`.
3. Sa mise en page migre dans `src/app/page.tsx`. Si son drawer ou sa barre valent mieux que l'existant, ils remplacent `SiteHeader` / `SiteDrawer` — décision explicite, pas par défaut.
4. **`src/app/(labs)/` et `design-system/labs/` sont supprimés.** Ces routes ne survivent pas à l'expérience.
