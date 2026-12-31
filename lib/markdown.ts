import { cacheable } from "@/lib/api"
import { SITE_URL } from "@/lib/site"

/** Agents can fetch the text. Search engines should list the HTML page. */
export function markdown(path: string, body: string) {
  return new Response(body, {
    headers: {
      ...cacheable(),
      "Content-Type": "text/markdown; charset=utf-8",
      "X-Robots-Tag": "noindex",
      Link: `<${SITE_URL}${path}>; rel="canonical"`,
    },
  })
}
