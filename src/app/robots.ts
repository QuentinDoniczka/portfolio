import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/seo";
import { IS_INDEXABLE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // One of the two locks IS_INDEXABLE commands: the other is the root layout's robots meta.
  // Opening only one leaves the site out of the index anyway.
  if (!IS_INDEXABLE) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/work",
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
