import Color from "colorjs.io"

import { toHex } from "./radix"

export interface Oklch {
  l: number
  c: number
  h: number
}

/**
 * Reads any CSS color, plus bare hex like `d4a017` since `#` is awkward in
 * URLs. Returns `#rrggbb`, or undefined when the input isn't a solid color.
 */
export function parseColor(input: string): string | undefined {
  const value = input.trim()
  if (value.length === 0 || value.length > 64) return undefined
  const bareHex = /^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)
  try {
    const color = new Color(bareHex ? `#${value}` : value)
    const hex = toHex(color)
    return color.alpha === 1 && /^#[0-9a-f]{6}$/.test(hex) ? hex : undefined
  } catch {
    return undefined
  }
}

export function toOklch(hex: string): Oklch {
  const [l, c, h] = new Color(hex).to("oklch").coords
  // Grays have no meaningful hue, only rounding noise. The faintest real tint
  // in 8-bit color, #fffffe, has a chroma of about 0.001.
  const achromatic = c < 0.0005 || Number.isNaN(h)
  return { l, c: achromatic ? 0 : c, h: achromatic ? 0 : h }
}

/** Hex for an OKLCH color, giving up chroma where sRGB can't reach it. */
export function fromOklch({ l, c, h }: Oklch): string {
  const lightness = Math.min(1, Math.max(0, l))
  const color = new Color("oklch", [lightness, Math.max(0, c), h]).to("srgb")
  return toHex(color.toGamut({ space: "srgb", method: "oklch.c" }))
}

/** WCAG 2 contrast ratio between two hex colors, from 1 to 21. */
export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((value) => {
    const v = value / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function channels(hex: string): number[] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
}

/** What a browser paints for `color` at this opacity over `background`. */
export function blend(color: string, background: string, alpha: number) {
  const under = channels(background)
  const mixed = channels(color).map((value, i) =>
    Math.round(value * alpha + under[i] * (1 - alpha))
  )
  return `#${mixed.map((v) => v.toString(16).padStart(2, "0")).join("")}`
}

/**
 * Moves a color's lightness as little as possible until it reaches `minimum`
 * contrast on every background. Hue is kept. Backgrounds should all be light
 * or all be dark; no text color suits a mix of both.
 */
export function ensureContrast(
  color: string,
  backgrounds: string[],
  minimum: number
): string {
  if (backgrounds.every((bg) => contrast(color, bg) >= minimum)) return color

  const brightest = Math.max(...backgrounds.map(luminance))
  const direction = brightest > 0.18 ? -1 : 1
  const start = toOklch(color)
  for (let step = 1; step <= 100; step++) {
    const l = start.l + (direction * step) / 100
    if (l <= 0 || l >= 1) break
    const candidate = fromOklch({ ...start, l })
    if (backgrounds.every((bg) => contrast(candidate, bg) >= minimum)) {
      return candidate
    }
  }
  return direction === -1 ? "#000000" : "#ffffff"
}
