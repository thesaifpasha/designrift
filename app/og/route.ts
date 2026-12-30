import { cacheable, publicGet, readTheme } from "@/lib/api"
import { SPEC_PARAMS, specToParams } from "@/lib/engine/spec"
import { PRESETS } from "@/lib/engine/presets"

import { shareImage } from "./image"

/** Share image for one theme: /og?preset=stripe or /og?color=d4a017&tint=full. */
export const GET = publicGet(SPEC_PARAMS, async (_request, params) => {
  const input = readTheme(params)
  if (input instanceof Response) return input

  // Links carry the parameters, not the name, so look for a preset that matches.
  const preset = PRESETS.find(
    ({ spec }) => specToParams(spec).toString() === input.query
  )
  const image = await shareImage(input.spec, preset?.name ?? input.spec.color)
  return new Response(new Uint8Array(image), {
    headers: { ...cacheable(), "Content-Type": "image/jpeg" },
  })
})
