import { cacheLife } from "next/cache"

import { cacheable } from "@/lib/api"

import { buildLlmsTxt } from "./content"

/** Everything an agent needs to theme an app, for agents without the skill. */
export async function GET() {
  return new Response(await read(), {
    headers: {
      ...cacheable(),
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  })
}

async function read() {
  "use cache"
  cacheLife("max")
  return buildLlmsTxt()
}
