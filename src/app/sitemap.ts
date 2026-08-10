import type { MetadataRoute } from "next";

import { getAllProjects } from "@/content/projects";
import { absoluteUrl } from "@/lib/seo";
import { SITE_LAST_MODIFIED } from "@/lib/site";
import { THEMES } from "@/lib/taxonomy";

export default function sitemap(): MetadataRoute.Sitemap {
  const themeEntries: MetadataRoute.Sitemap = THEMES.map((theme) => ({
    url: absoluteUrl(`/tags/${theme}`),
    lastModified: SITE_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const projectEntries: MetadataRoute.Sitemap = getAllProjects().map(({ meta }) => ({
    url: absoluteUrl(`/projects/${meta.slug}`),
    lastModified: meta.updated,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  return [
    {
      url: absoluteUrl("/"),
      lastModified: SITE_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: absoluteUrl("/contact"),
      lastModified: SITE_LAST_MODIFIED,
      changeFrequency: "yearly",
      priority: 0.5,
    },
    ...themeEntries,
    ...projectEntries,
  ];
}
