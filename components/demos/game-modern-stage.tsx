"use client"

import { useEffect } from "react"

import { cn } from "@/lib/utils"

import { useGame } from "./game-engine"
import { Hud } from "./game-modern-hud"
import { loadDigits } from "./game-modern-parts"
import { game, keys, pointer } from "./game-modern-play"
import { GameStage } from "./game-stage"

/** The hangar with its HUD, without the rest of the interface. */
export function ModernStage({
  ref,
  className,
}: {
  ref?: React.Ref<HTMLElement>
  className?: string
}) {
  const state = useGame(game)
  useEffect(loadDigits, [])
  return (
    <GameStage
      ref={ref}
      game={game}
      label="Hangar. Aim with the pointer, click to fire, Q, E, F and X for abilities, R to reload."
      keys={keys}
      className={cn(
        "[&_button]:cursor-pointer",
        state.isAuto ? "cursor-pointer" : "cursor-none",
        className
      )}
      {...pointer}
    >
      <Hud state={state} />
    </GameStage>
  )
}
