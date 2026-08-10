import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { PageMain } from "@/components/page-main";
import { SearchField } from "@/components/search-field";
import { ACCENT_BUTTON_CLASS } from "@/components/ui-classes";
import { ProjectGrid } from "@/features/projects/components/project-grid";
import { ThemeChips } from "@/features/projects/components/theme-chips";
import {
  ABOUT_PARAGRAPHS,
  CONTACT_EMAIL,
  NO_PROJECTS_MESSAGE,
  SEARCH_COPY,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SOCIAL_LINKS,
} from "@/content/site";
import { getAllProjects } from "@/content/projects";
import { absoluteUrl, organizationJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <PageMain className="gap-16">
      <section className="flex flex-col gap-6">
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          {SITE_TAGLINE}
        </h1>
        <ThemeChips />
        <SearchField
          action="/work"
          inputId="home-search-q"
          label={SEARCH_COPY.label}
          placeholder={SEARCH_COPY.placeholder}
          submitLabel={SEARCH_COPY.submit}
        />
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="text-2xl font-semibold text-foreground">Réalisations</h2>
        <ProjectGrid projects={getAllProjects()} emptyMessage={NO_PROJECTS_MESSAGE} />
      </section>

      <section id="a-propos" className="flex flex-col gap-4">
        <h2 className="text-2xl font-semibold text-foreground">À propos</h2>
        {ABOUT_PARAGRAPHS.map((paragraph, index) => (
          <p key={index} className="max-w-2xl text-foreground">
            {paragraph}
          </p>
        ))}
      </section>

      <section className="flex flex-col gap-4 rounded-card border border-border bg-surface p-6">
        <h2 className="text-2xl font-semibold text-foreground">Contact</h2>
        <p className="text-muted">Une idée de projet ? Écrivez-nous.</p>
        <a href={`mailto:${CONTACT_EMAIL}`} className={ACCENT_BUTTON_CLASS}>
          {CONTACT_EMAIL}
        </a>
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
    </PageMain>
  );
}
