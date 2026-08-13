import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { IS_INDEXABLE, SITE_URL } from "@/lib/site";
import {
  CONTACT_EMAIL,
  DRAWER_COPY,
  LAYOUT_COPY,
  LEGAL_LINKS,
  NAV_ITEMS,
  OPEN_GRAPH_BASE,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SOCIAL_LINKS,
} from "@/content/site";
import { MAIN_CONTENT_ID } from "@/components/page-main";
import { SiteFooter } from "@/components/site-footer";
import { SiteDrawer } from "@/components/site-drawer";
import { DrawerPagesNav } from "@/components/drawer-pages-nav";
import { ThemeDrawerNav } from "@/features/projects/components/theme-drawer-nav";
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
        {/*
         * `z-[60]` outranks the drawer trigger's `z-50`: both now sit fixed near the top-left
         * corner, and without this the trigger — later in the DOM — would paint over this link
         * for the moment it holds keyboard focus.
         */}
        <a
          href={`#${MAIN_CONTENT_ID}`}
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-chip focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-foreground"
        >
          {LAYOUT_COPY.skipToContent}
        </a>
        <SiteDrawer label={DRAWER_COPY.trigger}>
          <ThemeDrawerNav />
          <DrawerPagesNav label={DRAWER_COPY.pagesNavLabel} items={NAV_ITEMS} />
        </SiteDrawer>
        {children}
        <SiteFooter
          siteName={SITE_NAME}
          email={CONTACT_EMAIL}
          social={{ label: LAYOUT_COPY.socialNavLabel, links: SOCIAL_LINKS }}
          legal={{ label: LAYOUT_COPY.legalNavLabel, links: LEGAL_LINKS }}
        />
      </body>
    </html>
  );
}
