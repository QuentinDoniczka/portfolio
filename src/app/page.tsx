import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { PageMain } from "@/components/page-main";
import { SiteSearch } from "@/features/projects/components/site-search";
import {
  CONTACT_EMAIL,
  SEARCH_COPY,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SOCIAL_LINKS,
} from "@/content/site";
import { absoluteUrl, organizationJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  description: SITE_DESCRIPTION,
};

export default function Home() {
  return (
    <PageMain>
      <section className="flex flex-col items-center gap-6 py-12 text-center">
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          {SITE_TAGLINE}
        </h1>
        <p className="max-w-xl text-muted">{SEARCH_COPY.invitation}</p>

        <div className="w-full max-w-xl">
          <SiteSearch />
        </div>
      </section>

      <JsonLd
        data={organizationJsonLd({
          name: SITE_NAME,
          url: absoluteUrl("/"),
          description: SITE_DESCRIPTION,
          email: CONTACT_EMAIL,
          sameAs: SOCIAL_LINKS.map((link) => link.href),
        })}
      />
    </PageMain>
  );
}
