"use client"

import { ArrowRightIcon } from "lucide-react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

import { CutSide, type Side } from "./cut-side"

const WORLDS = [
  {
    value: "modern",
    label: "Modern",
    how: "Aim and click to fire. Q, E, F and X are your abilities.",
    Stage: dynamic(() =>
      import("@/components/demos/game-modern-stage").then((m) => m.ModernStage)
    ),
  },
  {
    value: "fantasy",
    label: "Fantasy",
    how: "Click for a quick shot. Keys 1 to 5 cast your spells.",
    Stage: dynamic(() =>
      import("@/components/demos/game-fantasy-stage").then(
        (m) => m.FantasyStage
      )
    ),
  },
]

/** A game on both sides of the cut, the same one at the same moment. */
export default function HeroGame({ sides }: { sides: Side[] }) {
  const [chosen, setChosen] = useState(WORLDS[0].value)
  const { how, Stage } = WORLDS.find(({ value }) => value === chosen)!

  return (
    <>
      {sides.map((side) => (
        <CutSide key={side.id} side={side} isAlive>
          <Stage className="h-[calc(100%-3.25rem)]" />
        </CutSide>
      ))}
      <div className="absolute inset-x-0 bottom-0 z-20 flex h-13 items-center justify-between gap-3 border-t bg-card px-2 text-card-foreground sm:px-3">
        <ToggleGroup
          aria-label="World"
          deselectable={false}
          value={[chosen]}
          onValueChange={([value]) => setChosen(String(value))}
          className="gap-0.5"
        >
          {WORLDS.map(({ value, label }) => (
            <ToggleGroupItem key={value} value={value}>
              {label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <p className="truncate text-sm text-muted-foreground max-lg:hidden pointer-coarse:hidden">
          {how}
        </p>
        <Button variant="ghost" render={<Link href="/editor#game" />}>
          See the whole game
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </div>
    </>
  )
}
