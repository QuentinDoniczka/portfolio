import Link from "next/link";
import { PageMain } from "@/components/page-main";
import { INLINE_LINK_CLASS } from "@/components/ui-classes";
import { SiteFooter } from "@/components/site-footer";
import { CONTACT_EMAIL, LAYOUT_COPY, LEGAL_LINKS, SITE_NAME, SOCIAL_LINKS } from "@/content/site";

/**
 * Required directly under `app/` (not inside `(with-footer)`) so Next.js can use it as the
 * global fallback for any unmatched URL — a route-group not-found only ever catches a
 * `notFound()` thrown from within that group's own segments. That placement means the group's
 * layout never wraps this page, so the footer is rendered explicitly here instead of inherited:
 * a lost visitor still lands on the same legal links and contact address as everyone else.
 */
export default function NotFound() {
  return (
    <>
      <PageMain className="items-start justify-center gap-4">
        <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">Page introuvable</h1>
        <p className="text-muted">La page demandée n&apos;existe pas ou a été déplacée.</p>
        <div className="flex gap-4">
          <Link href="/" className={INLINE_LINK_CLASS}>
            Retour à l&apos;accueil
          </Link>
          <Link href="/work" className={INLINE_LINK_CLASS}>
            Voir les réalisations
          </Link>
        </div>
      </PageMain>

      <SiteFooter
        siteName={SITE_NAME}
        email={CONTACT_EMAIL}
        social={{ label: LAYOUT_COPY.socialNavLabel, links: SOCIAL_LINKS }}
        legal={{ label: LAYOUT_COPY.legalNavLabel, links: LEGAL_LINKS }}
      />
    </>
  );
}
