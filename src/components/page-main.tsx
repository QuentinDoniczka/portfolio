import type { ReactNode } from "react";

const MAIN_CLASS = "mx-auto flex w-full max-w-content flex-1 flex-col px-4 py-12 sm:px-6";

type PageMainProps = {
  children: ReactNode;
  className?: string;
};

/** Owns `id="main"` so the layout skip link has a structural target rather than a conventional one. */
export function PageMain({ children, className = "gap-8" }: PageMainProps) {
  return (
    <main id="main" className={`${MAIN_CLASS} ${className}`}>
      {children}
    </main>
  );
}
