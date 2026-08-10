---
name: refacto
description: Liste les problemes de refactoring du plus critique au moins critique
---

Analyse le code et liste TOUS les problemes du plus critique au moins critique.

## Criteres a analyser

### Frontieres server/client et structure
- Code server-only (secrets, fs, env non `NEXT_PUBLIC_`) accessible depuis un composant client
- `"use client"` sur une page ou un layout au lieu des composants feuilles
- Fetch de donnees initiales en client (`useEffect` + fetch) au lieu d'un Server Component
- Import cross-feature (une feature qui importe une autre feature)
- Fichier dans le mauvais dossier (app / components / features / lib / content)
- `src/lib` ou `src/content` qui importent du code interne

### React / Next.js
- Mutation directe du state, index utilise comme key sur des listes reordonnables
- `<img>` au lieu de `next/image`, `<a>` au lieu de `next/link` pour les routes internes
- Page sans `metadata` / `generateMetadata`
- `h1` manquant ou duplique, div soup au lieu de HTML semantique
- Routes async sans `loading.tsx` / `error.tsx`
- API depreciee — verifier `node_modules/next/dist/docs/` en cas de doute

### TypeScript
- `any`, `@ts-ignore`, `as` injustifie
- Props sans type explicite
- Booleans multiples la ou un union type de variantes s'impose

### Reinvention de la roue
Identifie le code qui refait manuellement ce que Next.js/React fait deja nativement :
- Gestion custom du `<head>` — la Metadata API existe deja
- Lazy loading d'images maison — `next/image` le fait deja
- Routing ou navigation maison — App Router + `next/link` existent deja
- Chargement de fonts manuel — `next/font` existe deja
- State management lourd pour du contenu statique — les Server Components suffisent
- Sitemap/robots generes a la main — `sitemap.ts` / `robots.ts` existent deja

Priorite :
- HAUTE : Code complexe (10+ lignes) qui remplace une feature native Next.js
- MOYENNE : Code moyen (5-10 lignes) evitable avec l'existant
- BASSE : Micro-optimisation inutile ou abstraction prematuree

Question cle : "Est-ce que Next.js/React ne fait pas deja ca ?"

### Extraction de composants/hooks
Identifie les portions extractibles :
- JSX duplique ou quasi identique dans 2+ composants
- Logique stateful reutilisee → custom hook
- Composant qui melange plusieurs responsabilites (layout + data + formatage)

Priorite extraction :
- HAUTE : composant 150+ lignes ou responsabilite clairement separee
- MOYENNE : 80-150 lignes ou groupe de logique coherent
- BASSE : < 80 lignes mais ameliorerait la lisibilite

Rester KISS : on extrait seulement si ca simplifie reellement le code.

### Principes SOLID
- **Single Responsibility** : un composant fait trop de choses differentes
- **Open/Closed** : chaines de if/else sur des variantes → union type + mapping
- **Interface Segregation** : composant a 5+ props dont la moitie optionnelles → splitter
- **Dependency Inversion** : valeurs et contenus en dur dans les composants → props / `src/content`
- Prop drilling 3+ niveaux → composition (children/slots) avant context

### Code mort et dette technique
- Variables/exports/fichiers non utilises (Grep avant de conclure)
- Code commente laisse en place, commentaires dans le code (standard projet : zero commentaire)
- TODO/FIXME anciens non resolus
- Imports inutilises, valeurs magiques repetees
- Couleurs hex en dur au lieu des tokens Tailwind

## Format de sortie

IMPORTANT : Format texte simple uniquement. PAS de tableau markdown, PAS de colonnes, PAS de syntaxe `|`. Juste des listes numerotees.

### CRITIQUE
1. `fichier.tsx:ligne` - Description du probleme
2. ...

### HAUTE
1. `fichier.tsx:ligne` - Description du probleme
2. ...

### MOYENNE
1. `fichier.tsx:ligne` - Description du probleme
2. ...

### BASSE
1. `fichier.tsx:ligne` - Description du probleme
2. ...

Regles :
- Si une section est vide, ne pas l'afficher
- Ne jamais utiliser de tableau markdown
- Garder le format simple : numero, fichier, description
- Toujours proposer une solution concrete pour chaque probleme

$ARGUMENTS
