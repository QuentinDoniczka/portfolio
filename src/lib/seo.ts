import { SITE_URL } from "@/lib/site";

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

type OrganizationJsonLdInput = {
  name: string;
  url: string;
  description: string;
  email: string;
  /** Omitted from the output entirely when absent — an empty `sameAs: []` is worse than no key. */
  sameAs?: readonly string[];
};

export function organizationJsonLd(
  input: OrganizationJsonLdInput,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: input.name,
    url: input.url,
    description: input.description,
    email: input.email,
    ...(input.sameAs && input.sameAs.length > 0 ? { sameAs: [...input.sameAs] } : {}),
  };
}

type CreativeWorkJsonLdInput = {
  name: string;
  description: string;
  url: string;
  datePublished: string;
  keywords: readonly string[];
  authorName: string;
  authorUrl: string;
};

export function creativeWorkJsonLd(
  input: CreativeWorkJsonLdInput,
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: input.name,
    description: input.description,
    url: input.url,
    datePublished: input.datePublished,
    keywords: input.keywords.join(", "),
    author: {
      "@type": "Organization",
      name: input.authorName,
      url: input.authorUrl,
    },
  };
}
