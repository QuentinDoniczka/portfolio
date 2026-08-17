import Link from "next/link";
import { PageMain } from "@/components/page-main";
import { INLINE_LINK_CLASS } from "@/components/ui-classes";
import { SiteFooter } from "@/components/site-footer";
import {
  BACK_TO_HOME_LABEL,
  CONTACT_EMAIL,
  LAYOUT_COPY,
  LEGAL_LINKS,
  NOT_FOUND_COPY,
  SITE_NAME,
} from "@/content/site";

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
        <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">
          {NOT_FOUND_COPY.heading}
        </h1>
        <p className="text-muted">{NOT_FOUND_COPY.message}</p>
        <div className="flex gap-4">
          <Link href="/" className={INLINE_LINK_CLASS}>
            {BACK_TO_HOME_LABEL}
          </Link>
          <Link href="/work" className={INLINE_LINK_CLASS}>
            {NOT_FOUND_COPY.seeWork}
          </Link>
        </div>
      </PageMain>

      <SiteFooter
        siteName={SITE_NAME}
        email={CONTACT_EMAIL}
        legal={{ label: LAYOUT_COPY.legalNavLabel, links: LEGAL_LINKS }}
      />
    </>
  );
}
