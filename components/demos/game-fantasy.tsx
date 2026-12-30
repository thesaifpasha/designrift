"use client"

import { useEffect } from "react"

import { useGame } from "./game-engine"
import { Alchemy } from "./game-fantasy-alchemy"
import { Bag } from "./game-fantasy-bag"
import { KEYS } from "./game-fantasy-bar"
import { Bestiary } from "./game-fantasy-bestiary"
import { Boons } from "./game-fantasy-boons"
import { Hud } from "./game-fantasy-hud"
import { useGameFont } from "./game-fantasy-parts"
import { clock, fightAgain, game, press } from "./game-fantasy-play"
import { Talents } from "./game-fantasy-stars"
import { Talk } from "./game-fantasy-talk"
import { GameStage } from "./game-stage"
import { useReducedMotion } from "./use-reduced-motion"

const ALL_KEYS = { ...KEYS, " ": fightAgain }

/**
 * A star mage against the skeleton of a mammoth on a frozen pass. The fight goes
 * on by itself until somebody casts a spell.
 */
export function FantasyGame({ stage }: { stage: React.Ref<HTMLElement> }) {
  useGame(game)
  useGameFont()
  const reduced = useReducedMotion()
  useEffect(() => {
    clock.calm = reduced
  }, [reduced])
  return (
    <div className="h-full">
      <GameStage
        ref={stage}
        game={game}
        label="Isaura against Hollowtusk"
        keys={ALL_KEYS}
        onPointerDown={({ target }) => {
          // A click on the picture itself is a quick shot at him.
          if (!(target as Element).closest("button")) press("arrow")
        }}
        className="h-[calc(100%-4rem)] min-h-[26rem]"
      >
        <Hud />
      </GameStage>
      <div className="grid gap-3 p-3 @2xl:grid-cols-2 @5xl:grid-cols-3">
        <Bag />
        <Talents />
        <Alchemy />
        <Bestiary />
        <Boons />
        <Talk />
      </div>
    </div>
  )
}
