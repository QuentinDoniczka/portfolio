---
name: update-structure
description: Scanne et met a jour l'arborescence du projet dans .claude/STRUCTURE.md
---

Scanne la structure du projet et met a jour `.claude/STRUCTURE.md` (entre les marqueurs `<!-- STRUCTURE:START -->` et `<!-- STRUCTURE:END -->`). Si le fichier n'existe pas, le creer avec les marqueurs.

## Regles de scan

### Dossiers a EXCLURE completement
- `.git/`, `.claude/`, `.idea/`, `.vscode/`
- `node_modules/`, `.next/`, `out/`, `coverage/`

### Fichiers a EXCLURE
- `*.lock`, `package-lock.json`
- `.DS_Store`, `Thumbs.db`
- `*.md` (documentation a la racine)
- `next-env.d.ts`

### Ce qui est inclus
- Sources : `src/**/*.ts`, `src/**/*.tsx`, `src/**/*.css`
- Assets : `public/` (dossiers + fichiers)
- Config essentiels : `package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `eslint.config.mjs`
- Docker : `Dockerfile`, `compose.yaml`, `docker-compose*.yml`

### Simplifications
- Si un dossier de `public/` contient 10+ fichiers du meme type : afficher `public/images/ (X files)` sans lister
- Pas d'annotations — juste l'arbre brut
- Pas de date de generation

## Format de sortie

Arborescence minimaliste :

```
ombrustudio-front/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/
│   ├── features/
│   ├── lib/
│   └── content/
├── public/
│   └── images/ (12 files)
├── next.config.ts
├── package.json
└── tsconfig.json
```

## Instructions

1. Scanner le projet depuis la racine
2. Construire l'arborescence selon les regles ci-dessus
3. Lire `.claude/STRUCTURE.md` (le creer si absent)
4. Remplacer le contenu entre `<!-- STRUCTURE:START -->` et `<!-- STRUCTURE:END -->` (marqueurs inclus) par le nouvel arbre, en conservant les marqueurs
5. Confirmer avec le nombre de fichiers scannes

$ARGUMENTS
