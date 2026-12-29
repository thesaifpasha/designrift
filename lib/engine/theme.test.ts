import { describe, expect, it } from "vitest"

import { contrast, fromOklch, parseColor, toOklch } from "./color"
import { parseSpec, specToParams, type ThemeSpec } from "./spec"
import { checkContrast, createTheme } from "./theme"
import { TINTS } from "./tints"
import { PRESETS, closestPresets, searchPresets } from "./presets"

/** Evenly spread over the whole sRGB cube, plus the awkward corners. */
const COLORS = [
  "#000000",
  "#ffffff",
  "#808080",
  "#8d8d8d",
  "#d4a017",
  "#ffff00",
  "#00ffff",
  "#ff00ff",
  ...Array.from({ length: 6 ** 3 }, (_, i) => {
    const rgb = [i % 6, Math.floor(i / 6) % 6, Math.floor(i / 36)]
    return `#${rgb.map((v) => (v * 51).toString(16).padStart(2, "0")).join("")}`
  }),
]

const spec = (color: string, rest: Partial<ThemeSpec> = {}): ThemeSpec => ({
  color,
  tint: "soft",
  radius: 0.625,
  ...rest,
})

describe("createTheme", () => {
  it.each(TINTS)("passes WCAG AA for every color with tint %s", (tint) => {
    const failures = COLORS.flatMap((color) =>
      [false, true].flatMap((exact) => {
        const report = checkContrast(createTheme(spec(color, { tint, exact })))
        return report.pairs
          .filter(({ light, dark }) => Math.min(light, dark) < 4.5)
          .map((pair) => ({ color, exact, ...pair }))
      })
    )
    expect(failures).toEqual([])
  })

  it("passes WCAG AA when the canvas fights the brand color", () => {
    const canvases = ["#ff0000", "#00ff00", "#0000ff", "#ffee00", "#6a3fd0"]
    const failures = canvases.flatMap((canvas) =>
      COLORS.filter((_, i) => i % 5 === 0).flatMap((color) => {
        const theme = createTheme(
          spec(color, { canvas, secondary: canvas, tint: "full" })
        )
        return checkContrast(theme).passesAA ? [] : [{ color, canvas }]
      })
    )
    expect(failures).toEqual([])
  })

  it("passes WCAG AA for every preset", () => {
    const failing = PRESETS.filter(
      (preset) => !checkContrast(createTheme(preset.spec)).passesAA
    )
    expect(failing).toEqual([])
  })

  it("puts dark text on gold, where Radix's own rule picks white", () => {
    const { tokens } = createTheme(spec("#d4a017")).light
    expect(tokens.primary).toBe("#d4a017")
    expect(contrast("#ffffff", tokens.primary)).toBeLessThan(3)
    expect(
      contrast(tokens["primary-foreground"], tokens.primary)
    ).toBeGreaterThan(4.5)
  })

  it("keeps white text on tomato by darkening it slightly, and says so", () => {
    const theme = createTheme(spec("#e54d2e"))
    expect(theme.light.tokens["primary-foreground"]).toBe("#ffffff")
    expect(theme.light.tokens.primary).not.toBe("#e54d2e")
    expect(theme.adjustments[0]).toMatchObject({
      mode: "light",
      from: "#e54d2e",
    })
  })

  it("never touches the brand color when it must be exact", () => {
    const theme = createTheme(spec("#e54d2e", { exact: true }))
    expect(theme.light.tokens.primary).toBe("#e54d2e")
    expect(theme.adjustments).toEqual([])
  })

  it.each(["#1e3a5f", "#7b1e3a", "#0b5d3b", "#4a2c17"])(
    "lifts %s off a dark page without turning it into another color",
    (color) => {
      const { tokens } = createTheme(spec(color)).dark
      const [brand, button] = [toOklch(color), toOklch(tokens.primary)]
      expect(contrast(tokens.primary, tokens.card)).toBeGreaterThan(2.5)
      expect(button.l - brand.l).toBeLessThan(0.2)
      expect(Math.abs(button.h - brand.h)).toBeLessThan(5)
    }
  )

  it.each(["#fbcfe8", "#ddd6fe", "#fda4af"])(
    "keeps the pastel %s on a light page",
    (color) => {
      const { light } = createTheme(spec(color))
      expect(light.tokens.primary).toBe(color)
    }
  )

  it("explains a change once per mode", () => {
    for (const color of ["#7b1e3a", "#e54d2e", "#ffffff", "#000000"]) {
      const { adjustments, light, dark } = createTheme(spec(color))
      const modes = adjustments.map(({ mode }) => mode)
      expect(new Set(modes).size).toBe(modes.length)
      for (const { mode, from, to } of adjustments) {
        expect(from).toBe(color)
        expect(to).toBe({ light, dark }[mode].tokens.primary)
      }
    }
  })

  it("flips black to near-white in dark mode instead of hiding it", () => {
    const { light, dark } = createTheme(spec("#000000", { tint: "none" }))
    expect(toOklch(light.tokens.primary).l).toBeLessThan(0.3)
    expect(toOklch(dark.tokens.primary).l).toBeGreaterThan(0.85)
  })

  it("gives hover and pressed states their own colors", () => {
    for (const { spec } of PRESETS) {
      const theme = createTheme(spec)
      for (const { tokens } of [theme.light, theme.dark]) {
        const states = [
          tokens.primary,
          tokens["primary-hover"],
          tokens["primary-active"],
        ]
        expect(new Set(states).size).toBe(3)
      }
    }
  })

  it("offers the second color at full strength, next to its quiet button shade", () => {
    const { light } = createTheme(spec("#0b5d3b", { secondary: "#ffc21a" }))
    expect(light.tokens.highlight).toBe("#ffc21a")
    expect(toOklch(light.tokens.secondary).c).toBeLessThan(
      toOklch(light.tokens.highlight).c
    )
  })

  it("presses further than it hovers, never back towards rest", () => {
    const reversed = COLORS.filter((color) => {
      const { light, dark } = createTheme(spec(color))
      return [light, dark].some(({ tokens }) => {
        const [rest, hover, active] = [
          tokens.primary,
          tokens["primary-hover"],
          tokens["primary-active"],
        ].map((hex) => toOklch(hex).l)
        return Math.abs(active - rest) <= Math.abs(hover - rest)
      })
    })
    expect(reversed).toEqual([])
  })

  it("tints surfaces more as tint rises, and not at all for none", () => {
    const chroma = TINTS.map((tint) => {
      const { light, dark } = createTheme(spec("#d4a017", { tint }))
      return [light, dark].map((m) => toOklch(m.tokens.background).c)
    })
    expect(chroma[0]).toEqual([0, 0])
    for (const mode of [0, 1]) {
      const values = chroma.map((pair) => pair[mode])
      expect(values).toEqual([...values].sort((a, b) => a - b))
      expect(new Set(values).size).toBe(TINTS.length)
    }
  })
})

