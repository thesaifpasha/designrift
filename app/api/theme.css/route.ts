import { THEME_PARAMS, cacheable, publicGet, readTheme } from "@/lib/api"
import { toCss } from "@/lib/engine/format"
import { createTheme } from "@/lib/engine/theme"

/** The same theme as a stylesheet, for projects that don't use the shadcn CLI. */
export const GET = publicGet(THEME_PARAMS, async (_request, params) => {
  const input = readTheme(params)
  if (input instanceof Response) return input
  return new Response(toCss(createTheme(input.spec), input), {
    headers: { ...cacheable(), "Content-Type": "text/css; charset=utf-8" },
  })
})
