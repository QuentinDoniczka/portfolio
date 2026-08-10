import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { IS_INDEXABLE, SITE_URL } from "@/lib/site";
import {
  CONTACT_EMAIL,
  NAV_ITEMS,
  OPEN_GRAPH_BASE,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SOCIAL_LINKS,
} from "@/content/site";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ThemeMenu } from "@/features/projects/components/theme-menu";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const TITLE = `${SITE_NAME} — ${SITE_TAGLINE}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    ...OPEN_GRAPH_BASE,
    type: "website",
    url: "/",
    title: TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: IS_INDEXABLE,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-chip focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-foreground"
        >
          Aller au contenu principal
        </a>
        <SiteHeader siteName={SITE_NAME} navItems={NAV_ITEMS} menu={<ThemeMenu />} />
        {children}
        <SiteFooter siteName={SITE_NAME} email={CONTACT_EMAIL} links={SOCIAL_LINKS} />
      </body>
    </html>
  );
}