describe("theme specs", () => {
  it("survive a round trip through a URL", () => {
    for (const preset of PRESETS) {
      const result = parseSpec(specToParams(preset.spec))
      expect(result.spec).toEqual(preset.spec)
    }
  })

  it("let parameters override a preset", () => {
    const result = parseSpec(new URLSearchParams("preset=stripe&radius=0"))
    expect(result.spec).toMatchObject({ color: "#533afd", radius: 0 })
  })

  it.each([
    ["d4a017", "#d4a017"],
    ["#D4A017", "#d4a017"],
    ["abc", "#aabbcc"],
    ["rebeccapurple", "#663399"],
    ["oklch(0.7 0.15 85)", fromOklch({ l: 0.7, c: 0.15, h: 85 })],
  ])("read %s as a color", (input, expected) => {
    expect(parseColor(input)).toBe(expected)
  })

  it.each(["", "nope", "#12345", "rgb(1 2 3 / 50%)", "x".repeat(65), "url(x)"])(
    "reject %j",
    (input) => expect(parseColor(input)).toBeUndefined()
  )

  it("report every problem at once", () => {
    const params = new URLSearchParams("color=nope&tint=loud&radius=9")
    expect(parseSpec(params).issues).toHaveLength(3)
    expect(parseSpec(new URLSearchParams()).issues).toHaveLength(1)
  })
})

describe("preset matching", () => {
  it.each([
    ["make it look like Linear", "linear"],
    ["cozy coffee shop", "starbucks"],
    ["hacker terminal", "supabase"],
    ["invoices and payments", "stripe"],
    ["kids learning app", "duolingo"],
  ])("finds %s", (query, slug) => {
    expect(searchPresets(query, 3).map((preset) => preset.slug)).toContain(slug)
  })

  it("returns nothing rather than a bad guess", () => {
    expect(searchPresets("zzz qqq", 5)).toEqual([])
  })

  it("finds the nearest brand color", () => {
    expect(closestPresets("#0067cd", 1)[0].slug).toBe("apple")
  })
})
