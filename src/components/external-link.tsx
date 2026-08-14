import type { ReactNode } from "react";

type ExternalLinkProps = {
  href: string;
  className?: string;
  children: ReactNode;
};

/**
 * Owns the whole outbound contract and nothing else: the new tab, the referrer policy and the
 * warning that lands in the accessible name. Styling stays with the call site, so the leading
 * space before "(nouvelle fenêtre)" is the only thing here that must never be dropped.
 */
export function ExternalLink({ href, className, children }: ExternalLinkProps) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {children}
      <span className="sr-only"> (nouvelle fenêtre)</span>
    </a>
  );
}
