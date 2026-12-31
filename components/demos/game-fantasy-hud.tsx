"use client"

import { statsOf } from "./game-fantasy-gear"
import { BossPlate, WindUp } from "./game-fantasy-boss"
import { Pilot, SpellBar } from "./game-fantasy-bar"
import { Floats } from "./game-fantasy-float"
import { Experience, HeroPlate } from "./game-fantasy-hero"
import { Quest, RoundMap } from "./game-fantasy-map"
import { Bar, SKIN } from "./game-fantasy-parts"
import { useWorld } from "./game-fantasy-play"
import { Moment } from "./game-fantasy-spoils"
import { Vessel } from "./game-fantasy-vessel"

/** Health or mana in its glass. A narrow stage has room for a bar only. */
function Pool({ of }: { of: "health" | "mana" }) {
  const value = useWorld((world) => Math.round(world.fight[of] / 5) * 5)
  const most = statsOf(useWorld((world) => world.hero))[of]
  const tone = of === "health" ? "destructive" : "info"
  const label = of === "health" ? "Health" : "Mana"
  return (
    <>
      <Vessel
        value={value}
        max={most}
        tone={tone}
        label={label}
        className="hidden w-24 @2xl/stage:flex"
      />
      <div className="flex min-w-0 flex-1 basis-2/5 items-center gap-1 @2xl/stage:hidden">
        <Bar
          value={value}
          max={most}
          tone={tone}
          label={label}
          className="flex-1"
        />
        <span className="rounded-sm bg-card/90 px-1 py-0.5 font-mono text-[0.625rem] leading-none text-card-foreground tabular-nums">
          {value}
        </span>
      </div>
    </>
  )
}

/**
 * Everything on top of the scene. It keeps to the edges: he is above, she is on
 * the left, the way is on the right, and what she can do lies below.
 */
export function Hud() {
  return (
    <div
      className={`${SKIN} absolute inset-x-0 top-[var(--hero-inset,0px)] bottom-[var(--hud-bottom,0px)] text-foreground`}
    >
      <Floats />
      <Moment />
      <BossPlate className="absolute top-2 left-1/2 w-[calc(100cqw-1rem)] -translate-x-1/2 @4xl/stage:top-3 @4xl/stage:w-[min(32rem,calc(100cqw-29rem))]" />
      <HeroPlate className="absolute top-[5.5rem] left-2 @4xl/stage:top-3 @4xl/stage:left-3" />
      <div className="absolute top-3 right-3 hidden w-44 flex-col items-end gap-2 @4xl/stage:flex">
        <RoundMap className="size-32" />
        <Quest className="w-full" />
      </div>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-1.5 px-2 pb-2 @2xl/stage:gap-2 @2xl/stage:pb-3">
        <Pilot />
        <WindUp className="w-[min(22rem,100%)]" />
        <div className="flex w-full flex-wrap items-end justify-center gap-x-3 gap-y-2 @2xl/stage:flex-nowrap @2xl/stage:gap-5">
          <Pool of="health" />
          <SpellBar className="order-last mb-3 shrink-0 @2xl/stage:order-none" />
          <Pool of="mana" />
        </div>
        <Experience className="w-[min(40rem,100%)]" />
      </div>
    </div>
  )
}
