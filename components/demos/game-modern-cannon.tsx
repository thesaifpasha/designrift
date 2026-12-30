import barrels from "@/components/graphics/scenes/hangar/loadout-barrel.avif"
import cells from "@/components/graphics/scenes/hangar/loadout-cell.avif"
import optics from "@/components/graphics/scenes/hangar/loadout-optic.avif"
import plates from "@/components/graphics/scenes/hangar/loadout.avif"
import { cn } from "@/lib/utils"

import { SLOTS, SLOT_NAMES, type Loadout, type Slot } from "./game-modern-data"

/** The plates of the cannon lie below each other in one file. From the bottom to the top. */
const INKS = [
  "bg-primary-12 dark:bg-primary-2",
  "bg-primary-5 dark:bg-primary-11",
  "bg-primary",
  "bg-highlight",
  "bg-primary",
]
/** In the file the paint comes last, but the glow has to lie on top of it. */
const ORDER = [0, 1, 2, 4, 3]

/**
 * What can be swapped is cut out of the cannon and comes from a file of its own:
 * one column for each part of the slot, one row for each plate. `box` is where
 * the cut lies in the picture, in percent: left, top, width, height.
 */
const CUTS: Record<Slot, { src: string; box: number[] }> = {
  barrel: { src: barrels.src, box: [56.25, 32.432, 41.25, 47.568] },
  cell: { src: cells.src, box: [30, 64.865, 23.125, 35.135] },
  optic: { src: optics.src, box: [35.625, 6.486, 13.75, 23.784] },
}

/** Where each part sits on the picture, in percent, and on which side its label hangs. */
const SPOTS: Record<
  Slot,
  { x: number; y: number; isBelow?: boolean; isFlipped?: boolean }
> = {
  barrel: { x: 78, y: 42, isFlipped: true },
  cell: { x: 40, y: 76, isBelow: true },
  optic: { x: 41.5, y: 13 },
}

/**
 * The cannon as it was rendered, printed like a poster: its shape, the light on
 * it, the light from behind, its paint and its glow, each in a color of the theme.
 * The barrel, the cell and the optic that are mounted are laid into it, and a
 * hairline leads from each of them to its name.
 */
export function CannonPrint({ parts }: { parts: Loadout }) {
  return (
    <div className="relative py-7">
      <div className="relative aspect-[1280/370]">
        {ORDER.map((plate) => (
          <div key={plate} aria-hidden className="absolute inset-0">
            <div
              style={{
                maskImage: `url(${plates.src})`,
                maskSize: "100% 500%",
                maskPosition: `0 ${plate * 25}%`,
              }}
              className={cn(
                "absolute inset-0 [mask-mode:luminance] mask-no-repeat",
                INKS[plate]
              )}
            />
            {SLOT_NAMES.map((slot) => {
              const { src, box } = CUTS[slot]
              const column = SLOTS[slot].parts.findIndex(
                ({ id }) => id === parts[slot]
              )
              return (
                <div
                  key={slot}
                  style={{
                    left: `${box[0]}%`,
                    top: `${box[1]}%`,
                    width: `${box[2]}%`,
                    height: `${box[3]}%`,
                    maskImage: `url(${src})`,
                    maskSize: "300% 500%",
                    maskPosition: `${column * 50}% ${plate * 25}%`,
                  }}
                  className={cn(
                    "absolute [mask-mode:luminance] mask-no-repeat",
                    INKS[plate]
                  )}
                />
              )
            })}
          </div>
        ))}
        {SLOT_NAMES.map((slot) => {
          const { x, y, isBelow } = SPOTS[slot]
          const reach = isBelow
            ? { top: `${y}%`, bottom: "-0.5rem" }
            : { top: "-0.5rem", height: `calc(${y}% + 0.5rem)` }
          return (
            <span
              key={slot}
              aria-hidden
              style={{ left: `${x}%`, ...reach }}
              className="absolute w-px bg-foreground"
            />
          )
        })}
      </div>
      {SLOT_NAMES.map((slot) => {
        const { x, isBelow, isFlipped } = SPOTS[slot]
        const part = SLOTS[slot].parts.find(({ id }) => id === parts[slot])!
        return (
          <p
            key={slot}
            style={isFlipped ? { right: `${100 - x}%` } : { left: `${x}%` }}
            className={cn(
              "absolute flex h-5 items-center gap-2 border-foreground whitespace-nowrap",
              isBelow ? "bottom-0" : "top-0",
              isFlipped
                ? "-mr-px flex-row-reverse border-r pr-2"
                : "border-l pl-2"
            )}
          >
            <span className="text-[0.625rem] font-medium tracking-[0.14em] text-muted-foreground uppercase">
              {SLOTS[slot].label}
            </span>
            <span className="text-xs font-semibold">{part.name}</span>
          </p>
        )
      })}
    </div>
  )
}
