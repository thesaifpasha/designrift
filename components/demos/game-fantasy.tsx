"use client"

import { Alchemy } from "./game-fantasy-alchemy"
import { Bag } from "./game-fantasy-bag"
import { Bestiary } from "./game-fantasy-bestiary"
import { Boons } from "./game-fantasy-boons"
import { FantasyStage } from "./game-fantasy-stage"
import { Talents } from "./game-fantasy-stars"
import { Talk } from "./game-fantasy-talk"

/**
 * A star mage against the skeleton of a mammoth on a frozen pass. The fight goes
 * on by itself until somebody casts a spell.
 */
export function FantasyGame({ stage }: { stage: React.Ref<HTMLElement> }) {
  return (
    <div className="h-full">
      <FantasyStage ref={stage} className="h-[calc(100%-4rem)] min-h-104" />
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
