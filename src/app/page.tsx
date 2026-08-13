import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { MAIN_CONTENT_ID } from "@/components/page-main";
import { getAllProjects } from "@/content/projects";
import {
  CONTACT_EMAIL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SOCIAL_LINKS,
} from "@/content/site";
import { HomeHero } from "@/features/home/components/home-hero";
import { ProjectGrid } from "@/features/projects/components/project-grid";
import { SiteSearch } from "@/features/projects/components/site-search";
import { ThemeList } from "@/features/projects/components/theme-list";
import { absoluteUrl, organizationJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  description: SITE_DESCRIPTION,
};

const SECTION_HEADING_CLASS =
  "text-[clamp(1.75rem,3.5vw,2.75rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-foreground";

const SECTION_CLASS = "mx-auto max-w-content px-6 py-20 sm:px-10 sm:py-28";

const SOCIAL_LINK_CLASS =
  "inline-flex min-h-11 items-center font-mono text-meta text-muted underline-offset-4 outline-none transition-colors duration-(--duration-quick) ease-standard hover:text-accent hover:underline focus-visible:text-accent focus-visible:underline active:opacity-80";

export default function Home() {
  const projects = getAllProjects();

  return (
    <main id={MAIN_CONTENT_ID}>
      <HomeHero search={<SiteSearch />} />

      <section aria-labelledby="home-themes-heading" className={SECTION_CLASS}>
        <h2 id="home-themes-heading" className={SECTION_HEADING_CLASS}>
          Thèmes
        </h2>
        <div className="mt-10">
          <ThemeList />
        </div>
      </section>

      <section aria-labelledby="home-projects-heading" className={SECTION_CLASS}>
        <h2 id="home-projects-heading" className={SECTION_HEADING_CLASS}>
          Projets
        </h2>
        <div className="mt-10">
          <ProjectGrid
            projects={projects}
            emptyMessage="Les premiers projets arrivent bientôt."
          />
        </div>
      </section>

      <section
        aria-labelledby="home-contact-heading"
        className="px-6 py-24 text-center sm:px-10 sm:py-32"
      >
        <h2 id="home-contact-heading" className={SECTION_HEADING_CLASS}>
          Contact
        </h2>

        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className={`${SECTION_HEADING_CLASS} mt-6 inline-flex min-h-11 items-center underline decoration-border decoration-1 underline-offset-8 outline-none transition-colors duration-(--duration-quick) ease-standard hover:text-accent hover:decoration-accent focus-visible:text-accent active:opacity-90`}
        >
          {CONTACT_EMAIL}
        </a>

        <ul className="mt-10 flex flex-wrap items-center justify-center gap-8">
          {SOCIAL_LINKS.map((social) => (
            <li key={social.href}>
              <a
                href={social.href}
                rel="noreferrer"
                target="_blank"
                className={SOCIAL_LINK_CLASS}
              >
                {social.label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <JsonLd
        data={organizationJsonLd({
          name: SITE_NAME,
          url: absoluteUrl("/"),
          description: SITE_DESCRIPTION,
          email: CONTACT_EMAIL,
          sameAs: SOCIAL_LINKS.map((link) => link.href),
        })}
      />
    </main>
  );
}
