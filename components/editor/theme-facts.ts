import { specToParams, type ThemeSpec } from "@/lib/engine/spec"
import {
  neutralFor,
  NEUTRALS,
  statusOptions,
  type StatusName,
} from "@/lib/engine/suggestions"
import {
  checkContrast,
  createTheme,
  type Adjustment,
  type ContrastReport,
  type Theme,
} from "@/lib/engine/theme"

import type { Tint } from "@/lib/engine/tints"
import type { TokenName } from "@/lib/engine/tokens"
import { markTokens } from "@/lib/mark-tokens"

import type { Background, Sample, StatusChoice } from "./types"

/** Everything the editor says about a theme besides wearing it. */
export interface ThemeFacts {
  spec: ThemeSpec
  /** The shortest query that rebuilds the theme. */
  query: string
  /** What each tint would do to this theme. */
  tints: Record<Tint, Sample>
  /** The pages that other background colors would make. */
  backgrounds: {
    primary: Sample
    neutrals: Background[]
    /** The color in use now, when it is neither of those. */
    own: Sample
    /** The neutral that goes best with the primary color. */
    suggested?: string
  }
  statuses: Record<StatusName, StatusChoice>
  contrast: ContrastReport
  adjustments: Adjustment[]
  /** Whether asking for the exact color would undo an adjustment. */
  exactHelps: boolean
}

/** Runs the engine many times, so call it on the server or in the worker. */
export function describeTheme(spec: ThemeSpec): ThemeFacts {
  const theme = createTheme(spec)
  const tinted = (tint: Tint) =>
    sampleOf(tint === spec.tint ? theme : createTheme({ ...spec, tint }))
  const tints = {
    none: tinted("none"),
    soft: tinted("soft"),
    rich: tinted("rich"),
    full: tinted("full"),
  }
  // Below Rich all pages look nearly white or black, which helps nobody choose.
  const strength = spec.tint === "full" ? "full" : "rich"

  return {
    spec,
    query: specToParams(spec).toString(),
    tints,
    backgrounds: {
      primary: spec.canvas
        ? sampleOf(createTheme({ ...spec, canvas: undefined, tint: strength }))
        : tints[strength],
      neutrals: neutralBackgrounds(strength),
      own: tints[strength],
      suggested: neutralFor(spec.color)?.name,
    },
    statuses: describeStatuses(spec, theme),
    contrast: checkContrast(theme),
    adjustments: theme.adjustments,
    exactHelps:
      !spec.exact &&
      theme.adjustments.length >
        createTheme({ ...spec, exact: true }).adjustments.length,
  }
}

function describeStatuses(
  spec: ThemeSpec,
  theme: Theme
): Record<StatusName, StatusChoice> {
  const { destructive, success, warning, info, ...rest } = spec
  const custom = destructive ?? success ?? warning ?? info
  const automatic = custom ? createTheme(rest) : theme
  const options = statusOptions(spec.color)
  const describe = (name: StatusName): StatusChoice => ({
    current: inBoth(theme, name),
    automatic: {
      color: automatic.light.tokens[name],
      fill: inBoth(automatic, name),
      ink: inBoth(
        automatic,
        name === "destructive" ? "background" : `${name}-foreground`
      ),
    },
    options: options[name].map((option) => ({
      ...option,
      fill: statusFill(name, option.color),
    })),
  })
  return {
    destructive: describe("destructive"),
    success: describe("success"),
    warning: describe("warning"),
    info: describe("info"),
  }
}

const fills = new Map<string, string>()

/** A chosen status color comes out the same in every theme, give or take a shade. */
function statusFill(name: StatusName, color: string): string {
  const key = `${name} ${color}`
  const known = fills.get(key)
  if (known) return known
  const theme = createTheme({
    color,
    tint: "none",
    radius: 0,
    [name]: color,
  })
  const fill = inBoth(theme, name)
  fills.set(key, fill)
  return fill
}

const neutralsByTint = new Map<Tint, Background[]>()

/** A page only depends on its own color and strength, so these never change. */
function neutralBackgrounds(tint: Tint): Background[] {
  const known = neutralsByTint.get(tint)
  if (known) return known
  const neutrals = NEUTRALS.map(({ name, color }) => ({
    name,
    color,
    sample: sampleOf(createTheme({ color, tint, radius: 0 })),
  }))
  neutralsByTint.set(tint, neutrals)
  return neutrals
}

export function sampleOf(theme: Theme): Sample {
  const both = (name: TokenName) => inBoth(theme, name)
  const [, second, third] = markTokens(theme.spec)
  return {
    "--sample-page": both("background"),
    "--sample-text": both("foreground"),
    "--sample-card": both("card"),
    "--sample-line": both("border"),
    "--sample-button": both("primary"),
    "--sample-second": both(second),
    "--sample-third": both(third),
  }
}

/** Resolved by the browser, so one value follows light, dark and data-mode. */
function inBoth({ light, dark }: Theme, name: TokenName): string {
  return `light-dark(${light.tokens[name]}, ${dark.tokens[name]})`
}
