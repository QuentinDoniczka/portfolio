import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "@/components/external-link";
import { JsonLd } from "@/components/json-ld";
import { PageMain } from "@/components/page-main";
import { INLINE_LINK_CLASS, VALUE_LINK_CLASS } from "@/components/ui-classes";
import { ProjectBody } from "@/features/projects/components/project-body";
import { THEME_COPY } from "@/content/taxonomy";
import { OPEN_GRAPH_BASE, SITE_NAME } from "@/content/site";
import { getProjectBySlug, getProjectSlugs } from "@/content/projects";
import { projectHref, themeHref } from "@/lib/routes";
import { absoluteUrl, creativeWorkJsonLd } from "@/lib/seo";

// `dynamicParams` is not available under `cacheComponents` (build error) — the
// `getProjectBySlug` guard below already 404s any slug outside `generateStaticParams`.
export function generateStaticParams(): { slug: string }[] {
  return getProjectSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata(
  props: PageProps<"/projects/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const project = getProjectBySlug(slug);

  if (project === undefined) {
    notFound();
  }

  const { meta } = project;

  return {
    title: meta.title,
    description: meta.summary,
    alternates: { canonical: projectHref(slug) },
    openGraph: {
      ...OPEN_GRAPH_BASE,
      type: "article",
      title: meta.title,
      description: meta.summary,
      url: projectHref(slug),
    },
  };
}

export default async function ProjectPage(props: PageProps<"/projects/[slug]">) {
  const { slug } = await props.params;
  const project = getProjectBySlug(slug);

  if (project === undefined) {
    notFound();
  }

  const { meta, body } = project;

  // One ladder cannot balance both counts: the fourth entry only exists when the project has a
  // live site, and the three-entry case would otherwise leave an orphan across the whole sm band.
  const factsClass =
    meta.site !== undefined
      ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      : "grid grid-cols-1 gap-4 sm:grid-cols-3";

  return (
    <PageMain>
      <article className="flex flex-col gap-8">
        <header className="flex flex-col gap-4">
          <h1 className="text-3xl font-semibold text-foreground sm:text-4xl">{meta.title}</h1>
          <p className="max-w-2xl text-muted">{meta.summary}</p>

          <dl className={factsClass}>
            <div>
              <dt className="text-sm text-muted">Année</dt>
              <dd className="text-foreground">{meta.year}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Rôle</dt>
              <dd className="text-foreground">{meta.role}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Stack</dt>
              <dd className="text-foreground">{meta.stack.join(", ")}</dd>
            </div>
            {meta.site !== undefined && (
              <div>
                <dt className="text-sm text-muted">Site en ligne</dt>
                <dd className="text-foreground">
                  <ExternalLink href={meta.site.url} className={VALUE_LINK_CLASS}>
                    {meta.site.label}
                  </ExternalLink>
                </dd>
              </div>
            )}
          </dl>

          <ul className="flex flex-wrap gap-2">
            {meta.themes.map((theme) => (
              <li key={theme}>
                <Link
                  href={themeHref(theme)}
                  className="inline-flex rounded-chip border border-border bg-surface px-3 py-1 text-sm text-foreground transition-colors duration-(--duration-quick) ease-standard hover:border-accent"
                >
                  {THEME_COPY[theme].label}
                </Link>
              </li>
            ))}
          </ul>
        </header>

        <ProjectBody body={body} />

        <section className="flex flex-col gap-3">
          <h2 className="text-xl font-semibold text-foreground">Mots-clés</h2>
          <ul className="flex flex-wrap gap-2">
            {meta.keywords.map((keyword) => (
              <li
                key={keyword}
                className="rounded-chip border border-border px-3 py-1 text-sm text-muted"
              >
                {keyword}
              </li>
            ))}
          </ul>
        </section>
      </article>

      <Link href="/work" className={`w-fit ${INLINE_LINK_CLASS}`}>
        ← Voir toutes les réalisations
      </Link>

      <JsonLd
        data={creativeWorkJsonLd({
          name: meta.title,
          description: meta.summary,
          url: absoluteUrl(projectHref(slug)),
          datePublished: meta.updated,
          keywords: meta.keywords,
          authorName: SITE_NAME,
          authorUrl: absoluteUrl("/"),
        })}
      />
    </PageMain>
  );
}
