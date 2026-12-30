import type { StaticImageData } from "next/image"

import { cn } from "@/lib/utils"

import earthCloud from "./plates/earthrise-cloud.avif"
import earthGround from "./plates/earthrise-ground.avif"
import earthLight from "./plates/earthrise-light.avif"
import earthOcean from "./plates/earthrise-ocean.avif"
import earthShadow from "./plates/earthrise-shadow.avif"
import rhinoBody from "./plates/rhinoceros-body.avif"
import rhinoInk from "./plates/rhinoceros-ink.avif"
import zodiacGround from "./plates/zodiac-ground.avif"
import zodiacHair from "./plates/zodiac-hair.avif"
import zodiacHalo from "./plates/zodiac-halo.avif"
import zodiacLeaves from "./plates/zodiac-leaves.avif"
import zodiacLine from "./plates/zodiac-line.avif"
import zodiacRed from "./plates/zodiac-red.avif"
import zodiacShade from "./plates/zodiac-shade.avif"
import zodiacViolet from "./plates/zodiac-violet.avif"
import zodiacWhite from "./plates/zodiac-white.avif"

/** A mask, and the color that goes through it. */
type Plate = [mask: StaticImageData, ink: string]

/**
 * A picture that was taken apart like in a print shop. Every color is a gray mask
 * over a plain background color, so it follows the theme with nothing but CSS.
 */
function Print({
  paper,
  plates,
  credit,
  className = "mask-center",
}: {
  /** The color below all the others. */
  paper: string
  /** From the bottom to the top. */
  plates: Plate[]
  credit: string
  className?: string
}) {
  return (
    <div className={cn("relative size-full overflow-hidden", paper)}>
      {plates.map(([mask, ink]) => (
        <div
          key={mask.src}
          aria-hidden
          style={{ maskImage: `url(${mask.src})` }}
          className={cn(
            "absolute inset-0 [mask-mode:luminance] mask-cover mask-no-repeat",
            className,
            ink
          )}
        />
      ))}
      <p className="absolute bottom-2 left-2 rounded-md bg-popover px-2 py-1 text-xs font-medium text-popover-foreground">
        {credit}
      </p>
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

export function Rhinoceros() {
  return (
    <Print
      credit="Albrecht Dürer, 1515"
      paper="bg-primary-3"
      plates={[
        [rhinoBody, "bg-highlight dark:bg-primary"],
        [rhinoInk, "bg-primary-12"],
      ]}
    />
  )
}

export function Earthrise() {
  return (
    <Print
      credit="NASA, 1968"
      className="mask-[center_70%]"
      paper="bg-primary-12 dark:bg-primary-1"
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
