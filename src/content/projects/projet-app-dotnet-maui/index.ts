import type { Project } from "@/lib/taxonomy";

export const project: Project = {
  meta: {
    slug: "projet-app-dotnet-maui",
    title: "Projet application .NET MAUI (A COMPLETER)",
    summary:
      "A COMPLETER : résumé de l'application .NET MAUI, de ses usages et du périmètre livré.",
    year: 2026,
    updated: "2026-08-10",
    role: "A COMPLETER",
    themes: ["dotnet", "web", "devops"],
    stack: [".NET MAUI", "C#", "ASP.NET Core", "XAML", "SQL Server", "Docker"],
    keywords: [
      "maui",
      "dotnet",
      "csharp",
      "xaml",
      "api",
      "rest",
      "css",
      "devops",
      "tests",
      "sql",
      "docker",
      "efcore",
      "auth",
    ],
  },
  body: [
    "A COMPLETER : besoin métier à l'origine de l'application, utilisateurs concernés et objectifs mesurables.",
    "L'application mobile et bureau est construite en .NET MAUI avec des vues XAML, adossée à une API REST ASP.NET Core et à une base SQL Server via EF Core. A COMPLETER : architecture détaillée et choix de conception.",
    "L'authentification, la synchronisation hors ligne et la couche d'accès aux données forment l'essentiel de la complexité. A COMPLETER : stratégies retenues et compromis assumés.",
    "La chaîne de livraison est conteneurisée avec Docker et couverte par des tests automatisés à chaque étape. A COMPLETER : indicateurs de qualité, métriques d'usage et évolutions prévues.",
  ],
};
