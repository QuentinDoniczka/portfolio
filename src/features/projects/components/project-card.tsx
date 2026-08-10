import Link from "next/link";
import Image from "next/image";
import { projectHref } from "@/lib/routes";
import type { Project } from "@/lib/taxonomy";
import { THEME_COPY } from "@/content/taxonomy";

function projectInitials(title: string): string {
  const words = title.split(/\s+/).filter((word) => word.length > 0);

  return words
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

export function ProjectCard({ project }: { project: Project }) {
  const { meta } = project;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-card border border-border bg-surface">
      {meta.cover ? (
        <Image
          src={meta.cover.src}
          alt={meta.cover.alt}
          width={meta.cover.width}
          height={meta.cover.height}
          className="h-40 w-full object-cover"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-40 w-full items-center justify-center bg-background text-4xl font-semibold text-muted"
        >
          {projectInitials(meta.title)}
        </div>
      )}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="text-lg font-semibold text-foreground">
          <Link
            href={projectHref(meta.slug)}
            className="transition-colors duration-150 hover:text-accent"
          >
            {meta.title}
          </Link>
        </h3>
        <p className="text-sm text-muted">{meta.summary}</p>
        <p className="text-sm text-muted">{meta.year}</p>
        <ul className="mt-auto flex flex-wrap gap-2">
          {meta.themes.map((theme) => (
            <li
              key={theme}
              className="rounded-chip border border-border px-2 py-1 text-xs text-foreground"
            >
              {THEME_COPY[theme].label}
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
