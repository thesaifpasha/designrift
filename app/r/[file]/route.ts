import { THEME_PARAMS, fail, ok, publicGet, readTheme } from "@/lib/api"
import { toRegistryTheme } from "@/lib/engine/format"
import { createTheme } from "@/lib/engine/theme"
import { PRESETS, findPreset } from "@/lib/engine/presets"
import {
  SWITCHER_PARAMS,
  createSwitcher,
  readSwitcherThemes,
} from "@/lib/registry/switcher"
import { SITE_URL } from "@/lib/site"

const PARAMS: Record<string, string[]> = {
  registry: [],
  switcher: SWITCHER_PARAMS,
}

/**
 * A shadcn registry whose items are computed on request:
 * /r/theme.json?color=d4a017, /r/stripe.json, /r/switcher.json?themes=...
 * and the index at /r/registry.json.
 */
export const GET = publicGet(
  (pathname) => PARAMS[itemName(pathname)] ?? THEME_PARAMS,
  async (request, params) => {
    const name = itemName(new URL(request.url).pathname)

    if (name === "registry") return ok(registryIndex())

    if (name === "switcher") {
      const themes = readSwitcherThemes(params)
      return "issues" in themes
        ? fail(400, themes.issues)
        : ok(createSwitcher(themes))
    }

    if (name !== "theme") {
      if (!findPreset(name)) {
        return fail(404, [
          `No theme called "${name.slice(0, 40)}". See ${SITE_URL}/r/registry.json.`,
        ])
      }
      params.set("preset", name)
    }
    const input = readTheme(params)
    if (input instanceof Response) return input
    return ok(toRegistryTheme(createTheme(input.spec), input.name, input))
  }
)

/** "stripe" for /r/stripe.json. */
function itemName(pathname: string): string {
  return pathname.replace(/^.*\//, "").replace(/\.json$/, "")
}

function registryIndex() {
  return {
    $schema: "https://ui.shadcn.com/schema/registry.json",
    name: "designrift",
    homepage: SITE_URL,
    items: [
      ...PRESETS.map(({ slug, name, description, tags }) => ({
        name: slug,
        type: "registry:theme",
        title: name,
        description: `${description} Light and dark theme.`,
        categories: tags,
      })),
      {
        name: "switcher",
        type: "registry:component",
        title: "Theme switcher",
        description:
          "Several designrift themes in one app, with a picker that swaps them instantly.",
      },
    ],
  }
}
