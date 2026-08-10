import type { ReactNode } from "react";
import type { Route } from "next";
import Link from "next/link";

type NavItem = {
  href: Route;
  label: string;
};

type SiteHeaderProps = {
  siteName: string;
  navItems: readonly NavItem[];
  menu?: ReactNode;
};

export function SiteHeader({ siteName, navItems, menu }: SiteHeaderProps) {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex max-w-content items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link
          href="/"
          className="text-lg font-semibold tracking-tight text-foreground transition-colors duration-150 hover:text-accent"
        >
          {siteName}
        </Link>

        <nav aria-label="Principal" className="hidden md:flex md:items-center md:gap-6">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-foreground transition-colors duration-150 hover:text-accent"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {menu !== undefined && <div className="hidden md:block">{menu}</div>}

        <details className="group relative md:hidden">
          <summary
            aria-label="Menu"
            className="flex min-h-11 min-w-11 list-none cursor-pointer items-center justify-center rounded-chip border border-border transition-colors duration-150 hover:border-accent"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5 text-foreground group-open:hidden"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="hidden h-5 w-5 text-foreground group-open:block"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
            </svg>
          </summary>

          <nav
            aria-label="Principal"
            className="absolute right-0 top-full z-10 mt-2 w-48 rounded-card border border-border bg-surface p-2 shadow-sm"
          >
            <ul className="flex flex-col">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="block rounded-chip px-3 py-2 text-sm text-foreground transition-colors duration-150 hover:bg-background"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </details>
      </div>
    </header>
  );
}
