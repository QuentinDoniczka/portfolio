import type { Theme } from "@/lib/taxonomy";

/**
 * Template literal types rather than plain `string`: `next/link` only accepts a dynamic
 * href whose literal shape matches a generated route, so the shape has to survive the call.
 */
export type ThemeHref = `/tags/${Theme}`;

export type ProjectHref = `/projects/${string}`;

export function themeHref(theme: Theme): ThemeHref {
  return `/tags/${theme}`;
}

export function projectHref(slug: string): ProjectHref {
  return `/projects/${slug}`;
}
