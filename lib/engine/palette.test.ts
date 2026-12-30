import { describe, expect, it } from "vitest"

import { toCube, toGpl } from "./palette"
import { createTheme } from "./theme"

const theme = createTheme({ color: "#db0761", tint: "soft", radius: 0 })

describe("toGpl", () => {
  it("names every token of both modes", () => {
    const lines = toGpl(theme).split("\n")
    expect(lines[0]).toBe("GIMP Palette")
    expect(lines).toContain("219   7  97\tlight primary")
    const names = lines.filter((line) => /^[ \d]{3} /.test(line))
    expect(new Set(names.map((line) => line.split("\t")[1])).size).toBe(
      names.length
    )
    expect(names.some((line) => line.endsWith("dark primary-12"))).toBe(true)
  })
})

describe("toCube", () => {
  const rows = toCube(theme).trim().split("\n").slice(2)
  const row = (hex: string) =>
    [1, 3, 5]
      .map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255).toFixed(5))
      .join(" ")

  it("runs from the darkest to the brightest step", () => {
    const steps = theme.dark.scales.primary
    expect(rows).toHaveLength(17 ** 3)
    expect(rows[0]).toBe(row(steps[0]))
    expect(rows.at(-1)).toBe(row(steps[11]))
  })

  it("changes red fastest, and green weighs most", () => {
    const sum = (line: string) =>
      line.split(" ").reduce((total, value) => total + Number(value), 0)
    expect(sum(rows[16])).toBeLessThan(sum(rows[17 * 16]))
    expect(sum(rows[17 * 17 * 16])).toBeLessThan(sum(rows[16]))
  })
})
