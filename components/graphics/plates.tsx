import type { StaticImageData } from "next/image"

import { cn } from "@/lib/utils"

import earthCloud from "./plates/earthrise-cloud.avif"
import earthGround from "./plates/earthrise-ground.avif"
import earthLight from "./plates/earthrise-light.avif"
import earthOcean from "./plates/earthrise-ocean.avif"
import earthShadow from "./plates/earthrise-shadow.avif"
import rhinoBody from "./plates/rhinoceros-body.avif"
import rhinoInk from "./plates/rhinoceros-ink.avif"
import rockGround from "./plates/splitrock-ground.avif"
import rockLight from "./plates/splitrock-light.avif"
import zodiacGround from "./plates/zodiac-ground.avif"
import zodiacHair from "./plates/zodiac-hair.avif"
import zodiacHalo from "./plates/zodiac-halo.avif"
import zodiacLeaves from "./plates/zodiac-leaves.avif"
import zodiacLine from "./plates/zodiac-line.avif"
import zodiacRed from "./plates/zodiac-red.avif"
import zodiacShade from "./plates/zodiac-shade.avif"
import zodiacViolet from "./plates/zodiac-violet.avif"
import zodiacWhite from "./plates/zodiac-white.avif"

/** A mask and the color that goes through it, perhaps only where a second mask lets it. */
type Plate = [mask: StaticImageData, ink: string, within?: StaticImageData]

/**
 * A picture that was taken apart like in a print shop. Every color is a gray mask
 * over a plain background color, so it follows the theme with nothing but CSS.
 */
export function Print({
  paper,
  plates,
  credit,
  className = "mask-center",
}: {
  /** The color below all the others. */
  paper: string
  /** From the bottom to the top. */
  plates: Plate[]
  credit?: string
  className?: string
}) {
  return (
    <div className={cn("relative size-full overflow-hidden", paper)}>
      {plates.map(([mask, ink, within]) => (
        <div
          key={ink}
          aria-hidden
          style={{
            maskImage: [mask, within]
              .flatMap((file) => (file ? `url(${file.src})` : []))
              .join(),
          }}
          className={cn(
            "absolute inset-0 mask-intersect [mask-mode:luminance] mask-cover mask-no-repeat",
            className,
            ink
          )}
        />
      ))}
      {credit && (
        <p className="absolute bottom-2 left-2 rounded-md bg-popover px-2 py-1 text-xs font-medium text-popover-foreground">
          {credit}
        </p>
      )}
    </div>
  )
}

export function Zodiac() {
  return (
    <Print
      credit="Alphonse Mucha, 1896"
      paper="bg-primary-2 dark:bg-primary-12"
      plates={[
        [zodiacShade, "bg-primary-5 dark:bg-primary-11"],
        [zodiacHalo, "bg-chart-2 dark:bg-secondary"],
        [zodiacViolet, "bg-chart-4 dark:bg-primary-3"],
        [zodiacLeaves, "bg-primary-10 dark:bg-primary-7"],
        [zodiacGround, "bg-primary-11 dark:bg-primary-4"],
        [zodiacHair, "bg-primary"],
        [zodiacWhite, "bg-background dark:bg-foreground"],
        [zodiacRed, "bg-highlight"],
        [zodiacLine, "bg-primary-12 dark:bg-primary-1"],
      ]}
    />
  )
}

export function Rhinoceros({
  credit = "Albrecht Dürer, 1515",
}: {
  /** An empty one hides it. */
  credit?: string
}) {
  return (
    <Print
      credit={credit}
      paper="bg-primary-3"
      plates={[
        [rhinoInk, "bg-primary-12"],
        [rhinoBody, "bg-highlight dark:bg-primary"],
        // His lines stay visible on a black, white or yellow body, too.
        [
          rhinoInk,
          "bg-highlight-foreground dark:bg-primary-foreground",
          rhinoBody,
        ],
      ]}
    />
  )
}

const SPACE = "bg-primary-12 dark:bg-primary-1"

export function Earthrise({
  credit = "NASA, 1968",
  className = "mask-[center_70%]",
}: Partial<Pick<React.ComponentProps<typeof Print>, "credit" | "className">>) {
  return (
    <Print
      credit={credit}
      className={className}
      paper={SPACE}
      plates={[
        [earthGround, "bg-primary dark:bg-primary-7"],
        [earthShadow, "bg-primary-11 dark:bg-primary-3"],
        [earthLight, "bg-primary-5 dark:bg-primary-11"],
        [earthOcean, "bg-highlight"],
        [earthCloud, "bg-background dark:bg-foreground"],
      ]}
    />
  )
}

/** A boulder in the Taurus-Littrow valley, photographed by Eugene Cernan. */
export function SplitRock({ className }: { className?: string }) {
  return (
    <Print
      className={className}
      paper={SPACE}
      plates={[
        [rockGround, "bg-primary dark:bg-primary-7"],
        [rockLight, "bg-primary-4 dark:bg-primary-11"],
      ]}
    />
  )
}
