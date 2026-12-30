"use client"

import { cn } from "@/lib/utils"

import { Alchemy } from "./game-fantasy-alchemy"
import { Bag } from "./game-fantasy-bag"
import { Bestiary } from "./game-fantasy-bestiary"
import { Boons } from "./game-fantasy-boons"
import { GameButton, SKIN } from "./game-fantasy-parts"
import { FantasyStage } from "./game-fantasy-stage"
import { Talents } from "./game-fantasy-stars"
import { Talk } from "./game-fantasy-talk"
import { belowBar, GameMore, sceneHeight } from "./game-more"

const Main = (props: React.ComponentProps<"button">) => (
  <GameButton kind="forged" {...props} />
)

/**
 * A star mage against the skeleton of a mammoth on a frozen pass. The fight goes
 * on by itself until somebody casts a spell.
 */
export function FantasyGame({ stage }: { stage: React.Ref<HTMLElement> }) {
  return (
    <div>
      <FantasyStage ref={stage} className={sceneHeight} />
      <GameMore
        names={[
          "Satchel",
          "Talents",
          "Alchemy",
          "Bestiary",
          "Boons",
          "Dialogue",
        ]}
        Main={Main}
        Item={GameButton}
        className={cn(SKIN, "border-y border-(--metal)")}
      />
      <div
        className={cn(
          belowBar,
          "grid gap-3 p-3 @2xl:grid-cols-2 @5xl:grid-cols-3"
        )}
      >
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
