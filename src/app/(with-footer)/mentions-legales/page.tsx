import type { Metadata } from "next";
import { LegalLinkedParagraph, LegalProseSection } from "@/components/legal-prose";
import { PageMain } from "@/components/page-main";
import { VALUE_LINK_CLASS } from "@/components/ui-classes";
import { LEGAL_ENTITY, LEGAL_NOTICE } from "@/content/legal";

const DESCRIPTION =
  "Éditeur, hébergeur, directeur de la publication et politique de données personnelles du site Ombrustudio.";

export const metadata: Metadata = {
  title: "Mentions légales",
  description: DESCRIPTION,
  alternates: { canonical: "/mentions-legales" },
  robots: { index: false, follow: true },
};

export default function LegalNoticePage() {
  const { editor } = LEGAL_ENTITY;
  const { host, personalData } = LEGAL_NOTICE;

  return (
    <PageMain>
      <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">Mentions légales</h1>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-foreground">{LEGAL_NOTICE.editor.heading}</h2>
        <dl className="grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
          {LEGAL_NOTICE.editor.fields.map((field) => (
            <div key={field.term}>
              <dt className="text-sm text-muted">{field.term}</dt>
              <dd className="text-foreground">{field.value}</dd>
            </div>
          ))}
          <div>
            <dt className="text-sm text-muted">{LEGAL_NOTICE.editor.emailTerm}</dt>
            <dd>
              <a href={`mailto:${editor.email}`} className={VALUE_LINK_CLASS}>
                {editor.email}
              </a>
            </dd>
          </div>
        </dl>
      </section>

      <LegalProseSection section={LEGAL_NOTICE.publicationDirector} />

      <LegalProseSection section={host}>
        <LegalLinkedParagraph sentence={host.sentence} />
      </LegalProseSection>

      <LegalProseSection section={LEGAL_NOTICE.intellectualProperty} />

      <LegalProseSection section={personalData}>
        <LegalLinkedParagraph sentence={personalData.sentence} />
      </LegalProseSection>

      <LegalProseSection section={LEGAL_NOTICE.outboundLinks} />
    </PageMain>
  );
}
