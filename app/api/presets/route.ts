import { fail, ok, publicGet, themeLinks } from "@/lib/api"
import { parseColor } from "@/lib/engine/color"
import { specToParams } from "@/lib/engine/spec"
import { PRESETS, closestPresets, searchPresets } from "@/lib/engine/presets"

/**
 * Searches the library by words (`q`) or by nearest color (`near`). Without
 * either it lists every preset in short, because all details would be 50 KB.
 */
export const GET = publicGet(
  ["q", "near", "limit"],
  async (_request, params) => {
    const query = params.get("q")?.slice(0, 200)
    const near = params.get("near")
    const limit = Number(
      params.get("limit") || (query || near ? 10 : PRESETS.length)
    )
    if (!Number.isInteger(limit) || limit < 1) {
      return fail(400, [`"limit" must be a whole number above 0.`])
    }

    const color = near ? parseColor(near) : undefined
    if (near && !color) {
      return fail(400, [`"near" must be a color, such as near=d4a017.`])
    }

    const found = color
      ? closestPresets(color, limit)
      : query && searchPresets(query, limit)
    if (!found) {
      const presets = PRESETS.slice(0, limit)
      return ok({
        count: presets.length,
        hint: "Add q=<words> or near=<hex> to get matching presets with their parameters and install command.",
        presets: presets.map(({ slug, description }) => ({
          slug,
          description,
        })),
      })
    }

    return ok({
      count: found.length,
      ...(found.length === 0 && {
        hint: "No preset has these words. Try near=<hex> for the closest color, leave out q to see all of them, or pick your own color with /api/theme?color=<hex>.",
      }),
      presets: found.map(({ slug, name, description, tags, spec }) => ({
        slug,
        name,
        description,
        tags,
        spec,
        install: themeLinks(specToParams(spec).toString()).install,
      })),
    })
  }
)
