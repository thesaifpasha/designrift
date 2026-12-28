"use client"

import { Redo2Icon, ShuffleIcon, Undo2Icon } from "lucide-react"

import { Hint } from "@/components/hint"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { leaning } from "@/lib/feel"
import { originOf } from "@/lib/theme-store"

import { useEditor } from "./editor-provider"

export function HistoryButtons() {
  const { undo, redo } = useEditor()
  return (
    <>
      <Hint label="Undo" shortcut="mod+z">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Undo"
          disabled={!undo}
          focusableWhenDisabled
          className={resting}
          onClick={undo}
        >
          <Undo2Icon
            className={cn(
              leaning,
              "group-active/button:not-group-aria-disabled/button:-rotate-20"
            )}
          />
        </Button>
      </Hint>
      <Hint label="Redo" shortcut="mod+shift+z">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Redo"
          disabled={!redo}
          focusableWhenDisabled
          className={resting}
          onClick={redo}
        >
          <Redo2Icon
            className={cn(
              leaning,
              "group-active/button:not-group-aria-disabled/button:rotate-20"
            )}
          />
        </Button>
      </Hint>
    </>
  )
}

export function ShuffleButton({
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { shuffle } = useEditor()
  return (
    <Hint label="Shuffle" shortcut="space">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Shuffle"
        onClick={({ currentTarget }) => shuffle(originOf(currentTarget))}
        className={className}
        {...props}
      >
        <ShuffleIcon className={cn(leaning, "group-active/button:rotate-20")} />
      </Button>
    </Hint>
  )
}

/** Nothing to undo or redo: faded, and it no longer answers the pointer. */
const resting =
  "aria-disabled:cursor-default aria-disabled:opacity-40 aria-disabled:[--press:1] aria-disabled:hover:bg-transparent"
