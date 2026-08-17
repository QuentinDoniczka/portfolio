import type { Metadata } from "next";
import { LegalProseSection } from "@/components/legal-prose";
import { PageMain } from "@/components/page-main";
import { TERMS } from "@/content/legal";

const DESCRIPTION =
  "Conditions générales de prestation de services d'Ombrustudio : périmètre, tarification, propriété intellectuelle et responsabilité.";

export const metadata: Metadata = {
  title: "Conditions générales",
  description: DESCRIPTION,
  alternates: { canonical: "/conditions-generales" },
  robots: { index: false, follow: true },
};

export default function TermsPage() {
  return (
    <PageMain>
      <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">
        Conditions générales
      </h1>

      {TERMS.sections.map((section) => (
        <LegalProseSection key={section.heading} section={section} />
      ))}

      <p className="text-sm text-muted">
        <time dateTime={TERMS.lastUpdatedIso}>{TERMS.lastUpdatedLabel}</time>
      </p>
    </PageMain>
  );
}
