"use client"

import ground from "@/components/graphics/plates/zodiac-ground.avif"
import hair from "@/components/graphics/plates/zodiac-hair.avif"
import halo from "@/components/graphics/plates/zodiac-halo.avif"
import leaves from "@/components/graphics/plates/zodiac-leaves.avif"
import line from "@/components/graphics/plates/zodiac-line.avif"
import red from "@/components/graphics/plates/zodiac-red.avif"
import shade from "@/components/graphics/plates/zodiac-shade.avif"
import violet from "@/components/graphics/plates/zodiac-violet.avif"
import white from "@/components/graphics/plates/zodiac-white.avif"
import { cn } from "@/lib/utils"

import { LEVEL_XP } from "./game-fantasy-gear"
import { Bar, Caption, Halo, SKIN, Title } from "./game-fantasy-parts"
import { useWorld } from "./game-fantasy-play"
import { isOver } from "./game-fantasy-rules"
import { Mark } from "./game-fantasy-time"

/** The plates of Mucha's Zodiac from the bottom to the top, and their inks. */
const PLATES = [
  [shade, "bg-primary-5 dark:bg-primary-11"],
  [halo, "bg-chart-2 dark:bg-secondary"],
  [violet, "bg-chart-4 dark:bg-primary-3"],
  [leaves, "bg-primary-10 dark:bg-primary-7"],
  [ground, "bg-primary-11 dark:bg-primary-4"],
  [hair, "bg-primary"],
  [white, "bg-background dark:bg-foreground"],
  [red, "bg-highlight"],
  [line, "bg-primary-12 dark:bg-primary-1"],
] as const

/**
 * Isaura is the head of Alphonse Mucha's Zodiac from 1896. The masks are the
 * same as for the whole print, only enlarged until the face fills the medal.
 */
export function Portrait({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="Isaura"
      className={cn(SKIN, "relative block aspect-square", className)}
    >
      <span className="absolute inset-[11%] overflow-hidden rounded-full bg-primary-2 dark:bg-primary-12">
        {PLATES.map(([mask, ink]) => (
          <span
            key={mask.src}
            style={{
              maskImage: `url(${mask.src})`,
              maskSize: "230%",
              maskPosition: "52% 32%",
            }}
            className={cn(
              "absolute inset-0 [mask-mode:luminance] mask-no-repeat",
              ink
            )}
          />
        ))}
      </span>
      <Halo className="absolute inset-0" />
    </span>
  )
}

/** Her portrait, her level, and what lies on her for a while. */
export function HeroPlate({ className }: { className?: string }) {
  const { ward, glow, counted } = useWorld((world) => world.fight)
  const { name, level } = useWorld((world) => world.hero)
  return (
    <section
      aria-label={`${name}, star mage, level ${level}`}
      className={cn(SKIN, "flex flex-col items-start gap-1", className)}
    >
      <div className="flex items-center">
        <span className="relative z-10 size-16 shrink-0 @2xl/stage:size-20">
          <Portrait className="size-full rounded-full bg-card/90" />
          <span className="absolute right-0 bottom-0 grid size-6 place-items-center rounded-full border border-(--metal) bg-primary font-mono text-xs leading-none font-medium text-primary-foreground">
            {level}
          </span>
        </span>
        <div className="-ml-4 rounded-r-lg border border-l-0 border-(--metal) bg-card/90 py-1.5 pr-3 pl-6 text-card-foreground">
          <Title className="text-base @2xl/stage:text-lg">{name}</Title>
          <Caption className="mt-0.5 block">Star mage</Caption>
        </div>
      </div>
      <span className="flex flex-wrap gap-1 pl-2">
        {ward && !isOver(ward, counted) && (
          <Mark
            key={ward.from}
            span={ward}
            label={`Ward ${ward.left}`}
            className="bg-success/30"
          />
        )}
        {glow && !isOver(glow, counted) && (
          <Mark
            key={glow.from}
            span={glow}
            label="Starlit"
            className="bg-highlight/35"
          />
        )}
      </span>
    </section>
  )
}

/** How far it is to the next level. */
export function Experience({ className }: { className?: string }) {
  const { level, xp } = useWorld((world) => world.hero)
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Caption className="rounded-sm bg-card/90 px-1 py-0.5 text-card-foreground">
        Level {level}
      </Caption>
      <Bar
        value={xp}
        max={LEVEL_XP}
        tone="primary"
        label="Experience"
        className="h-1.5 flex-1"
      />
      <span className="rounded-sm bg-card/90 px-1 py-0.5 font-mono text-[0.625rem] leading-none text-card-foreground tabular-nums">
        {xp} / {LEVEL_XP}
      </span>
    </div>
  )
}
