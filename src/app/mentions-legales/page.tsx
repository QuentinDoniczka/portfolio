import type { Metadata } from "next";
import { PageMain } from "@/components/page-main";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: "Mentions légales du site Ombrustudio.",
  alternates: { canonical: "/mentions-legales" },
  robots: { index: false, follow: true },
};

export default function LegalNoticePage() {
  return (
    <PageMain>
      <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">Mentions légales</h1>

      <p className="text-sm text-muted">
        A COMPLETER : éditeur du site, hébergeur, directeur de la publication et coordonnées de
        contact.
      </p>
    </PageMain>
  );
}
