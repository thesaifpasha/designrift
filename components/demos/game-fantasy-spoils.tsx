"use client"

import { useEffect, useRef } from "react"

import { REST } from "./game-fantasy-fight"
import { itemOf } from "./game-fantasy-items"
import { ItemMedal, ItemName } from "./game-fantasy-item"
import {
  Caption,
  Frame,
  GameButton,
  Key,
  Star,
  Title,
} from "./game-fantasy-parts"
import { clock, fightAgain, useWorld } from "./game-fantasy-play"
import { BOSS } from "./game-fantasy-rules"
import { useSpan } from "./game-fantasy-time"

const DRAIN = [{ scale: "1 1" }, { scale: "0 1" }]

/** What he dropped, one after the other. */
function Loot({ items }: { items: string[] }) {
  const list = useRef<HTMLUListElement>(null)
  useEffect(() => {
    if (clock.calm) return
    const motions = [...list.current!.children].map((child, index) =>
      child.animate(
        [
          { opacity: 0, translate: "0 -18px" },
          { opacity: 1, translate: "0 0" },
        ],
        {
          duration: 260,
          delay: 500 + index * 160,
          easing: "cubic-bezier(0.23, 1, 0.32, 1)",
          fill: "backwards",
        }
      )
    )
    return () => motions.forEach((motion) => motion.cancel())
  }, [items])
  if (items.length === 0) {
    return (
      <p className="text-muted-foreground">
        Nothing new tonight. The satchel is full, or she owns it all.
      </p>
    )
  }
  return (
    <ul ref={list} className="flex flex-col gap-2">
      {items.map(itemOf).map((item) => (
        <li key={item.id} className="flex items-center gap-2.5">
          <ItemMedal item={item} className="size-10" />
          <ItemName item={item} />
        </li>
      ))}
    </ul>
  )
}

/** The moment after a fight: what it brought, and the way into the next one. */
function Won() {
  const { since, round, falls } = useWorld((world) => world.fight)
  const spoils = useWorld((world) => world.spoils)
  const wait = useSpan<HTMLSpanElement>(
    { from: since, until: since + REST },
    DRAIN
  )
  if (!spoils) return null
  return (
    <Frame
      title={`${BOSS.name} falls`}
      caption={`Round ${round}, ${falls === 0 ? "never down" : falls === 1 ? "down once" : `down ${falls} times`}`}
      tone="highlight"
      className="w-80 max-w-[calc(100cqw-1.5rem)]"
    >
      <Loot items={spoils.items} />
      <p className="mt-3 flex items-center gap-1.5 text-xs">
        <Star className="text-highlight" />
        <span className="font-mono tabular-nums">+{spoils.xp}</span> experience
        {spoils.level && (
          <span className="ml-auto font-medium">
            Level {spoils.level}. A star to light.
          </span>
        )}
      </p>
      <GameButton
        kind="forged"
        onClick={fightAgain}
        className="mt-3 w-full overflow-hidden"
      >
        <span
          ref={wait}
          className="absolute inset-0 origin-left bg-primary-foreground/15"
        />
        <span className="relative">He rises again</span>
        <Key className="relative">Space</Key>
      </GameButton>
    </Frame>
  )
}

const LINES = {
  rise: ["He rises again", "The ice gives him back."],
  down: ["The stars catch you", "Not tonight. Breathe, and stand."],
}

/** What stands in the middle of the picture between two fights, or after a fall. */
export function Moment() {
  const stage = useWorld((world) => world.fight.stage)
  if (stage === "fight") return null
  return (
    <div className="absolute inset-0 grid place-items-center p-3">
      {stage === "won" ? (
        <Won />
      ) : (
        <div className="rounded-lg border border-(--metal) bg-card/90 px-6 py-3 text-center text-card-foreground">
          <Title as="p" className="text-2xl">
            {LINES[stage][0]}
          </Title>
          <Caption className="mt-1.5 block">{LINES[stage][1]}</Caption>
        </div>
      )}
    </div>
  )
}
