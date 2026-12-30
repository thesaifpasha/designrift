"use client"

import { cn } from "@/lib/utils"
import { createSharedState } from "@/lib/shared-state"

import { BAG_SIZE, shed, wear } from "./game-fantasy-gear"
import { Portrait } from "./game-fantasy-hero"
import { Icon } from "./game-fantasy-icons"
import { ItemGifts, ItemMedal, ItemName } from "./game-fantasy-item"
import { SLOTS, itemOf, type Slot } from "./game-fantasy-items"
import {
  Caption,
  Divider,
  Frame,
  GameButton,
  Medallion,
} from "./game-fantasy-parts"
import { equip, useWorld } from "./game-fantasy-play"

/** The thing both halves of a comparison look at. */
const useChosen = createSharedState<string | undefined>(undefined)

const CELL =
  "group relative grid press aspect-square place-items-center rounded-md border bg-secondary/60 outline-none hover:border-(--metal) focus-visible:ring-3 focus-visible:ring-ring/60"

/** Where each slot sits around her portrait, in a grid of three by three. */
const PLACES: Record<Slot, string> = {
  crown: "col-start-2 row-start-1",
  staff: "col-start-1 row-start-2",
  ring: "col-start-3 row-start-2",
  robe: "col-start-1 row-start-3",
  charm: "col-start-3 row-start-3",
}

/** One place for a thing, worn or carried. Pointing at it shows what it is. */
function Cell({
  id,
  empty,
  isChosen,
  className,
  onChoose,
  onUse,
}: {
  id?: string
  /** What an empty place shows. */
  empty?: React.ReactNode
  isChosen: boolean
  className?: string
  onChoose: (id: string) => void
  onUse: () => void
}) {
  const item = id ? itemOf(id) : undefined
  if (!item) {
    return (
      <span
        className={cn(CELL, "border-dashed border-(--metal)/40", className)}
      >
        {empty}
      </span>
    )
  }
  return (
    <button
      type="button"
      aria-label={item.name}
      aria-pressed={isChosen}
      onPointerEnter={() => onChoose(item.id)}
      onFocus={() => onChoose(item.id)}
      onClick={onUse}
      className={cn(
        CELL,
        "border-(--metal)/50 aria-pressed:border-(--metal) aria-pressed:bg-secondary",
        className
      )}
    >
      <ItemMedal item={item} className="size-[82%]" />
    </button>
  )
}

/** What she wears and what she carries. A click swaps the two. */
export function Bag({ className }: { className?: string }) {
  const hero = useWorld((world) => world.hero)
  const [chosen, setChosen] = useChosen()
  const held = [...hero.bag, ...Object.values(hero.worn)]
  const item = itemOf(
    chosen && held.includes(chosen) ? chosen : (hero.bag[0] ?? hero.worn.staff!)
  )
  const isWorn = hero.worn[item.slot] === item.id
  const worn = hero.worn[item.slot]
  return (
    <Frame
      title="Satchel"
      caption="What she wears and carries"
      aside={
        <Caption className="pb-1 font-mono tabular-nums">
          {hero.bag.length} / {BAG_SIZE}
        </Caption>
      }
      className={className}
    >
      <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,6fr)] gap-3">
        <div className="grid grid-cols-3 grid-rows-3 gap-1.5">
          <Portrait className="col-start-2 row-span-2 row-start-2 self-center" />
          {(Object.keys(SLOTS) as Slot[]).map((slot) => (
            <Cell
              key={slot}
              id={hero.worn[slot]}
              isChosen={hero.worn[slot] === item.id}
              className={PLACES[slot]}
              onChoose={setChosen}
              onUse={() => equip((hero) => shed(hero, slot))}
              empty={
                <Medallion tone="metal" dim className="size-[82%]">
                  <Icon name={slot} />
                </Medallion>
              }
            />
          ))}
        </div>
        <div className="grid grid-cols-4 content-start gap-1.5">
          {Array.from({ length: BAG_SIZE }, (_, index) => (
            <Cell
              key={hero.bag[index] ?? index}
              id={hero.bag[index]}
              isChosen={hero.bag[index] === item.id}
              onChoose={setChosen}
              onUse={() => equip((hero) => wear(hero, hero.bag[index]))}
            />
          ))}
        </div>
      </div>
      <Divider className="my-3" tone="primary" />
      <div className="flex flex-1 flex-col gap-2">
        <div className="flex items-start gap-3">
          <ItemName item={item} className="flex-1" />
          <GameButton
            kind={isWorn ? "quiet" : "forged"}
            onClick={() =>
              equip((hero) =>
                isWorn ? shed(hero, item.slot) : wear(hero, item.id)
              )
            }
          >
            {isWorn ? "Take off" : "Wear"}
          </GameButton>
        </div>
        <ItemGifts item={item} worn={worn ? itemOf(worn) : undefined} />
        <p className="mt-auto pr-14 text-xs text-muted-foreground italic">
          {item.text}
          {!isWorn && worn && ` Compared with ${itemOf(worn).name}.`}
        </p>
      </div>
    </Frame>
  )
}
