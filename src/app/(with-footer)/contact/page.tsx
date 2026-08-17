import type { Metadata } from "next";
import { PageMain } from "@/components/page-main";
import { ACCENT_BUTTON_CLASS } from "@/components/ui-classes";
import { CONTACT_COPY, CONTACT_EMAIL, OPEN_GRAPH_BASE } from "@/content/site";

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

      <p className="max-w-2xl text-muted">{CONTACT_COPY.lead}</p>

      <a href={`mailto:${CONTACT_EMAIL}`} className={ACCENT_BUTTON_CLASS}>
        {CONTACT_EMAIL}
      </a>

      {CONTACT_COPY.paragraphs.map((paragraph) => (
        <p key={paragraph} className="max-w-2xl text-muted">
          {paragraph}
        </p>
      ))}

      <div className="max-w-2xl text-muted">
        <p>{CONTACT_COPY.briefIntro}</p>
        <ul className="ml-5 list-disc">
          {CONTACT_COPY.briefItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </PageMain>
  );
}
