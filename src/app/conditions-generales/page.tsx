import type { Metadata } from "next";
import { PageMain } from "@/components/page-main";

export const metadata: Metadata = {
  title: "Conditions générales",
  description: "Conditions générales du site Ombrustudio.",
  alternates: { canonical: "/conditions-generales" },
  robots: { index: false, follow: true },
};

export default function TermsPage() {
  return (
    <PageMain>
      <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">
        Conditions générales
      </h1>

      <p className="text-sm text-muted">
        A COMPLETER : périmètre des prestations, tarification, responsabilité et propriété
        intellectuelle.
      </p>
    </PageMain>
  );
}
