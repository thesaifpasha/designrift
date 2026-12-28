import type { MetadataRoute } from "next"

import { SITE_URL } from "@/lib/site"

/** Open to everyone, agents included: the API is meant to be fetched. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
