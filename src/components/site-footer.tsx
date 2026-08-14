import Link from "next/link";
import { NAV_LINK_CLASS } from "@/components/ui-classes";
import type { NavItem } from "@/lib/nav";

type SiteFooterProps = {
  siteName: string;
  email: string;
  legal: {
    label: string;
    links: readonly NavItem[];
  };
};

const INLINE_LINK_ROW_CLASS = "flex flex-wrap items-center gap-x-6 gap-y-2";

export function SiteFooter({ siteName, email, legal }: SiteFooterProps) {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex max-w-content flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-sm text-muted">{siteName}</p>

        <div className={INLINE_LINK_ROW_CLASS}>
          <a href={`mailto:${email}`} className={NAV_LINK_CLASS}>
            {email}
          </a>

          <nav aria-label={legal.label}>
            <ul className={INLINE_LINK_ROW_CLASS}>
              {legal.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={NAV_LINK_CLASS}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
