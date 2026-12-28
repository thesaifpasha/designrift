"use client"

import { LockIcon, LockOpenIcon } from "lucide-react"
import { useId } from "react"

import { Hint } from "@/components/hint"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

import { useEditor } from "./editor-provider"
import { SwapIcon } from "./swap-icon"
import type { Lockable } from "./types"

/** One group in the control panel. */
export function Section({
  title,
  action,
  children,
}: {
  title: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  const id = useId()
  return (
    <section
      aria-labelledby={id}
      className="border-t px-5 pt-3 pb-5 first:border-t-0"
    >
      <div className="mb-2 flex h-8 items-center justify-between gap-2">
        <h2 id={id} className="text-sm font-medium">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}

/** Keeps one choice as it is when shuffling. */
export function LockButton({ name, label }: { name: Lockable; label: string }) {
  const { locks, toggleLock } = useEditor()
  const locked = locks[name]
  return (
    <Hint label={`Keep ${label} when shuffling`}>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-pressed={locked}
        aria-label={`Keep ${label} when shuffling`}
        onClick={() => toggleLock(name)}
        className={cn("-mr-2", !locked && "text-muted-foreground")}
      >
        <SwapIcon swapped={locked} from={<LockOpenIcon />} to={<LockIcon />} />
      </Button>
    </Hint>
  )
}

/** A full-width row that opens what is below it. */
export const disclosure =
  "group flex min-h-13 w-full items-center gap-2 px-5 py-3 text-left text-sm transition-colors duration-150 outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset active:bg-accent-active active:transition-none"
export const disclosureIcon =
  "size-4 shrink-0 text-muted-foreground transition-[rotate] duration-200 ease-out group-data-open:rotate-180 motion-reduce:transition-none"
