import { Fragment, type ReactNode } from "react";
import { ExternalLink } from "@/components/external-link";
import { VALUE_LINK_CLASS } from "@/components/ui-classes";
import type { LegalSection, LinkedSentence } from "@/lib/legal";

const SECTION_CLASS = "flex flex-col gap-4";
const HEADING_CLASS = "text-xl font-semibold text-foreground";
const PARAGRAPH_CLASS = "max-w-2xl text-foreground";
const LIST_CLASS = "ml-5 max-w-2xl list-disc text-foreground";

type LegalProseSectionProps = {
  section: LegalSection;
  children?: ReactNode;
};

/** Renders the heading, then every block with the list it introduces; `children` closes the section. */
export function LegalProseSection({ section, children }: LegalProseSectionProps) {
  return (
    <section className={SECTION_CLASS}>
      <h2 className={HEADING_CLASS}>{section.heading}</h2>
      {section.blocks.map((block) => (
        <Fragment key={block.text}>
          <p className={PARAGRAPH_CLASS}>{block.text}</p>
          {block.items ? (
            <ul className={LIST_CLASS}>
              {block.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : null}
        </Fragment>
      ))}
      {children}
    </section>
  );
}

function SentenceLink({ href, label }: LinkedSentence["link"]) {
  if (new URL(href).protocol === "mailto:") {
    return (
      <a href={href} className={VALUE_LINK_CLASS}>
        {label}
      </a>
    );
  }

  return (
    <ExternalLink href={href} className={VALUE_LINK_CLASS}>
      {label}
    </ExternalLink>
  );
}

export function LegalLinkedParagraph({ sentence }: { sentence: LinkedSentence }) {
  return (
    <p className={PARAGRAPH_CLASS}>
      {sentence.lead}
      <SentenceLink {...sentence.link} />
      {sentence.trail}
    </p>
  );
}
