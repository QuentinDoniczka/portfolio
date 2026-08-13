import type { ReactNode } from "react";

/**
 * The layout's skip link targets this id, and the home route sets it on its own `<main>` — the
 * one route that does not use `PageMain`. Three files, one constant: a drift here would silently
 * break the skip link instead of failing loudly.
 */
export const MAIN_CONTENT_ID = "main";

const MAIN_CLASS = "mx-auto flex w-full max-w-content flex-1 flex-col px-4 py-12 sm:px-6";

type PageMainProps = {
  children: ReactNode;
  className?: string;
};

/** Owns the skip-link target so it is a structural anchor rather than a conventional one. */
export function PageMain({ children, className = "gap-8" }: PageMainProps) {
  return (
    <main id={MAIN_CONTENT_ID} className={`${MAIN_CLASS} ${className}`}>
      {children}
    </main>
  );
}
