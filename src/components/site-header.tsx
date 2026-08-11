import type { ReactNode } from "react";
import Link from "next/link";

type SiteHeaderProps = {
  siteName: string;
  drawer: ReactNode;
};

export function SiteHeader({ siteName, drawer }: SiteHeaderProps) {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex max-w-content items-center justify-between gap-4 px-4 py-4 sm:px-6">
        {drawer}

        <Link
          href="/"
          className="text-lg font-semibold tracking-tight text-foreground transition-colors duration-150 hover:text-accent"
        >
          {siteName}
        </Link>
      </div>
    </header>
  );
}
