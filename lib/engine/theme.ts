import {
  blend,
  contrast,
  ensureContrast,
  fromOklch,
  toOklch,
  type Oklch,
} from "./color"
import { generateRadixScales, type Appearance, type Scale } from "./radix"
import type { ThemeSpec } from "./spec"
import type { Tint } from "./tints"
import { TEXT_PAIRS, type TokenName, type Tokens } from "./tokens"

/** WCAG AA for body text. */
const AA = 4.5

/**
 * Contrast a button needs against its card to be noticed. Pastels with dark
 * text get by with little; on dark cards a button has to glow a bit.
 */
const VISIBLE: Record<Appearance, number> = { light: 1.35, dark: 2.6 }

export interface ThemeScales {
  primary: Scale
  gray: Scale
  secondary?: Scale
}

export interface ThemeMode {
  tokens: Tokens
  scales: ThemeScales
}

/** At most one per mode, from the brand color to the color the button got. */
export interface Adjustment {
  mode: Appearance
  from: string
  to: string
  reason: string
}

export interface Theme {
  spec: ThemeSpec
  light: ThemeMode
  dark: ThemeMode
  /** Places where the brand color could not be used exactly as given. */
  adjustments: Adjustment[]
}

export interface ContrastPair {
  text: TokenName
  background: TokenName
  light: number
  dark: number
}

export interface ContrastReport {
  /** The lowest text contrast anywhere in the theme. */
  minimum: number
  passesAA: boolean
  pairs: ContrastPair[]
}

/** Page lightness and chroma per tint, plus the chroma the grays are built from. */
const CANVAS: Record<
  Tint,
  Record<Appearance, { l: number; c: number; gray: number }>
> = {
  none: {
    light: { l: 1, c: 0, gray: 0 },
    dark: { l: 0.145, c: 0, gray: 0 },
  },
  soft: {
    light: { l: 0.992, c: 0.004, gray: 0.012 },
    dark: { l: 0.16, c: 0.008, gray: 0.014 },
  },
  rich: {
    light: { l: 0.972, c: 0.02, gray: 0.04 },
    dark: { l: 0.185, c: 0.022, gray: 0.04 },
  },
  full: {
    light: { l: 0.93, c: 0.06, gray: 0.08 },
    dark: { l: 0.22, c: 0.05, gray: 0.08 },
  },
}

/** Radix step 9 of red, green, amber and blue. Only hue and chroma are used. */
const STATUS_COLORS = {
  destructive: "#e5484d",
  success: "#30a46c",
  warning: "#ffc53d",
  info: "#0090ff",
}

/**
 * How far steps 3-8 sit above the page in Radix's own dark gray. Lighter pages
 * squeeze that spacing, which would sink buttons and rows into their card.
 */
const DARK_LIFT = [0, 0, 0.074, 0.107, 0.135, 0.17, 0.223, 0.311]

/**
 * Lightness tells five series apart, also without color vision. The small hue
 * drift adds richness and stays in the brand's family.
 */
const CHART_STEPS: Record<Appearance, [lightness: number, hue: number][]> = {
  light: [
    [0.62, 0],
    [0.75, 12],
    [0.5, -12],
    [0.84, 20],
    [0.39, -20],
  ],
  dark: [
    [0.72, 0],
    [0.58, 12],
    [0.83, -12],
    [0.47, 20],
    [0.91, -20],
  ],
}

export function createTheme(spec: ThemeSpec): Theme {
  const adjustments: Adjustment[] = []
  return {
    spec,
    light: createMode(spec, "light", adjustments),
    dark: createMode(spec, "dark", adjustments),
    adjustments,
  }
}

export function checkContrast(theme: Theme): ContrastReport {
  const pairs = TEXT_PAIRS.map(([text, background]) => {
    const [light, dark] = [theme.light, theme.dark].map(({ tokens }) => {
      // Rounding down never reports a pass that isn't one.
      const ratio = contrast(tokens[text], tokens[background])
      return Math.floor(ratio * 100) / 100
    })
    return { text, background, light, dark }
  })
  const minimum = Math.min(...pairs.flatMap(({ light, dark }) => [light, dark]))
  return { minimum, passesAA: minimum >= AA, pairs }
}

