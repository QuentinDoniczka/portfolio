export const SITE_URL: string =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://ombrustudio.com";

export const IS_INDEXABLE: boolean = process.env.NEXT_PUBLIC_INDEXABLE === "true";

/** Hard-coded so prerendering stays deterministic: never derive this from the clock. */
export const SITE_LAST_MODIFIED = "2026-08-10";
