import * as radix from "@radix-ui/colors"
import { describe, expect, it } from "vitest"

import { PRIMARIES, neutralFor, statusOptions } from "./suggestions"

describe("suggestions", () => {
  it("offers at least two colors for every status, none like the brand", () => {
    for (const { name, color } of PRIMARIES) {
      for (const options of Object.values(statusOptions(color))) {
        const names = options.map((option) => option.name)
        expect(names.length).toBeGreaterThanOrEqual(2)
        expect(names).not.toContain(name)
      }
    }
  })

  it("offers Radix's own solid colors", () => {
    const scales = radix as unknown as Record<string, Record<string, string>>
    for (const { name, color } of PRIMARIES) {
      const scale = name.toLowerCase()
      expect(color).toBe(scales[scale][`${scale}9`])
    }
  })

  // The pairs Radix recommends in its documentation.
  it.each([
    ["Mauve", ["Tomato", "Red", "Ruby", "Crimson", "Pink", "Plum", "Purple"]],
    ["Slate", ["Iris", "Indigo", "Blue", "Sky", "Cyan"]],
    ["Sage", ["Mint", "Teal", "Jade", "Green"]],
    ["Olive", ["Grass", "Lime"]],
    ["Sand", ["Yellow", "Amber", "Orange", "Brown"]],
  ])("pairs %s with %j", (neutral, names) => {
    for (const { name, color } of PRIMARIES) {
      if (names.includes(name)) expect(neutralFor(color)?.name).toBe(neutral)
    }
  })
})
