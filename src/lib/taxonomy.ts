export const THEMES = ["unity", "dotnet", "web", "devops"] as const;

export type Theme = (typeof THEMES)[number];

export function isTheme(value: string): value is Theme {
  return (THEMES as readonly string[]).includes(value);
}

/** Closed union, rendered as the chips of a project page: a term nobody should read as a chip belongs in `stack` or `aliases`. */
const KEYWORDS = [
  "unity",
  "csharp",
  "gameplay",
  "2d",
  "tests",
  "ci",
  "angular",
  "aws",
  "websocket",
  "api",
  "rest",
  "css",
  "devops",
  "docker",
  "wordpress",
  "php",
  "carte",
  "accessibilité",
  "design",
  "seo",
  "nextjs",
  "react",
  "typescript",
  "tailwind",
  "ux",
  "sécurité",
  "cms",
  "html",
] as const;

type Keyword = (typeof KEYWORDS)[number];

type ProjectCover = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

type ProjectSite = {
  url: string;
  label: string;
};

export type ProjectMeta = {
  slug: string;
  title: string;
  summary: string;
  year: number;
  /** ISO "YYYY-MM-DD" literal: feeds sitemap lastModified without calling new Date(). */
  updated: string;
  role: string;
  /** The client's live site, not a page of this portfolio: entry data, never a route. */
  site?: ProjectSite;
  themes: readonly Theme[];
  stack: readonly string[];
  keywords: readonly Keyword[];
  /** Search index only, never rendered and never a suggestion row: a term added here costs zero dropdown height. */
  aliases?: readonly string[];
  cover?: ProjectCover;
};

/** Single swap point when the body moves from plain paragraphs to MDX. */
export type ProjectBody = readonly string[];

export type Project = {
  meta: ProjectMeta;
  body: ProjectBody;
};
