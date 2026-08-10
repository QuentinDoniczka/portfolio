import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/seo";
import { IS_INDEXABLE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // V1 copy is still placeholder ("A COMPLETER"): keep crawlers out until the flag flips.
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
