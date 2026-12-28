import { THEME_PARAMS, fail, ok, publicGet, readTheme } from "@/lib/api"
import { toRegistryTheme, type CssRule } from "@/lib/engine/format"
import { createTheme } from "@/lib/engine/theme"

/** shadcn's own choices, with the defaults DesignRift starts from. */
const SHADCN_DEFAULTS: Record<string, string> = {
  base: "ui-sdk",
  style: "vega",
  template: "next",
  baseColor: "neutral",
  theme: "neutral",
  iconLibrary: "lucide",
  font: "inter",
  menuColor: "default",
  menuAccent: "subtle",
}

/** Added by the shadcn CLI or picked on ui.shadcn.com/create. */
const PASSED_THROUGH = ["rtl", "pointer", "fontHeading", "chartColor"]

const SHADCN_PARAMS = [...Object.keys(SHADCN_DEFAULTS), ...PASSED_THROUGH]

/**
 * `npx shadcn init --preset <this url>` scaffolds a new project. shadcn answers
 * with its current setup for the chosen base and we swap in the colors, so new
 * shadcn releases work here without changes.
 */
export const GET = publicGet(
  [...THEME_PARAMS, ...SHADCN_PARAMS, "only", "track"],
  async (_request, params) => {
    const input = readTheme(params)
    if (input instanceof Response) return input

    const upstream = new URL("https://ui.shadcn.com/init")
    for (const name of SHADCN_PARAMS) {
      const value = params.get(name) || SHADCN_DEFAULTS[name]
      if (!value) continue
      if (!/^[a-z0-9-]{1,40}$/i.test(value)) {
        return fail(400, [`"${name}" isn't a value shadcn uses.`])
      }
      upstream.searchParams.set(name, value)
    }
    upstream.searchParams.set("radius", "default")

    const response = await fetch(upstream, { next: { revalidate: 86_400 } })
    if (!response.ok) {
      return fail(response.status === 400 ? 400 : 502, [
        `shadcn didn't accept this setup (${response.status}). Check base, style and template.`,
      ])
    }

    const base = await response.json()
    const theme = toRegistryTheme(createTheme(input.spec), input.name, input)
    return ok({
      ...base,
      cssVars: {
        theme: { ...base.cssVars?.theme, ...theme.cssVars.theme },
        light: { ...base.cssVars?.light, ...theme.cssVars.light },
        dark: { ...base.cssVars?.dark, ...theme.cssVars.dark },
      },
      css: mergeCss(base.css ?? {}, theme.css),
    })
  }
)

/** Keeps shadcn's rules when both sides write to the same layer. */
function mergeCss(base: CssRule, added: CssRule): CssRule {
  const merged = { ...base }
  for (const [selector, rules] of Object.entries(added)) {
    merged[selector] = Object.assign({}, base[selector], rules)
  }
  return merged
}
