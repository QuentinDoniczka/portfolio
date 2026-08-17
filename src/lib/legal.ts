/** A paragraph and, when it ends on a colon, the list it introduces. */
export type LegalBlock = {
  text: string;
  items?: readonly string[];
};

export type LegalSection = {
  heading: string;
  blocks: readonly LegalBlock[];
};

/**
 * One sentence split around the link it contains, which is an element, not a string.
 * `lead` carries the space that precedes the link: the renderer joins the three parts
 * verbatim and never inserts a separator of its own.
 */
export type LinkedSentence = {
  lead: string;
  link: {
    href: string;
    label: string;
  };
  trail?: string;
};
