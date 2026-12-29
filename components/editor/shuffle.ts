import { formatColor, parseColor } from "@/components/reui/color-picker"
import type { ThemeSpec } from "@/lib/engine/spec"
import { TINTS } from "@/lib/engine/tints"
import { isGray } from "@/lib/is-gray"

import type { Lockable, PresetCard } from "./types"

const RADII = [0, 0.25, 0.5, 0.625, 0.75, 1, 1.25, 1.5]

/**
 * A new look: half the time from the library, otherwise made up on the spot.
 * Until the library has loaded, all of them are made up.
 */
export function shuffle(
  spec: ThemeSpec,
  presets: PresetCard[],
  locks: Record<Lockable, boolean>
): ThemeSpec {
  const others = presets.filter(
    (preset) =>
      preset.spec.color !== spec.color &&
      (preset.spec.secondary || !isGray(preset.spec.color))
  )
  const next: ThemeSpec =
    others.length > 0 && Math.random() < 0.5
      ? pick(others).spec
      : { color: pleasantColor(), tint: pick(TINTS), radius: pick(RADII) }

  // Canvas and second color belong to the color they were chosen with.
  const { color, canvas, secondary } = locks.color ? spec : next
  const { destructive, success, warning, info, exact } = spec
  return {
    color,
    canvas,
    secondary,
    tint: locks.tint ? spec.tint : next.tint,
    radius: locks.radius ? spec.radius : next.radius,
    destructive,
    success,
    warning,
    info,
    exact,
  }
}

/** A partner for a color elsewhere on the wheel, never too dark or gray to notice. */
export function turnHue(color: string, degrees: number): string {
  const parsed = parseColor(color)
  const inOklch = parsed && parseColor(formatColor(parsed, "oklch"))
  const [lightness, chroma, hue] = inOklch?.channels ?? [60, 0, 0]
  return formatColor(
    {
      space: "oklch",
      channels: [
        Math.min(75, Math.max(55, lightness)),
        Math.max(0.1, chroma),
        (hue + degrees) % 360,
      ],
      alpha: 1,
    },
    "hex"
  )
}

function pleasantColor(): string {
  const hue = Math.random() * 360
  // Yellows only look like yellow when they are light.
  const sunny = hue > 65 && hue < 125
  const lightness = sunny ? between(74, 84) : between(48, 68)
  return formatColor(
    {
      space: "oklch",
      channels: [lightness, between(0.11, 0.21), hue],
      alpha: 1,
    },
    "hex"
  )
}

function between(min: number, max: number): number {
  return min + Math.random() * (max - min)
}

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}
