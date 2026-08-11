import { Suspense, type ReactNode } from "react";
import { DrawerAutoClose } from "./drawer-auto-close";

/** The body scroll lock in globals.css targets this id, so it can only ever have one value. */
const SITE_DRAWER_ID = "site-drawer";

type SiteDrawerProps = {
  label: string;
  children: ReactNode;
};

/**
 * `relative z-50` keeps the trigger — which carries the only pointer-operable close control,
 * the `group-open` "X" — painting above the `z-40` panel instead of underneath it.
 */
const TRIGGER_CLASS =
  "relative z-50 flex min-h-11 min-w-11 list-none cursor-pointer items-center justify-center rounded-chip border border-border bg-surface transition-colors duration-150 hover:border-accent";

/**
 * `top-19` is the header row height (`min-h-11` trigger + `py-4`): the panel is viewport-anchored,
 * so it must start below the header or it hides the trigger and its own first link.
 */
const PANEL_CLASS =
  "fixed bottom-0 left-0 top-19 z-40 w-[min(20rem,85vw)] overflow-y-auto border-r border-border bg-surface p-4";

export function SiteDrawer({ label, children }: SiteDrawerProps) {
  return (
    <details id={SITE_DRAWER_ID} className="group">
      <summary aria-label={label} className={TRIGGER_CLASS}>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="h-5 w-5 text-foreground group-open:hidden"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="hidden h-5 w-5 text-foreground group-open:block"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
        </svg>
      </summary>

      <div className={PANEL_CLASS}>
        {children}

        <Suspense fallback={null}>
          <DrawerAutoClose targetId={SITE_DRAWER_ID} />
        </Suspense>
      </div>
    </details>
  );
}
