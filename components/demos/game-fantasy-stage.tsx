"use client"

import { useEffect } from "react"

import { useGame } from "./game-engine"
import { KEYS } from "./game-fantasy-bar"
import { Hud } from "./game-fantasy-hud"
import { useGameFont } from "./game-fantasy-parts"
import { clock, fightAgain, game, press } from "./game-fantasy-play"
import { GameStage } from "./game-stage"
import { useReducedMotion } from "./use-reduced-motion"

const ALL_KEYS = { ...KEYS, " ": fightAgain }

/** The pass with Hollowtusk and the HUD, without the rest of the interface. */
export function FantasyStage({
  ref,
  className,
}: {
  ref?: React.Ref<HTMLElement>
  className?: string
}) {
  useGame(game)
  useGameFont()
  const reduced = useReducedMotion()
  useEffect(() => {
    clock.calm = reduced
  }, [reduced])
  return (
    <GameStage
      ref={ref}
      game={game}
      label="Isaura against Hollowtusk"
      keys={ALL_KEYS}
      onPointerDown={({ target }) => {
        // A click on the picture itself is a quick shot at him.
        if (!(target as Element).closest("button")) press("arrow")
      }}
      className={className}
    >
      <Hud />
    </GameStage>
  )
}
