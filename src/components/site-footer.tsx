type FooterLink = {
  href: string;
  label: string;
};

type SiteFooterProps = {
  siteName: string;
  email: string;
  links: readonly FooterLink[];
};

export function SiteFooter({ siteName, email, links }: SiteFooterProps) {
  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto flex max-w-content flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-sm text-muted">{siteName}</p>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <a
            href={`mailto:${email}`}
            className="text-sm text-foreground transition-colors duration-150 hover:text-accent"
          >
            {email}
          </a>

          <nav aria-label="Réseaux sociaux">
            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-foreground transition-colors duration-150 hover:text-accent"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
