import { toOklch } from "./color"

export interface Suggestion {
  name: string
  color: string
}

/** The solid step of every colorful Radix scale. Any of them is a safe start. */
export const PRIMARIES: Suggestion[] = [
  { name: "Tomato", color: "#e54d2e" },
  { name: "Red", color: "#e5484d" },
  { name: "Ruby", color: "#e54666" },
  { name: "Crimson", color: "#e93d82" },
  { name: "Pink", color: "#d6409f" },
  { name: "Plum", color: "#ab4aba" },
  { name: "Purple", color: "#8e4ec6" },
  { name: "Violet", color: "#6e56cf" },
  { name: "Iris", color: "#5b5bd6" },
  { name: "Indigo", color: "#3e63dd" },
  { name: "Blue", color: "#0090ff" },
  { name: "Sky", color: "#7ce2fe" },
  { name: "Cyan", color: "#00a2c7" },
  { name: "Teal", color: "#12a594" },
  { name: "Mint", color: "#86ead4" },
  { name: "Jade", color: "#29a383" },
  { name: "Green", color: "#30a46c" },
  { name: "Grass", color: "#46a758" },
  { name: "Lime", color: "#bdee63" },
  { name: "Yellow", color: "#ffe629" },
  { name: "Amber", color: "#ffc53d" },
  { name: "Orange", color: "#f76b15" },
  { name: "Brown", color: "#ad7f58" },
  { name: "Gold", color: "#978365" },
]

/**
 * Canvas colors that turn the grays into Radix's tinted ones. They are vivid
 * because the tint decides how little of them ends up in the page.
 */
export const NEUTRALS: Suggestion[] = [
  { name: "Slate", color: "#6885c3" },
  { name: "Mauve", color: "#8a7abc" },
  { name: "Sage", color: "#349a82" },
  { name: "Olive", color: "#64955b" },
  { name: "Sand", color: "#8d8a3c" },
]

/** The neutral Radix pairs with colors of this hue. Black and white need none. */
export function neutralFor(color: string): Suggestion | undefined {
  const { c, h } = toOklch(color)
  if (c < 0.03) return undefined
  const name =
    h < 35 || h >= 285
      ? "Mauve"
      : h < 112
        ? "Sand"
        : h < 148
          ? "Olive"
          : h < 190
            ? "Sage"
            : "Slate"
  return NEUTRALS.find((neutral) => neutral.name === name)
}

export type StatusName = "destructive" | "success" | "warning" | "info"

/** Colors people already read as each status, the most familiar one first. */
const STATUS_COLORS: Record<StatusName, string[]> = {
  destructive: ["Red", "Ruby", "Tomato", "Crimson"],
  success: ["Green", "Jade", "Teal", "Grass"],
  warning: ["Amber", "Yellow", "Orange"],
  info: ["Blue", "Sky", "Cyan", "Indigo"],
}

/**
 * Status colors to choose from. Leaves out any that would pass for the brand
 * color, because a warning that looks like a normal button is no warning.
 */
export function statusOptions(
  primary: string
): Record<StatusName, Suggestion[]> {
  const brand = toOklch(primary)
  const options = (status: StatusName) =>
    PRIMARIES.filter(({ name, color }) => {
      if (!STATUS_COLORS[status].includes(name)) return false
      const { l, c, h } = toOklch(color)
      const lookalike =
        brand.c > 0.05 &&
        hueDistance(h, brand.h) < 8 &&
        Math.abs(l - brand.l) < 0.12 &&
        Math.abs(c - brand.c) < 0.08
      return !lookalike
    }).sort(
      (a, b) =>
        STATUS_COLORS[status].indexOf(a.name) -
        STATUS_COLORS[status].indexOf(b.name)
    )
  return {
    destructive: options("destructive"),
    success: options("success"),
    warning: options("warning"),
    info: options("info"),
  }
}

function hueDistance(a: number, b: number): number {
  const distance = Math.abs(a - b) % 360
  return Math.min(distance, 360 - distance)
}
