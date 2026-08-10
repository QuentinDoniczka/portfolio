import type { Project } from "@/lib/taxonomy";

export const project: Project = {
  meta: {
    slug: "projet-jeu-unity",
    title: "Projet jeu Unity (A COMPLETER)",
    summary:
      "A COMPLETER : résumé du jeu Unity, de son intention et de ce qui a été livré.",
    year: 2025,
    updated: "2026-08-10",
    role: "A COMPLETER",
    themes: ["unity", "devops"],
    stack: ["Unity", "C#", "Shader Graph", "GitHub Actions"],
    keywords: [
      "unity",
      "csharp",
      "gameplay",
      "shaders",
      "2d",
      "tests",
      "ci",
      "physics",
      "animation",
    ],
  },
  body: [
    "A COMPLETER : contexte du projet, public visé et contraintes de production retenues au démarrage.",
    "Le cœur du gameplay repose sur une boucle courte, un contrôle du personnage réactif et une physique 2D ajustée à la main. A COMPLETER : mécaniques précises et arbitrages de game design.",
    "Le rendu combine des shaders écrits avec Shader Graph et un pipeline d'animation entièrement piloté depuis l'éditeur. A COMPLETER : détails techniques, optimisations et budget de performance.",
    "Une intégration continue GitHub Actions exécute les tests et produit les builds à chaque fusion. A COMPLETER : résultats obtenus, retours des joueurs et suites envisagées.",
  ],
};
