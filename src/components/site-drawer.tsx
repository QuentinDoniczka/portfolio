import { Suspense, type ReactNode } from "react";
import { DrawerAutoClose } from "./drawer-auto-close";

/** The body scroll lock in globals.css targets this id, so it can only ever have one value. */
const SITE_DRAWER_ID = "site-drawer";

type SiteDrawerProps = {
  label: string;
  children: ReactNode;
};

/**
 * `fixed left-6 top-6` makes the trigger a site-wide floating control rather than part of a
 * header row — there is no header. The trigger carries the only pointer-operable close control,
 * the `group-open` "X", so `z-50` keeps it painting above the `z-40` panel instead of underneath.
 *
 * At rest its box spans x 24-68px over whatever is below — on the home route, the hero's edge
 * matte is sized to keep exactly that span on flat --hero-bg.
 *
 * On open it travels to the panel's edge instead of swapping in place: `translate-x` lands its
 * right edge 0.75rem inside the panel's right border. The `-2.25rem` constant is `1.5rem` (this
 * trigger's own rest offset from the viewport left, `left-6`) plus that `0.75rem` inset — change
 * either number and this constant must move with it. `-100%` resolves against the trigger's own
 * border box, so the math holds regardless of its width. It also sheds its chip chrome on open,
 * since a bordered chip floating mid-edge would read as a stray box rather than a close control.
 *
 * `translate` is transitioned alongside the colours: chrome fading over one duration while the
 * travel teleports in a single frame is one state change played as two.
 */
const TRIGGER_CLASS =
  "fixed left-6 top-6 z-50 flex min-h-11 min-w-11 list-none cursor-pointer items-center justify-center rounded-chip border border-border bg-surface transition-[background-color,border-color,translate] duration-(--duration-base) ease-standard hover:border-accent active:opacity-80 group-open:translate-x-[calc(var(--drawer-w)-2.25rem-100%)] group-open:border-transparent group-open:bg-transparent";

/**
 * Full viewport height (`top-0`/`bottom-0`): there is no header pushing it down anymore.
 * `pt-20` clears the trigger's own footprint (`top-6` + `min-h-11` ≈ 4.25rem) so the panel's
 * first line of content never sits under the "X", without having to pad every row for it.
 */
const PANEL_CLASS =
  "fixed bottom-0 left-0 top-0 z-40 w-(--drawer-w) overflow-y-auto border-r border-border bg-surface px-4 pb-4 pt-20";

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
