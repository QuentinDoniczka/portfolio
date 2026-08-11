"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

type DrawerAutoCloseProps = {
  targetId: string;
};

function findDrawer(targetId: string): HTMLDetailsElement | null {
  const element = document.getElementById(targetId);

  return element instanceof HTMLDetailsElement ? element : null;
}

/**
 * The drawer's `open` state is imperative rather than a controlled `open` prop on `<details>`
 * because controlling it would force the whole panel — every theme heading and every project
 * link — into a Client Component tree, pulling all of it out of the prerendered HTML and into
 * the client bundle. It is needed at all because `cacheComponents` preserves `<details>` DOM
 * state across navigations and the root layout never unmounts, so nothing else closes the
 * drawer after a client-side route change.
 */
export function DrawerAutoClose({ targetId }: DrawerAutoCloseProps): null {
  const pathname = usePathname();

  useEffect(() => {
    const drawer = findDrawer(targetId);

    if (!drawer) {
      return;
    }

    /*
     * Closing removes the just-activated link from the a11y tree while it still holds focus.
     * The router focuses the new segment in the same commit, but that ordering is not
     * contractual, so focus is parked on the trigger explicitly — as the Escape path does.
     */
    const focusWasInsideDrawer = drawer.contains(document.activeElement);

    drawer.open = false;

    if (focusWasInsideDrawer) {
      const summary = drawer.querySelector("summary");

      summary?.focus();
    }
  }, [targetId, pathname]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") {
        return;
      }

      const drawer = findDrawer(targetId);

      if (!drawer?.open) {
        return;
      }

      drawer.open = false;
      const summary = drawer.querySelector("summary");

      summary?.focus();
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [targetId]);

  return null;
}