function createMode(
  spec: ThemeSpec,
  mode: Appearance,
  adjustments: Adjustment[]
): ThemeMode {
  const surfaces = createSurfaces(spec, mode)
  const { page, background, card, popover, sidebar } = surfaces

  const scalesFor = (accent: string) => {
    const scales = generateRadixScales({
      appearance: mode,
      accent,
      gray: surfaces.gray,
      background,
    })
    return {
      accent: settleSurfaces(scales.accent, page, mode),
      gray: settleSurfaces(scales.gray, page, mode),
    }
  }
  const { accent: primary, gray } = scalesFor(spec.color)
  const solidFor = (color: string) =>
    createSolid(color, spec, mode, gray, [background, card])
  const solid = solidFor(spec.color)
  if (solid.reasons.length > 0) {
    adjustments.push({
      mode,
      from: spec.color,
      to: solid.color,
      reason: solid.reasons.join(" "),
    })
  }
  const highlight = spec.secondary ? solidFor(spec.secondary) : solid

  // With no tint, highlighted rows stay neutral like shadcn's own.
  const neutral = spec.tint === "none"
  const accentScale = neutral ? gray : primary
  const secondaryScale = spec.secondary
    ? scalesFor(spec.secondary).accent
    : gray

  // Resting, hovered and pressed. Dark cards already sit near step 3, so
  // anything on them starts one step higher.
  const rest = mode === "light" ? 2 : 3
  const muted = gray[rest]
  const [accent, accentHover, accentActive] = accentScale.slice(rest)
  const [secondary, secondaryHover, secondaryActive] =
    secondaryScale.slice(rest)

  const panels = [background, card, popover, sidebar, muted]
  const foreground = ensureContrast(gray[11], panels, 7)
  // Hovered rows contain muted text too, such as dates and shortcuts.
  const mutedForeground = ensureContrast(gray[10], [...panels, accent], AA)
  const ring = ensureContrast(primary[7], [background, card], 3)
  const accentForeground = ensureContrast(
    accentScale[11],
    [accent, accentHover, accentActive],
    AA
  )

  const status = createStatuses(spec, mode, [background, card, popover])
  const charts = createCharts(solid.color, spec.secondary, mode)

  return {
    scales: {
      primary: primary.with(8, solid.color).with(9, solid.hover),
      gray,
      ...(spec.secondary && {
        secondary: secondaryScale
          .with(8, highlight.color)
          .with(9, highlight.hover),
      }),
    },
    tokens: {
      background,
      foreground,
      card,
      "card-foreground": foreground,
      popover,
      "popover-foreground": foreground,
      primary: solid.color,
      "primary-foreground": solid.foreground,
      secondary,
      "secondary-foreground": ensureContrast(
        secondaryScale[11],
        [secondary, secondaryHover, secondaryActive],
        AA
      ),
      muted,
      "muted-foreground": mutedForeground,
      accent,
      "accent-foreground": accentForeground,
      border: gray[4],
      input: gray[mode === "light" ? 6 : 5],
      ring,
      ...charts,
      sidebar,
      "sidebar-foreground": foreground,
      "sidebar-primary": solid.color,
      "sidebar-primary-foreground": solid.foreground,
      "sidebar-accent": accent,
      "sidebar-accent-foreground": accentForeground,
      "sidebar-border": gray[4],
      "sidebar-ring": ring,
      "primary-hover": solid.hover,
      "primary-active": solid.active,
      "primary-text": ensureContrast(
        solid.neutral ? gray[11] : primary[10],
        [...panels, accent],
        AA
      ),
      "secondary-hover": secondaryHover,
      "secondary-active": secondaryActive,
      "accent-hover": accentHover,
      "accent-active": accentActive,
      highlight: highlight.color,
      "highlight-foreground": highlight.foreground,
      "highlight-hover": highlight.hover,
      "highlight-active": highlight.active,
      "border-hover": gray[7],
      ...status,
      invert: mode === "light" ? foreground : gray[5],
      "invert-foreground": mode === "light" ? background : foreground,
    },
  }
}

