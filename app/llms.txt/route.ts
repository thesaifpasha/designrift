import { cacheable } from "@/lib/api"

import { buildLlmsTxt } from "./content"

export const dynamic = "force-static"

/** Everything an agent needs to theme an app, for agents without the skill. */
export async function GET() {
  return new Response(await buildLlmsTxt(), {
    headers: { ...cacheable(), "Content-Type": "text/plain; charset=utf-8" },
  })
}
