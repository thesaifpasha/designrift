import { parseColor } from "./color"
import { findPreset } from "./presets"

export const TINTS = ["none", "soft", "rich", "full"] as const

/** How much of the canvas color backgrounds, cards and borders carry. */
export type Tint = (typeof TINTS)[number]

/** Everything needed to rebuild a theme. It fits in a URL, so nothing is stored. */
export interface ThemeSpec {
  /** Brand color: buttons, links, focus rings and charts. */
  color: string
  tint: Tint
  /** Corner radius in rem. */
  radius: number
  /** Where backgrounds and grays take their hue from. Defaults to `color`. */
  canvas?: string
  /** Gives secondary buttons and half the charts their own hue. */
  secondary?: string
  destructive?: string
  success?: string
  warning?: string
  info?: string
  /** Never adjust `color` for contrast; switch to dark text instead. */
  exact?: boolean
}

export const DEFAULT_SPEC = {
  tint: "soft",
  radius: 0.625,
} satisfies Partial<ThemeSpec>

const OPTIONAL_COLORS = [
  "canvas",
  "secondary",
  "destructive",
  "success",
  "warning",
  "info",
] as const

export const SPEC_PARAMS = [
  "preset",
  "color",
  "tint",
  "radius",
  ...OPTIONAL_COLORS,
  "exact",
]

export type SpecResult =
  | { spec: ThemeSpec; preset?: string; issues?: undefined }
  | { spec?: undefined; issues: string[] }

/**
 * Reads a theme from query parameters. `preset` starts from a library entry and
 * the rest override it. Every problem is reported at once, in words an agent
 * can act on.
 */
export function parseSpec(params: URLSearchParams): SpecResult {
  const issues: string[] = []
  const presetSlug = params.get("preset")
  const preset = presetSlug ? findPreset(presetSlug) : undefined
  if (presetSlug && !preset) {
    issues.push(
      `Unknown preset "${clip(presetSlug)}". GET /api/presets lists them.`
    )
  }

  const colors: Partial<Record<string, string>> = {}
  for (const name of ["color", ...OPTIONAL_COLORS]) {
    const raw = params.get(name)
    if (raw === null || raw === "") continue
    const hex = parseColor(raw)
    if (hex) colors[name] = hex
    else {
      issues.push(
        `"${clip(raw)}" is not a color for "${name}". Use hex without the # (d4a017), or any URL-encoded CSS color.`
      )
    }
  }

  const tint = params.get("tint") || preset?.spec.tint || DEFAULT_SPEC.tint
  if (!isTint(tint)) {
    issues.push(`"tint" must be one of ${TINTS.join(", ")}.`)
  }

  const rawRadius = params.get("radius")
  const radius = rawRadius
    ? Number(rawRadius)
    : (preset?.spec.radius ?? DEFAULT_SPEC.radius)
  if (!(radius >= 0 && radius <= 2)) {
    issues.push(`"radius" is in rem and must be between 0 and 2.`)
  }

  const color = colors.color ?? preset?.spec.color
  if (!color && !issues.length) {
    issues.push(
      `Pass "color" (for example ?color=d4a017) or "preset" (for example ?preset=stripe).`
    )
  }

  if (issues.length || !color || !isTint(tint)) return { issues }

  const exact = params.get("exact")
  return {
    preset: preset?.slug,
    spec: {
      ...preset?.spec,
      ...colors,
      color,
      tint,
      radius: Math.round(radius * 1000) / 1000,
      ...(exact === "1" || exact === "true" ? { exact: true } : {}),
    },
  }
}

/** The shortest query that rebuilds this theme. Equal themes give equal queries, so caches hit. */
export function specToParams(spec: ThemeSpec): URLSearchParams {
  const params = new URLSearchParams({ color: spec.color.slice(1) })
  if (spec.tint !== DEFAULT_SPEC.tint) params.set("tint", spec.tint)
  if (spec.radius !== DEFAULT_SPEC.radius) {
    params.set("radius", String(spec.radius))
  }
  for (const name of OPTIONAL_COLORS) {
    const value = spec[name]
    if (value) params.set(name, value.slice(1))
  }
  if (spec.exact) params.set("exact", "1")
  return params
}

function isTint(value: string): value is Tint {
  return (TINTS as readonly string[]).includes(value)
}

/** Error messages echo input, so keep it short. */
function clip(value: string): string {
  return value.length > 40 ? `${value.slice(0, 40)}...` : value
}