/** The page and everything that sits on it, plus the color the grays grow from. */
function createSurfaces(spec: ThemeSpec, mode: Appearance) {
  const { c, h } = toOklch(spec.canvas ?? spec.color)
  const canvas = CANVAS[spec.tint][mode]
  // A muted canvas color tints less than a vivid one, and gray not at all.
  const strength = Math.min(1, c / 0.1)
  const page: Oklch = { l: canvas.l, c: canvas.c * strength, h }
  const surface = (l: number, chroma: number) =>
    fromOklch({ l, c: page.c * chroma, h })

  const gray = fromOklch({ l: 0.6, c: canvas.gray * strength, h })
  if (mode === "light") {
    // Cards read as paper lying on the page.
    const paper = surface(page.l + (1 - page.l) * 0.65, 0.35)
    return {
      page,
      gray,
      background: fromOklch(page),
      card: paper,
      popover: paper,
      sidebar: surface(page.l - 0.012, 1.25),
    }
  }
  // In the dark, whatever floats higher is lit more.
  return {
    page,
    gray,
    background: fromOklch(page),
    card: surface(page.l + 0.03, 1.05),
    popover: surface(page.l + 0.045, 1.1),
    sidebar: surface(page.l + 0.015, 1),
  }
}

/**
 * Radix tunes its scales for near-neutral pages. On a strongly tinted one the
 * surface and border steps need at least the page's own chroma, or a golden
 * page ends up with dusty gray buttons.
 */
function settleSurfaces(scale: Scale, page: Oklch, mode: Appearance): Scale {
  return scale.map((hex, i) => {
    if (i > 7) return hex
    const { l, c, h } = toOklch(hex)
    if (i < 2) {
      // Steps 1 and 2 are the page itself and one shade away from it.
      if (c >= page.c) return hex
      const shift = mode === "dark" ? 0.02 : -0.012
      return fromOklch({ ...page, l: page.l + shift * i })
    }
    return fromOklch({
      l: mode === "dark" ? Math.max(l, page.l + DARK_LIFT[i]) : l,
      c: Math.max(c, page.c * (1 + i * 0.1)),
      h: c === 0 ? page.h : h,
    })
  })
}

/** A strong fill: its color, the text on it, and how it reacts to a pointer. */
function createSolid(
  source: string,
  { exact }: ThemeSpec,
  mode: Appearance,
  gray: Scale,
  panels: string[]
) {
  const reasons: string[] = []
  let color = source
  let neutral = false
  if (!isVisible(color, panels, mode)) {
    if (toOklch(color).c < 0.03) {
      // Black on a dark page or white on a light one flips, as in shadcn/ui.
      neutral = true
      color = gray[11]
      reasons.push("Flipped, because it would disappear into the page.")
    } else if (!exact) {
      color = standOut(color, panels, mode)
      reasons.push(
        `${mode === "dark" ? "Lightened" : "Darkened"} just enough to stand out from the page.`
      )
    }
  }

  let foreground = "#ffffff"
  if (contrast(foreground, color) < AA) {
    // A small step darker often makes white work, which suits most brand
    // colors better than dark text. Golds and limes would turn to mud.
    const darker = ensureContrast(color, [foreground], AA)
    const { l, c, h } = toOklch(color)
    if (!exact && l - toOklch(darker).l <= 0.09) {
      color = darker
      reasons.push("Darkened so white text on it passes WCAG AA.")
    } else {
      const ink = fromOklch({ l: 0.27, c: Math.min(0.05, c * 0.4), h })
      foreground = ensureContrast(ink, [color], AA)
    }
  }
  // Radix borrows the hover shade's saturation from a neighboring step, which
  // looks dusty next to a vivid button. This keeps the button's own.
  const rest = toOklch(color)
  const shade = (shift: number) => fromOklch({ ...rest, l: rest.l + shift })
  const direction = rest.l > 0.4 ? -1 : 1
  const reach = 0.03 / (rest.l + 0.1)
  let hover = shade(direction * reach)
  // Pressing goes further the same way, or it would look like letting go.
  let active = shade(direction * (reach + 0.04))
  if (
    Math.min(contrast(foreground, hover), contrast(foreground, active)) < AA
  ) {
    // Going darker would swallow dark text, so this one lights up instead.
    hover = shade(0.03)
    active = shade(0.055)
  }

  return { color, foreground, hover, active, neutral, reasons }
}

