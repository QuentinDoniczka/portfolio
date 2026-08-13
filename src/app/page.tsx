import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { MAIN_CONTENT_ID } from "@/components/page-main";
import { CONTACT_EMAIL, SITE_DESCRIPTION, SITE_NAME, SOCIAL_LINKS } from "@/content/site";
import { HomeHero } from "@/features/home/components/home-hero";
import { SiteSearch } from "@/features/projects/components/site-search";
import { absoluteUrl, organizationJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  description: SITE_DESCRIPTION,
};

/**
 * One screen, nothing else: the owner's call. The hero is the entire page — themes, the
 * projects grid and the contact block that used to follow it are gone, not hidden. Everything
 * they gave access to is reached through the search bar (in the hero) or the left drawer
 * (root layout), never by scrolling past this section.
 */
export default function Home() {
  return (
    <main id={MAIN_CONTENT_ID}>
      <HomeHero search={<SiteSearch />} />

      <JsonLd
        data={organizationJsonLd({
          name: SITE_NAME,
          url: absoluteUrl("/"),
          description: SITE_DESCRIPTION,
          email: CONTACT_EMAIL,
          sameAs: SOCIAL_LINKS.map((link) => link.href),
        })}
      />
    </main>
  );
}
