"use client"

import { CheckIcon } from "lucide-react"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { plural } from "./settings-data"

const DONE_FOR = 1800

/** Slides in once something changed, and says so when it is saved. */
export function SaveBar({
  total,
  problems,
  onSave,
  onDiscard,
  onShowProblem,
}: {
  total: number
  problems: number
  onSave: () => void
  onDiscard: () => void
  onShowProblem: () => void
}) {
  const [done, setDone] = useState<string | null>(null)
  /* Keeps its words while it slides away. */
  const [last, setLast] = useState(total)
  if (total > 0 && total !== last) setLast(total)
  if (total > 0 && done) setDone(null)

  useEffect(() => {
    if (!done) return
    const timer = setTimeout(() => setDone(null), DONE_FOR)
    return () => clearTimeout(timer)
  }, [done])

  const shown = total > 0 || done !== null
  return (
    <div
      inert={!shown}
      className={cn(
        "absolute inset-x-3 bottom-3 z-30 mx-auto flex max-w-2xl items-center gap-2 rounded-xl bg-invert p-2.5 pl-4 text-sm text-invert-foreground transition-[translate,opacity] duration-250 ease-out motion-reduce:transition-none",
        !shown && "translate-y-20 opacity-0"
      )}
    >
      <p role="status" className="mr-auto min-w-0 leading-tight font-medium">
        {done ? (
          <span className="flex items-center gap-2">
            <CheckIcon className="size-4" />
            {done}
          </span>
        ) : problems > 0 ? (
          `${plural(problems, "field")} can't be saved yet`
        ) : (
          `${plural(last, "unsaved change")}`
        )}
      </p>
      {total > 0 && (
        <>
          <Button
            variant="ghost"
            className="hover:bg-invert-foreground/15 hover:text-invert-foreground dark:hover:bg-invert-foreground/15"
            onClick={onDiscard}
          >
            Discard
          </Button>
          <Button
            className="bg-highlight px-4 text-highlight-foreground hover:bg-highlight-hover active:bg-highlight-active"
            onClick={() => {
              if (problems > 0) return onShowProblem()
              onSave()
              setDone(`${plural(total, "change")} saved`)
            }}
          >
            {problems > 0 ? "Show me" : "Save"}
          </Button>
        </>
      )}
    </div>
  )
}
