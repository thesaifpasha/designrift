"use client"

import { Marquee } from "@/components/marquee"
import { ThemeMark } from "@/components/theme-mark"
import type { Swatch } from "@/lib/swatch"
import { applyTheme, originOf } from "@/lib/theme-store"
import { cn } from "@/lib/utils"

/** Presets moving past. Press one and the whole site wears it. */
export function PresetRows({ rows }: { rows: Swatch[][] }) {
  return (
    <div className="grid gap-1.5">
      {rows.map((swatches, row) => (
        <Marquee
          key={row}
          items={swatches}
          seconds={swatches.length * 7}
          reverse={row % 2 === 1}
          // Room for the focus ring and the lift on hover.
          className="py-1"
          render={(swatch, copy) => (
            <PresetChip
              swatch={swatch}
              tabIndex={copy ? -1 : undefined}
              className="motion-safe:hover:-translate-y-0.5 motion-safe:active:translate-y-0"
            />
          )}
        />
      ))}
    </div>
  )
}

/** The colors of a swatch, for ThemeMark. */
export const SWATCH_COLORS: [string, string, string] = [
  "var(--swatch-1)",
  "var(--swatch-2)",
  "var(--swatch-3)",
]

/** A theme by name, in its own colors and corners, with the logo as its swatch. */
export function PresetChip({
  swatch,
  className,
  ...props
}: { swatch: Swatch } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      onClick={({ currentTarget }) =>
        applyTheme(swatch.spec, originOf(currentTarget))
      }
      style={swatch.style}
      className={cn(
        "group/chip flex h-12 shrink-0 items-center gap-3.5 rounded-(--radius) border border-(--swatch-line) bg-(--swatch) pr-3 pl-4 text-sm font-medium text-(--swatch-text) transition-[translate,scale] duration-200 ease-out outline-none focus-visible:ring-3 focus-visible:ring-ring active:scale-[0.97] active:duration-100",
        className
      )}
      {...props}
    >
      {swatch.name}
      <ThemeMark
        colors={SWATCH_COLORS}
        className="size-6 transition-[scale] duration-200 ease-out motion-safe:group-hover/chip:scale-115"
      />
    </button>
  )
}
