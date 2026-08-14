import type { Metadata } from "next";
import { PageMain } from "@/components/page-main";
import { ACCENT_BUTTON_CLASS } from "@/components/ui-classes";
import { CONTACT_EMAIL, OPEN_GRAPH_BASE } from "@/content/site";

const DESCRIPTION = "Contactez Ombrustudio par e-mail.";

export const metadata: Metadata = {
  title: "Contact",
  description: DESCRIPTION,
  alternates: { canonical: "/contact" },
  openGraph: {
    ...OPEN_GRAPH_BASE,
    type: "website",
    title: "Contact",
    description: DESCRIPTION,
    url: "/contact",
  },
};

export default function ContactPage() {
  return (
    <PageMain>
      <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">Contact</h1>

      <p className="max-w-2xl text-muted">
        Une idée de projet ou une question ? Écrivez directement par e-mail.
      </p>

      <a href={`mailto:${CONTACT_EMAIL}`} className={ACCENT_BUTTON_CLASS}>
        {CONTACT_EMAIL}
      </a>

      <p className="text-sm text-muted">
        A COMPLETER : formulaire de contact, délais de réponse habituels et disponibilités.
      </p>
    </PageMain>
  );
}
