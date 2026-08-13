# Labs — Round 2 : le fond réagit

**Ce fichier est un prompt.** Il complète `design-system/labs/README.md` (round 1) et ne le remplace pas. Tout ce qui n'est pas amendé ici reste en vigueur : isolation des fichiers, `@theme inline` scopé sur `.lab-N`, drawer propre à id unique, `SearchBox` réutilisé tel quel, contenu réel imposé, `noindex`, deux palettes.

---

## 0. Diagnostic — pourquoi le round 1 est décevant en motion

Le verdict « `/4` `/5` `/6` sont plats » n'est pas un échec d'exécution : c'est le protocole qui l'a produit. `4.md` §5 écrit noir sur blanc « Barreau 0 — le héros entier : rien ne bouge tant que le visiteur ne fait rien », `6.md` §1 refuse explicitement mesh gradient et curseur custom, et les deux mettent **toute** l'animation sous la ligne de flottaison, déclenchée au scroll. Dans les trois secondes qui sont jugées, une implémentation correcte du spec rend une page immobile.

Le round 2 renverse **une seule règle** :

> Le héros a le droit d'être **ambiant** (il bouge tout seul) et **réactif** (il répond au curseur), dès `t=0`.

Ce n'est pas « on ajoute des shaders ». C'est la levée de l'interdit, et chaque variante doit ensuite argumenter son moyen en descendant l'échelle `motion-language`, pas en la sautant.

Deuxième correctif hérité : le `h1` doit être `SITE_TAGLINE`, jamais `SITE_NAME` seul. « Ombrustudio » en 7.5rem n'apprend rien à un recruteur.

---

## 1. Le contrat FX — identique dans les six variantes

