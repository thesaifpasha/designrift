"use client"

import { MaximizeIcon } from "lucide-react"
import dynamic from "next/dynamic"
import { useRef } from "react"

import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { createSharedState } from "@/lib/shared-state"

const WORLDS = [
  {
    value: "modern",
    label: "Modern",
    World: dynamic(() => import("./game-modern").then((m) => m.ModernGame)),
  },
  {
    value: "fantasy",
    label: "Fantasy",
    World: dynamic(() => import("./game-fantasy").then((m) => m.FantasyGame)),
  },
]

/** Both halves of a comparison show the same game. */
const useWorld = createSharedState(WORLDS[0].value)

/** Two games to play, each with a whole HUD and more of its interface below. */
export function GameDemo() {
  const [chosen, setChosen] = useWorld()
  const stage = useRef<HTMLElement>(null)
  const { World } = WORLDS.find(({ value }) => value === chosen)!

  return (
    <div className="@container flex h-full w-full flex-col overflow-hidden bg-background text-foreground">
      <h2 className="sr-only">Games in the colors of the theme</h2>
      <div className="flex shrink-0 items-center justify-between gap-3 border-b px-3 py-2">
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
        <Button
          variant="ghost"
          onClick={() => void stage.current?.requestFullscreen()}
        >
          <MaximizeIcon data-icon="inline-start" />
          Full screen
        </Button>
      </div>
      <div className="[container-type:size] min-h-0 flex-1 overflow-y-auto">
        <World stage={stage} />
      </div>
    </div>
  )
}
