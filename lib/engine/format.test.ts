import Color from "colorjs.io"
import { describe, expect, it } from "vitest"

import { formatColor, toCss, toRegistryTheme } from "./format"
import { toHex } from "./radix"
import { createTheme } from "./theme"
import { SHADCN_TOKENS } from "./tokens"
import { PRESETS } from "./presets"

const gold = createTheme({ color: "#d4a017", tint: "rich", radius: 0.5 })

describe("formatColor", () => {
  it("writes OKLCH that a browser reads back as the same color", () => {
    for (const { spec } of PRESETS) {
      const { light, dark } = createTheme(spec)
      for (const hex of [
        ...Object.values(light.tokens),
        ...Object.values(dark.tokens),
      ]) {
        expect(toHex(new Color(formatColor(hex, "oklch")))).toBe(hex)
      }
    }
  })

  it("matches shadcn's notation for neutrals", () => {
    expect(formatColor("#ffffff", "oklch")).toBe("oklch(1 0 0)")
    expect(formatColor("#ffffff", "hsl")).toBe("0 0% 100%")
  })
})

describe("toCss", () => {
  it("sets every shadcn variable in both modes", () => {
    const css = toCss(gold)
    const [, root, dark] = css.split(/^(?::root:root|\.dark\.dark) \{$/m)
    for (const name of SHADCN_TOKENS) {
      expect(root).toContain(`  --${name}: oklch(`)
      expect(dark).toContain(`  --${name}: oklch(`)
    }
    expect(root).toContain("  --radius: 0.5rem;")
  })

  it("gives every token a class, for projects without shadcn/ui", () => {
    const css = toCss(gold)
    for (const name of SHADCN_TOKENS) {
      expect(css).toContain(`  --color-${name}: var(--${name});`)
    }
    expect(css).toContain("  --radius-lg: min(var(--radius), 1rem);")
  })

  it("leaves Tailwind v4 syntax out of the v3 format", () => {
    const css = toCss(gold, { format: "hsl" })
    expect(css).not.toContain("@theme")
    expect(css).toMatch(/--primary: [\d.]+ [\d.]+% [\d.]+%;/)
  })

  it("adds the 12-step scales only when asked", () => {
    expect(toCss(gold)).not.toContain("--primary-12:")
    const css = toCss(gold, { scales: true })
    expect(css).toContain("--gray-12:")
    expect(css).toContain("--color-primary-12: var(--primary-12);")
  })
})

describe("toRegistryTheme", () => {
  it("only maps utilities shadcn doesn't already have", () => {
    const { cssVars } = toRegistryTheme(gold, "gold")
    expect(cssVars.theme).toHaveProperty("color-primary-hover")
    expect(cssVars.theme).toHaveProperty("text-color-primary")
    expect(cssVars.theme).not.toHaveProperty("color-primary")
    expect(cssVars.light.radius).toBe("0.5rem")
    expect(cssVars.dark).not.toHaveProperty("radius")
  })
})
