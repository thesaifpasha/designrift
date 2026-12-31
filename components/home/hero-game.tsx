"use client"

import { ArrowRightIcon } from "lucide-react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useState } from "react"
import { createPortal } from "react-dom"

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
export default function HeroGame({
  sides,
  controls,
}: {
  sides: Side[]
  controls: HTMLDivElement
}) {
  const [chosen, setChosen] = useState(WORLDS[0].value)
  const { how, Stage } = WORLDS.find(({ value }) => value === chosen)!

  return (
    <>
      {sides.map((side) => (
        <CutSide key={side.id} side={side} isAlive>
          <Stage className="h-full [--hud-bottom:calc(var(--dock)+2.75rem)]" />
        </CutSide>
      ))}
      {createPortal(
        <div className="mb-1 flex items-center justify-between gap-1 sm:px-2">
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
            <span className="sm:hidden">Full game</span>
            <span className="max-sm:hidden">See the whole game</span>
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </div>,
        controls
      )}
    </>
  )
}
