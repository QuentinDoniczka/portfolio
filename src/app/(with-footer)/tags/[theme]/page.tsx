import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageMain } from "@/components/page-main";
import { INLINE_LINK_CLASS } from "@/components/ui-classes";
import { ProjectGrid } from "@/features/projects/components/project-grid";
import { ThemeChips } from "@/features/projects/components/theme-chips";
import { THEME_COPY } from "@/content/taxonomy";
import { BACK_TO_HOME_LABEL, OPEN_GRAPH_BASE, projectCountLabel } from "@/content/site";
import { getProjectsByTheme } from "@/content/projects";
import { themeHref } from "@/lib/routes";
import { isTheme, THEMES, type Theme } from "@/lib/taxonomy";

// `dynamicParams` is not available under `cacheComponents` (build error) — the
// `isTheme` guard below already 404s any theme outside `generateStaticParams`.
export function generateStaticParams(): { theme: Theme }[] {
  return THEMES.map((theme) => ({ theme }));
}

export async function generateMetadata(
  props: PageProps<"/tags/[theme]">,
): Promise<Metadata> {
  const { theme } = await props.params;

  if (!isTheme(theme)) {
    notFound();
  }

  const copy = THEME_COPY[theme];

  return {
    title: copy.heading,
    description: copy.description,
    alternates: { canonical: themeHref(theme) },
    openGraph: {
      ...OPEN_GRAPH_BASE,
      type: "website",
      title: copy.heading,
      description: copy.description,
      url: themeHref(theme),
    },
  };
}

export default async function ThemePage(props: PageProps<"/tags/[theme]">) {
  const { theme } = await props.params;

  if (!isTheme(theme)) {
    notFound();
  }

  const copy = THEME_COPY[theme];
  const projects = getProjectsByTheme(theme);

  return (
    <PageMain>
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">{copy.heading}</h1>
        <p className="max-w-2xl text-muted">{copy.description}</p>
        <ThemeChips activeTheme={theme} />
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="sr-only">Réalisations du thème</h2>
        <p className="text-sm text-muted">{projectCountLabel(projects.length)}</p>
        <ProjectGrid
          projects={projects}
          emptyMessage="Aucun projet dans ce thème pour le moment."
        />
      </section>

      <Link href="/" className={`w-fit ${INLINE_LINK_CLASS}`}>
        ← {BACK_TO_HOME_LABEL}
      </Link>
    </PageMain>
  );
}
