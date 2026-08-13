import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { CONTACT_EMAIL, LAYOUT_COPY, LEGAL_LINKS, SITE_NAME, SOCIAL_LINKS } from "@/content/site";

/**
 * Every route except the home page (`src/app/page.tsx`) lives under this group — a route group
 * adds no URL segment, so `/work`, `/contact`, `/tags/[theme]` etc. keep their paths unchanged.
 *
 * The footer used to be global, rendered once by the root layout. The home hero is now exactly
 * one viewport (`h-dvh`, no page scroll) and any height added below it would reintroduce scroll,
 * so the footer had to stop being global. Moving it here — a Fragment, so it adds no wrapping DOM
 * node — reproduces the exact sibling structure the root layout's `body` (`flex flex-col`) had
 * before: `<main>` (via `flex-1` from `PageMain`) still grows to push this footer to the bottom
 * of short pages.
 */
export default function WithFooterLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <SiteFooter
        siteName={SITE_NAME}
        email={CONTACT_EMAIL}
        social={{ label: LAYOUT_COPY.socialNavLabel, links: SOCIAL_LINKS }}
        legal={{ label: LAYOUT_COPY.legalNavLabel, links: LEGAL_LINKS }}
      />
    </>
  );
}
