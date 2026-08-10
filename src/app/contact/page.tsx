import type { Metadata } from "next";
import { PageMain } from "@/components/page-main";
import { ACCENT_BUTTON_CLASS, INLINE_LINK_CLASS } from "@/components/ui-classes";
import { CONTACT_EMAIL, OPEN_GRAPH_BASE, SOCIAL_LINKS } from "@/content/site";

const DESCRIPTION = "Contactez Ombrustudio par e-mail ou retrouvez le studio sur les réseaux.";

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

      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {SOCIAL_LINKS.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className={INLINE_LINK_CLASS}
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>

      <p className="text-sm text-muted">
        A COMPLETER : formulaire de contact, délais de réponse habituels et disponibilités.
      </p>
    </PageMain>
  );
}