function isVisible(color: string, panels: string[], mode: Appearance) {
  return panels.every((panel) => contrast(color, panel) >= VISIBLE[mode])
}

/**
 * Radix swaps a color that is hard to see for the solid step of a similar
 * scale, which turns navy into baby blue. This moves lightness only as far as
 * needed and keeps the saturation, so it still looks like the brand.
 */
function standOut(color: string, panels: string[], mode: Appearance): string {
  const { l, c, h } = toOklch(color)
  for (let step = 1; step <= 100; step++) {
    const lightness = mode === "dark" ? l + step / 100 : l - step / 100
    // Colorfulness shrinks towards black and white, so it moves along.
    const saturation =
      mode === "dark" ? lightness / l : (1.1 - lightness) / (1.1 - l)
    const candidate = fromOklch({ l: lightness, c: c * saturation, h })
    if (isVisible(candidate, panels, mode)) return candidate
  }
  return color
}

/**
 * Success, warning and info work as `bg-x text-x-foreground` and as
 * `bg-x/10 text-x-foreground`, the two ways shadcn projects use them.
 * `x-text` is for text and icons straight on the page. shadcn has one
 * destructive token and uses it for both text and a 10-20% wash of itself.
 */
function createStatuses(spec: ThemeSpec, mode: Appearance, panels: string[]) {
  const light = mode === "light"
  const wash = light ? 0.1 : 0.2

  const readable = (color: string, on: string[]) => {
    // The wash is made of the text color itself, so settle both together.
    let result = ensureContrast(color, on, AA)
    for (let i = 0; i < 6; i++) {
      const washes = on.map((panel) => blend(result, panel, wash))
      const next = ensureContrast(result, [...on, ...washes], AA)
      if (next === result) break
      result = next
    }
    return result
  }

  // Neon badges look foreign in a muted palette, so statuses follow the
  // brand's own intensity unless they were chosen explicitly.
  const vividness = 0.65 + 0.35 * Math.min(1, toOklch(spec.color).c / 0.17)

  const build = (name: "success" | "warning" | "info") => {
    const custom = spec[name]
    const { l, c: chroma, h } = toOklch(custom ?? STATUS_COLORS[name])
    const c = custom ? chroma : chroma * vividness
    const solid = fromOklch({
      l: light ? Math.min(0.84, Math.max(0.68, l)) : 0.46,
      c: light ? c : c * 0.8,
      h,
    })
    const washes = panels.map((panel) => blend(solid, panel, wash))
    const ink = light
      ? { l: 0.28, c: Math.min(0.06, c * 0.4), h }
      : { l: 0.93, c: Math.min(0.06, c * 0.4), h }
    return {
      solid,
      foreground: ensureContrast(fromOklch(ink), [solid], AA),
      text: ensureContrast(
        fromOklch({ l: light ? 0.55 : 0.78, c, h }),
        [...panels, ...washes],
        AA
      ),
    }
  }

  const red = toOklch(spec.destructive ?? STATUS_COLORS.destructive)
  const success = build("success")
  const warning = build("warning")
  const info = build("info")
  return {
    destructive: readable(fromOklch({ ...red, l: light ? 0.58 : 0.7 }), panels),
    success: success.solid,
    "success-foreground": success.foreground,
    "success-text": success.text,
    warning: warning.solid,
    "warning-foreground": warning.foreground,
    "warning-text": warning.text,
    info: info.solid,
    "info-foreground": info.foreground,
    "info-text": info.text,
  }
}

function createCharts(
  color: string,
  secondary: string | undefined,
  mode: Appearance
) {
  const first = toOklch(color)
  const second = secondary ? toOklch(secondary) : undefined
  const [one, two, three, four, five] = CHART_STEPS[mode].map(
    ([l, offset], i) => {
      const base = second && i % 2 === 1 ? second : first
      const h = second ? base.h + offset / 3 : base.h + offset
      return fromOklch({ l, c: Math.min(0.19, base.c), h })
    }
  )
  return {
    "chart-1": one,
    "chart-2": two,
    "chart-3": three,
    "chart-4": four,
    "chart-5": five,
  }
}
