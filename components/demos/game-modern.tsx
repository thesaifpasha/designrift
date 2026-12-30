"use client"

import { useEffect } from "react"

import { cn } from "@/lib/utils"

import { useGame } from "./game-engine"
import { Aim } from "./game-modern-aim"
import { Board } from "./game-modern-board"
import { Hud } from "./game-modern-hud"
import { Loadout } from "./game-modern-loadout"
import { Maps } from "./game-modern-maps"
import { Operator } from "./game-modern-operator"
import { loadDigits } from "./game-modern-parts"
import { game, keys, pointer } from "./game-modern-play"
import { Season } from "./game-modern-season"
import { GameStage } from "./game-stage"

/** A shooter in the hangar of a moon base, and six pieces of its interface below. */
export function ModernGame({ stage }: { stage: React.Ref<HTMLElement> }) {
  const state = useGame(game)
  useEffect(loadDigits, [])
  return (
    <div className="h-full">
      <GameStage
        ref={stage}
        game={game}
        label="Hangar. Aim with the pointer, click to fire, Q, E, F and X for abilities, R to reload."
        keys={keys}
        className={cn(
          "h-[calc(100%-4rem)] min-h-104 touch-none [&_button]:cursor-pointer",
          state.isAuto ? "cursor-pointer" : "cursor-none"
        )}
        {...pointer}
      >
        <Hud state={state} />
      </GameStage>
      <div className="grid gap-3 p-3 @3xl:grid-cols-2 @6xl:grid-cols-3 @3xl:[&>*]:min-h-72">
        <div className="@container @3xl:col-span-2">
          <Loadout />
        </div>
        <Operator />
        <div className="@container">
          <Aim />
        </div>
        <div className="@container @3xl:col-span-2">
          <Board />
        </div>
        <div className="@6xl:col-span-2">
          <Season />
        </div>
        <Maps />
      </div>
    </div>
  )
}