Six agents qui inventent chacun leur runtime canvas rendent la comparaison illisible. Le contrat ci-dessous est **recopié verbatim** dans chaque dossier de variante (duplication volontaire, l'isolation des fichiers prime), et toute déviation doit être écrite et justifiée dans le `N.md` de la variante.

### 1a. La feuille cliente — une par variante, au maximum

Amendement au README §8 :

> Le round 2 autorise **exactement une** feuille `"use client"` par variante, dans le dossier de la variante, nommée `fx-*.tsx`. Elle ne rend **aucun contenu**, ne contient **aucun texte**, porte `aria-hidden="true"` et `pointer-events: none`, et **rend son élément inerte, `hidden`, jusqu'à ce que le runtime démarre**. Une variante qui atteint son effet sans elle ne doit pas l'avoir. Le compte de fichiers `"use client"` du site reste à 2 tant qu'aucun lab n'est promu.

**Corrigé après `/8` : la rédaction initiale disait « retourne `null` au premier rendu ». C'était faux.** Ce motif s'implémente avec un `useState` levé dans un effet, et `npm run lint` le refuse — `react-hooks/set-state-in-effect`, une cascade de rendus à chaque montage. La feuille ne porte donc **aucun state React** : le `<canvas>` est rendu inconditionnellement avec `hidden`, et le runtime le démasque. `/7`, `/11` et `/12` montent tous leur calque ainsi.

L'intention est intacte et c'est elle qui compte : l'élément est en `display: none` dans le HTML prérendu, il ne peint rien, n'occupe aucune place, est `aria-hidden`, et **ne cache aucun contenu porteur d'information**. La garantie LCP du §1b ne bouge pas non plus, pour deux raisons indépendantes : un `<canvas>` n'est d'aucun des types candidats au LCP (images, `<image>` SVG, posters de vidéo, `background-image`, blocs de texte), et un élément en `display: none` n'est candidat à rien.

Trois conséquences du motif, qui sont des bugs si on les manque (trouvées par `/8`) :

- **L'ordre démasquer → mesurer → dimensionner n'est pas négociable.** Un élément `hidden` est en `display: none` et son `getBoundingClientRect()` renvoie des zéros. Dimensionner le drawing buffer avant de retirer `hidden` donne un canvas 0 × 0, donc un écran noir. C'est le piège naturel du motif.
- **La révélation se fait à la frame suivante.** Passer de `display: none` à `opacity: 1` dans la même frame ne déclenche aucune transition : le fondu de 400 ms du §1b disparaîtrait purement et simplement. On retire `hidden`, on dessine la frame 0, on met `opacity: 1` au rAF d'après — la boucle tourne déjà et la première image est complète.
- **`hidden` reste posé tant que le gate, le contexte et la compilation n'ont pas réussi.** C'est ce qui rend le no-op silencieux littéral, sans une ligne de nettoyage : « pas de WebGL2 » devient une absence d'action plutôt qu'un retrait d'élément.

- **Pas de `next/dynamic` avec `ssr: false`** — erreur de build dans un Server Component en App Router. Une feuille cliente qui retourne `null` au premier rendu suffit et ne coûte qu'un fichier.
- Le module de l'effet vit **dans le dossier de la variante**, jamais dans un module partagé : `/1`–`/6` doivent rester à zéro JS ajouté et le chunk commun ne doit pas grossir.
- **Interdits** : `three` (ni en dépendance, ni par `<script>` CDN — origine tierce non contrôlée, r128 de 2021, pas de types donc `any`, double-montage en StrictMode, plafond de contextes WebGL vivants atteint en cliquant dans `/labs`), `motion/react` (barreau 5, interdit dans les labs), toute dépendance npm nouvelle.
- Le WebGL se fait en **WebGL2 brut, triangle unique dérivé de `gl_VertexID`** : pas de buffer, pas d'attribut, pas de géométrie, `drawArrays(TRIANGLES, 0, 3)`, teardown par `loseContext()`. C'est moins de code que le boilerplate three qu'il remplace.

### 1b. Le fond est **toujours** rendu par le serveur

L'effet **remplace** une couche déjà finie, il ne remplit pas un trou.

- La couche serveur (CSS et/ou SVG inline) est une composition statique, dérivée des tokens, **présentable telle quelle**. Chaque `N.md` porte une capture JS coupé.
- Le canvas apparaît par-dessus, en `opacity` seule, ~400ms, jamais en déplaçant quoi que ce soit.
- `<canvas>` n'est pas un candidat LCP : le `h1` et le champ sont peints avant, toujours.
- Contexte WebGL `null` (machine d'entreprise verrouillée, GPU blacklisté) → no-op silencieux, jamais un trou.

### 1c. Gating du montage

L'effet ne se monte que si **toutes** ces conditions sont vraies, vérifiées à l'exécution avant de démarrer la boucle :

| Condition | Règle |
|---|---|
| `prefers-reduced-motion` | `no-preference` **obligatoire**. Sous `reduce` l'effet **ne se monte pas du tout** — pas de frame figée, pas de rAF, pas d'écouteur, pas de mémoire GPU. La couche serveur est ce que voit l'utilisateur, et elle est bonne. Écouteur `change` pour démonter à chaud. |
| Largeur | `(min-width: 48rem)`. |
| Pointeur | `(any-pointer: fine)`. **Corrigé après `/8`** : `(pointer: fine)` interroge le pointeur *primaire* et tue l'effet sur un portable à écran tactile, qui a pourtant un trackpad. Combiné à la porte de largeur, `any-pointer` cible ce qu'on veut vraiment — une machine avec un curseur précis. Un téléphone n'a pas de curseur : la moitié réactive est morte, il ne resterait qu'une consommation de batterie derrière du texte, sur l'écran où le contraste est le plus dur. **Sur mobile on voit la couche serveur, c'est voulu et écrit.** La couche serveur a le droit de porter une animation ambiante lente (barreau 2), donc mobile n'est pas mort, juste non réactif. |
| Contexte | `getContext` non nul. |

### 1d. Pointeur, boucle, budget

- Écouteurs sur la `<section>` du héros, **jamais sur `window`**, en `{ passive: true }`. Rect mis en cache par `ResizeObserver` — un `getBoundingClientRect()` par `pointermove` est un reflow forcé.
- **Le rect en cache est en coordonnées document, pas viewport.** On cache `rect.left + scrollX` / `rect.top + scrollY` et on lit `event.pageX` / `event.pageY`. La formule naïve `event.clientX - rect.left` est fausse dès le premier scroll, et le bug est invisible en test tant qu'on ne scrolle pas.
- **Tout nom global est préfixé par la variante.** Trois familles, trois pièges de la même nature :
  - **`@keyframes`** — les noms d'animation sont **globaux au document**, et l'App Router **conserve la feuille CSS d'une route déjà visitée** pendant une navigation client. Aller de `/6` à `/10` laisse les deux feuilles dans le document : deux `@keyframes drift` s'écrasent. Donc `@keyframes lab10-drift`, jamais `@keyframes drift`. **Vaut aussi pour tout code porté du round 1** : renommer les `lab6-*` en `lab10-*` fait partie du port, ce n'est pas cosmétique. Trouvé par `/10`.
  - **`@property`** — at-rule de **document** : l'écrire sous `.lab-N` ne l'isole pas. Six labs qui enregistrent le même nom avec des `initial-value` différentes se marchent dessus, la dernière du bundle gagne.
  - **Les custom properties pilotées depuis le JS** : `--lab8-mx`, jamais `--mx`.

  **Corollaire, trouvé par `/8` : il est interdit d'enregistrer un `--fx-*` avec `@property`.** Ces noms-là sont imposés par le §1e, donc partagés par les six variantes. Tant qu'ils restent de simples déclarations sous `.lab-N` ils sont scopés à l'élément et ne collisionnent pas ; le jour où l'un des six les enregistre — typiquement pour interpoler un `--fx-edge` — il impose son type et son `initial-value` aux cinq autres. Une variante qui doit animer une valeur d'enveloppe anime `--labN-fx-edge`, distincte du token de contrat. C'est précisément le nom imposé par le contrat qu'on est tenté d'enregistrer : d'où la règle. `@property` est une at-rule de **document** : l'écrire sous `.lab-N` ne l'isole pas. Six labs qui enregistrent le même nom en parallèle avec des `initial-value` différentes se marchent dessus et la dernière du bundle gagne. Les custom properties non enregistrées de `palette.css` ne sont pas concernées : elles se scopent normalement sous `.lab-N`, c'est tout le mécanisme du round 1.
- **Le canvas est inerte** (`pointer-events: none`). Le clic qui déclenche une onde est écouté sur la `<section>`, pas sur le canvas : sinon la couche mange les clics sur le champ et les liens. Corollaire d'accessibilité : c'est *la page* qui réagit, pas un rectangle mystérieux. `aria-hidden="true"` seul suffit, pas de `role`, pas de `tabindex`.
- Une seule boucle rAF, arrêtée par `IntersectionObserver` (ratio 0) et par `visibilitychange`.
- **Le plafond de pixels dépend du coût dominant, et chaque variante doit dire lequel la borne.** Corrigé après `/12`, qui a montré qu'un plafond unique facturait la mauvaise chose :
  - **Effet borné par le fill-rate** (shader plein écran, `/8`) : DPR ≤ 1.5, **plafond 2M pixels**. Chaque pixel coûte du temps, le plafond est un plafond de temps.
  - **Effet borné par les appels de peinture** (grille de glyphes, `/12`) : **plafond 4M pixels, plancher DPR 1**. Les deux deviennent incompatibles dès qu'un héros dépasse 4M px CSS — **c'est le plancher qui gagne**, et le surcoût est de la mémoire bornée (28 Mo à 3840 px CSS), pas du temps, puisque le nombre de cellules et les appels de dessin restent plafonnés. Chiffre qui tranche la question : en **2560 × 1440 CSS à DPR 1**, la configuration de bureau la plus répandue, un plafond 2M imposerait un DPR de 0,80 — une rastérisation *sous* le natif, puis un rééchantillonnage à la hausse ; un fût de mono de 2px tombe sur 1,6 pixel physique et se fait interpoler. Agrandir le backing store y coûte de la **mémoire** (4M × 4 o = 16 Mo), pas du temps — le temps est fixé par le nombre de `fillText`. Et la primitive est un glyphe : sous DPR ≈ 1.5 les fûts d'un mono s'anticrénellent en bouillie et la trame cesse de lire comme des caractères.
  - **Effet borné par la rastérisation de traits** (polylignes hairline, `/11`) : DPR ≤ 2, plafond 2M pixels. Le coût suit la **longueur totale de trait**, pas la surface couverte — aucun compte de pixels ne le prédit, seul le gouverneur le mesure.
- **Un budget de peinture ne s'applique jamais à une boîte qui contient du texte.** Trouvé sur `/7` : un `max-height` posé sur le héros pour borner la surface repeinte devient un risque de troncature dès que la copy dépasse la hauteur prévue — et sur `/7` ce jour-là était le desktop large avec un `h1` sur trois lignes, sans même un dropdown ouvert. Le budget porte sur **le calque peint**, qui a sa propre hauteur bornée et s'estompe en dessous ; la section, elle, suit son contenu et ne le tronque jamais. Les deux n'étaient confondus que parce qu'ils partageaient une boîte. Relever le plafond ne fait que déplacer la falaise.
- **Deux budgets distincts, jamais un seul** (généralisé depuis `/12`) : le budget de **grille / évaluation** (combien de cellules, de segments, de fragments sont calculés) et le budget d'**appels de peinture** (combien de `fillText`, `fillRect`, `stroke` partent réellement). C'est le second qui décide du jank. Une variante qui n'annonce qu'un seul chiffre annonce probablement le mauvais.
- **Le remède du gouverneur doit réduire le coût dominant, pas la résolution par réflexe.** Diviser le DPR ne retire aucun appel de peinture : sur `/12` le levier est la **taille de cellule × √2** (qui divise par deux les cellules *et* les peintures), sur `/8` c'est bien la résolution. Même déclencheur pour tous (médiane > 22 ms sur 60 frames), et **la sortie est toujours un fondu de ~400 ms vers la couche serveur, jamais une coupure** : un canvas qui disparaît d'un coup se lit comme un crash.
- **Chaque variante chiffre son budget par frame dans son `N.md`** (« ≤ 18 rubans × ≤ 160 segments », « ≤ 2600 glyphes »). « Rester léger » n'est pas revuable.
- **Gouverneur obligatoire** (~12 lignes) : temps de frame médian sur les 60 premières frames > 22ms → on divise la résolution par deux une fois ; si ça persiste, on arrête la boucle et on laisse la couche serveur. C'est la différence entre « impressionnant » et « son site a fait hurler mon ventilateur ».
- Teardown complet au démontage : rAF annulé, écouteurs retirés, observers déconnectés, `loseContext()` en WebGL.

### 1e. Les couleurs viennent de `palette.css`, jamais du JS

Les deux références pastées lisent `prefers-color-scheme` via `matchMedia` dans un state React : SSR sur la mauvaise branche, flash à la première frame, double rendu. Interdit.

`palette.css` déclare, à côté de chaque hex, son miroir en **trois flottants 0–1 séparés par des espaces** :

```css
.lab-N {
  --accent: #e8a35c;
  --fx-accent-rgb: 0.910 0.639 0.361;   /* miroir de --accent, pour le canvas */
  --fx-floor: #0b0c0e;                   /* luminance plancher de l'effet */
  --fx-peak:  #24303a;                   /* luminance plafond de l'effet */
}
```

**Les variantes sans JS n'écrivent pas ces triplets.** `/9` et `/10` n'ont aucun lecteur : un `--fx-*-rgb` y serait un token mort qui dériverait silencieusement de son hex. Déviation assumée et écrite, pas un oubli.

La feuille cliente fait `.split(" ").map(Number)` : pas de parseur, pas de surprise `oklch()`/`color-mix()`, pas de `any`. Lecture en `useLayoutEffect`, **depuis l'élément du canvas lui-même** (pas `documentElement`) : la feuille importée est dans le `<head>`, `.lab-N` est un ancêtre, la cascade est résolue, aucune frame de mauvaise couleur. Au changement de `matchMedia('(prefers-color-scheme: dark)')` on **relit le computed style** — le media query est un signal, jamais une source de valeurs. Aucune palette ne vit en JS.

### 1f. Lisibilité — l'enveloppe de luminance

`mix-blend-difference` est **interdit** : il rend le contraste non mesurable, donc non revuable.

À la place, le mécanisme déjà éprouvé dans `4.md` §2, généralisé :

> Un effet déclare son enveloppe de luminance par deux tokens, `--fx-floor` et `--fx-peak`, et **s'y tient** : aucun pixel de l'effet ne sort de l'intervalle. La copy du héros est posée sur un voile `--bg` à **≥ 0.82 d'alpha**. Le contraste se mesure contre le composite (voile sur `--fx-peak`), et se **reporte en chiffre** dans le `N.md`.

**Convention de nommage, fixée après `/11`** : les deux noms ne désignent pas « sombre » et « clair », ils désignent une origine et une extrémité. `--fx-floor` est le **fond nu** (la page sans effet), `--fx-peak` est **l'extrême de luminance que l'effet peut atteindre en s'en écartant**. Sur une palette claire, l'effet va vers le sombre : `--fx-peak` est alors la valeur la plus *basse*. Le contraste se mesure toujours contre `--fx-peak`, quel que soit le sens. Une variante qui vit dans les deux palettes mesure **les deux extrêmes dans les deux palettes** — c'est la remarque de `/8`, et elle est juste : sur fond clair, c'est l'encre sombre contre `--fx-floor` qui souffre.

**Ordre d'empilement, fixé après `/11`** (c'est lui qui rend les chiffres vrais, il ne se déduit pas) :

```
fond (--bg)  →  couche serveur  →  canvas  →  voile  →  copy du héros
```

Tout élément de chrome qui flotte hors du voile (le `<summary>` du drawer en `fixed`, typiquement) doit être posé sur `--bg` pur par une matte locale : sinon son contraste se mesure contre l'effet et passe sous 3:1.

**Ce défaut a été trouvé indépendamment sur `/8`, `/9` et `/10`. Une variante qui ne l'a pas mesuré ne l'a pas évité, elle ne l'a pas vu.** Trois choses apprises :

- **Ce n'est pas toujours le `<summary>`.** `/9` a trouvé que c'était sa bande de recherche pleine largeur, dont les filets sortent de l'ellipse du voile à gauche et à droite : 1,56:1. Chercher ce qui échappe au masque *de sa propre variante*, pas le suspect canonique.
- **Le panneau de suggestions de `SearchBox` échappe à tout voile dimensionné sur la hauteur du contenu**, et c'est le cas le plus vicieux parce qu'il vient d'un composant partagé, donc il concerne potentiellement les six. Le panneau est en `position: absolute` : jusqu'à 8 résultats × ~38px ≈ 300px qui **ne comptent pas dans la hauteur intrinsèque** du bloc de copy. Un voile calé sur cette hauteur laisse donc le panneau déborder sur l'effet nu — mesuré à **1,29:1** sur `/11`. Invisible tant qu'on ne tape pas une requête à plusieurs résultats, c'est-à-dire invisible dans toute revue qui se contente de regarder la page. **Le correctif est structurel, pas ponctuel**, et il a deux formes valides selon la variante :

- **Étendre le voile à toute la hauteur restante de la section** (même rect que l'effet), la copy se centrant dedans. C'est le correctif de `/11`, et il ferme la classe entière.
- **Une matte locale dimensionnée sur l'empreinte maximale connue de `SearchBox`** (`MAX_SUGGESTIONS` × hauteur de rangée), et non sur la hauteur du contenu. C'est le correctif de `/10`, qui a **refusé** le premier : son voile est un petit projecteur *par choix de direction* (« le héros brûle un trou dans le mur »), et l'étendre l'aurait transformé en rectangle blanc. Refuser un correctif générique qui détruit la direction, et en trouver un qui tienne la même garantie, est la bonne réponse.

Ce qui est interdit dans les deux cas est identique : **dimensionner la protection sur la hauteur intrinsèque de la copy.** C'est ce chiffre-là qui périme à la première suggestion de plus.
- **Inventaire complet à faire, pas un coup de sonde.** Sur `/11` l'ensemble des éléments hors flux normal est exactement : le `<summary>` du drawer, le lien d'évitement du layout racine, le panneau du drawer ouvert, le panneau de suggestions. Deux étaient sains par dégagement géométrique — vérifié, pas supposé — et deux étaient en défaut. Le panneau du drawer ouvert n'était en défaut **qu'à certaines largeurs de viewport** : son bord droit tombe tantôt dans le voile, tantôt sur la hachure nue. C'est la forme canonique de ce bug — certains pixels, certaines largeurs, jamais sur une capture.
- **La matte la moins chère est `box-shadow: 0 0 0 0.5rem var(--bg)`** — un anneau franc de fond de page, sans flou ni décalage, donc une matte et pas une élévation. Un anneau de focus de 2px à 2px d'offset tient à l'intérieur. Une variante qui s'était interdit tout `box-shadow` amende la règle en commentaire plutôt que de laisser la contradiction.
- **Le défaut est invisible sur une capture immobile.** Une lettre de 4rem qui passe derrière un filet lui présente successivement un fût plein et un contre-poinçon vide : le trait est noyé sur une portion de son tracé et net sur le reste. Une moyenne ne veut rien dire, **c'est le pire pixel qui compte**. Se vérifie en mouvement, ou en échantillonnant l'état le plus dense.

Le contraste redevient répondable, par construction, à chaque frame.

### 1g. Ce qui ne change pas

Anatomie imposée du README §2 (burger plein hauteur à gauche, champ centré comme point de fuite, placeholder d'un seul mot issu du contenu réel), contenu imposé §6, fichiers partagés interdits en écriture §5, accessibilité et deux palettes §8. Zéro lorem, zéro projet inventé, zéro fausse métrique.

---

## 2. Héros gelé — la seule zone où l'effet est jugé

Les six héros partagent **la même ossature**, dans cet ordre, pour que la comparaison porte sur l'effet et pas sur six mises en page inconnues :

1. eyebrow — `SITE_NAME` ;
2. `h1` — **`SITE_TAGLINE`**, un seul `h1` sur la page ;
3. lead — `SEARCH_COPY.invitation` ;
4. `SearchBox` centré, `max-w-[34rem]`, placeholder d'un mot ;
5. le voile de lisibilité (§1f) sous les points 1 à 4 ;
6. la couche serveur de l'effet, en fond, puis le canvas par-dessus.

Ce qui reste libre par variante : la palette, l'échelle typo, la graisse, le tracking, la largeur de mesure, le rythme vertical, le traitement du voile. Ce qui est gelé : l'ordre, la nature des cinq éléments, et le fait que le champ reste le point de fuite.

---

## 3. Les corps sont **portés**, pas réinventés

Six nouvelles mises en page reproduiraient le confondant du round 1 et rendraient le verdict aussi illisible. Chaque variante du round 2 **hérite du corps sous la ligne de flottaison d'une variante du round 1** — bandes thèmes, projets, contact, drawer — porté dans son dossier, re-palettisé, sans réinvention.

| Round 2 | Corps hérité | Famille |
|---|---|---|
| `/7` | `/3` | Grille suisse |
| `/8` | `/4` | Cinematic Dark |
| `/9` | `/1` | Editorial Minimalism |
| `/10` | `/6` | Kinetic Editorial |
| `/11` | `/2` | Warm Editorial |
| `/12` | `/5` | Terminal-Core |

Conséquence pour `dev-ux-nextjs` : il **porte**, il n'invente pas. Le round 2 coûte ~40% du round 1, et `/1`–`/6` restent en ligne pour un A/B dans le même navigateur.

---

## 4. Les six directions

Deux axes couverts : le coût (CSS pur → une variable CSS → SVG serveur → canvas2D → WebGL2) et la famille esthétique. **`/9` et `/10` sont les deux témoins zéro-JS** : si l'un d'eux gagne, on a appris que l'architecture actuelle suffisait ; si un canvas gagne, il a battu un vrai témoin au lieu d'être supposé nécessaire.

### `/7` — Grille de points + projecteur au curseur

Fond : grille de points en `repeating-linear-gradient` + `background-size`, tokenisée. Le curseur est un **projecteur** : un `radial-gradient` en `mask-image` centré sur `--mx`/`--my`, qui révèle les points à l'accent dans un rayon avec dégradé doux, et les laisse en `--border` ailleurs. Un second calque de points, plus large et plus lent, dérive en `translate` pour l'ambiance.

Feuille cliente : **~20 lignes**, écrit `--mx`/`--my` sur la section du héros sur `pointermove` coalescé en rAF. Aucune boucle de rendu, aucun canvas, aucun pont de couleur (le CSS lit `var(--accent)` directement). C'est le barreau le plus bas qui donne de la réactivité.

Coût : un repaint de masque composité. Curseur : continu, falloff gaussien via le dégradé du masque. Sous `reduce` ou sur mobile : la grille + la dérive lente, sans projecteur.

### `/8` — Champ de bruit à domaine déformé (shader)

Fond : quad plein écran WebGL2, bruit simplex à **domain warp** (deux passes), coloré entre `--fx-floor` et `--fx-peak` avec l'accent en crête. Le curseur déforme le champ (offset lerpé, falloff gaussien) ; le clic émet un **anneau calculé dans le shader** (une seule uniform de temps d'impact, pas de système de particules).

Coût : ~2.9M fragments à DPR 1.5, ~40 ALU — l'option réactive la moins chère. Budget écrit : ≤ 2 octaves × 2 warps.

C'est la réponse propre au « dot matrix WebGL » pasté : même famille de rendu, zéro dépendance, teardown correct.

### `/9` — Courbes de niveau, **zéro JS**

Fond : **SVG inline rendu par le serveur** — un champ d'isolignes topographiques, ~14 courbes, générées à la main ou par une fonction pure au build (pas de runtime). Révélation par `stroke-dashoffset` au chargement, puis un `feTurbulence` **statique** (`baseFrequency` fixe, jamais animé) pour la texture. Les traits épaississent au `:hover` de leur groupe.

C'est la seule variante dont l'effet **existe dans le HTML prérendu** : visible d'un crawler, visible JS coupé, visible sous `reduce`. Aucun fichier `"use client"`. Aucun pont de couleur : `stroke="var(--accent)"`.

Coût : une rasterisation de filtre au montage, puis composité.

### `/10` — Mur de la stack réelle, **zéro JS**

Fond : un mur plein cadre des **chaînes technologiques réellement couvertes par le site** (`unity`, `docker`, `.net`, `c#`, `devops`, plus les `meta.stack` des projets réels), en très grand, en plusieurs rangées dérivant à des vitesses et des directions différentes, en `transform` seul, sur des périodes premières entre elles pour que la boucle ne se voie jamais. Opacité basse, masqué au centre pour dégager le champ.

C'est la seule variante où **le fond est de l'information** : le recruteur repère la techno qu'il cherche dans le décor, ce qui est la meilleure réponse possible au « ça ressemble à un template ». Toutes les chaînes sont dans le DOM, `aria-hidden`, lues depuis `src/content/`. Zéro mot inventé — un mur qui affiche `wordpress` disqualifie la variante.

Sous `reduce` : la dérive s'arrête, le mur reste, lisible et complet.

### `/11` — Maillage de rubans (canvas2D) — la référence Aether

Fond : les rubans trigonométriques superposés de la référence pastée, **réécrits aux tokens** : deux couches, enveloppe de bord en `sin(x/w·π)`, bruit sur fréquence et amplitude, déflexion au curseur par falloff gaussien, **impulsion + particules courtes au clic**.

C'est la variante la plus chère du lot (~2900 segments de path sur le CPU par frame) et la plus exposée au jank : elle porte donc le gouverneur du §1d comme condition de recette, et son budget est écrit en chiffres (≤ 18 rubans × ≤ 160 segments, ≤ 40 particules vivantes). Elle est dans le round parce que c'est la référence exacte que le propriétaire a demandée : on veut savoir si le look vaut son coût.

Ce qui est **repris** : la trigo, la déflexion, l'impulsion. Ce qui est **jeté** : `mix-blend-difference`, `matchMedia` dans un state, les écouteurs `window`, les couleurs en dur, le `h1` décoratif « AETHER ».

### `/12` — Halftone de glyphes phosphore (canvas2D)

Fond : une grille de **glyphes monospace** (`·` `:` `+` `*` `#`, jamais de faux shell, jamais de faux log) dont la densité suit un champ lent. Le curseur est une **source de lumière** : les cellules proches montent en densité de glyphe et en luminosité, les lointaines retombent. Aucune transcription inventée — c'est un halftone, pas un terminal qui parle.

Budget : cellule ≥ 22px, donc ≤ 2600 glyphes par frame en 1440p, `font` réglée une fois hors boucle, un seul `fillText` par cellule modifiée.

C'est la seule variante où le fond est **typographique**, ce qui la rend native au corps Terminal-Core dont elle hérite, et distincte des cinq autres.

---

## 5. Déroulé

**Fan-out** — six chaînes lancées ensemble, une par variante, isolées dans `src/app/(labs)/N/**` :

1. `lead-ux-nextjs` → `design-system/labs/N.md`. Delta court : direction, tokens (**dont `--fx-*-rgb`, `--fx-floor`, `--fx-peak`**), échelle typo, **budget par frame chiffré**, motion sanctionné, contrastes mesurés du héros contre le composite voile/`--fx-peak`.
2. `dev-ux-nextjs` → `page.tsx`, `palette.css`, drawer `lab-N-drawer`, corps **porté** du round 1, **et la couche serveur de l'effet**. Livrable : une page complète, belle et finie **sans une seule ligne de JS**. Si elle a besoin de la passe 3 pour être présentable, elle est ratée.
3. `dev-motion-nextjs` → la feuille `fx-*.tsx` et le bloc motion de `palette.css`. Sur `/9` et `/10` : **rien**, ces variantes n'ont pas de feuille cliente.

**Vérification** — une seule fois à la fin, sur les six : `npm run build`, puis `npx tsc --noEmit` et `npm run lint`.

**Jugement** — grille du README §10, plus quatre lignes propres au round 2 :

| Critère | Question |
|---|---|
| Trois secondes | Est-ce que ça bouge, et est-ce que ça répond, avant qu'on ait scrollé ? |
| Coût honnête | Frame time mesuré, ventilateur, batterie. **Le gouverneur doit avoir été vu se déclencher au moins une fois** (throttle CPU 4× dans DevTools) — sinon on a livré du code mort et on ne sait pas ce qu'il fait le jour où il compte. Exigence de recette de `/11`, étendue à toutes les variantes qui en portent un. |
| Dégradé propre | JS coupé, `reduce`, mobile, WebGL absent : quatre états, quatre pages présentables ? |
| Le fond sert-il le contenu | Ou est-ce un économiseur d'écran devant lequel on a posé un portfolio ? |
| **Réponse au clavier** | Les quatre variantes réactives sont gouvernées par `pointermove` : au clavier et sous `any-pointer: coarse`, elles ne répondent **jamais**. `/9` branche son réveil sur `:focus-within` du héros, c'est-à-dire sur la seule action que la page demande. Question posée par `/9`, et elle est légitime : juger les six **aussi** en fenêtre 400px et au clavier, pas seulement en plein écran à la souris. |

### Protocole de mesure — pour que « coût honnête » veuille dire quelque chose

Remonté par `/8`, qui a eu l'honnêteté de dire que ses 265 ALU et ses 32 GFLOP/s sont **un plafond calculé, pas une mesure** : un comptage d'instructions × un nombre de fragments comparé à des débits constructeur. Un GPU réel n'atteint jamais son pic, `exp()` et `pow()` passent par des unités spéciales à débit réduit, le driver peut sérialiser. C'est un majorant utile pour dimensionner, pas une promesse de perf.

Les trois variantes canvas (`/8`, `/11`, `/12`) se mesurent donc pour de vrai, et de la même façon :

- le gouverneur du §1d instrumente déjà les temps de frame — on **reporte** sa médiane sur 60 frames **et** le p95 sur 600, au lieu de s'en servir seulement comme interrupteur ;
- même machine, même navigateur, même taille de fenêtre pour les trois ;
- `/9` ou `/10` sert de ligne de base zéro-JS ;
- on note si le gouverneur s'est déclenché, et à quelle étape.

### Deux questions à trancher au moment de la promotion, pas maintenant

- **Densité de mots-clés** (soulevée par `/10`) : son mur met ~140 occurrences de termes techno dans le HTML du héros. Voulu par le protocole, sans effet dans les labs qui sont en `noindex` — mais indistinguable d'un bourrage de mots-clés pour un moteur le jour où la variante passe sur `/`. À réexaminer avant promotion, pas avant le jugement.
- **Redondance placeholder / `h1`** (soulevée par `/10`) : le `h1` gelé est `SITE_TAGLINE`, qui dit déjà « Unity, .NET et web ». Un placeholder `unity` deux blocs plus bas n'apprend donc rien de neuf, dans **les six** variantes. `/10` a choisi `docker` pour cette raison ; les cinq autres gardent `unity` pour que le round ne fasse varier que le fond. Le bon placeholder du site se décide au moment de la promotion.

**Prix à payer, écrit avant la décision** : si une variante canvas gagne, le site gagne **définitivement** un troisième fichier `"use client"`, le contrat FX du §1 comme dette permanente, et une obligation de revue perf sur toute modification future de la page d'accueil. Si `/9` ou `/10` gagne, on ne paie rien. Ce prix fait partie du jugement, il ne se découvre pas après.
