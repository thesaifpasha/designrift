import type { Mode } from "@/lib/mode"
import { cn } from "@/lib/utils"

/** One side of the cut across the board of the hero. */
export interface Side {
  id: "chosen" | "other"
  /** Nothing means the mode of the page. */
  mode?: Mode
  /** Light lies left of the cut, dark right. Nothing means it isn't cut at all. */
  place?: Mode
  cut?: string
}

export function CutSide({
  side: { id, mode, place, cut },
  isAlive = false,
  hidden,
  ref,
  children,
}: {
  side: Side
  /** Both sides answer to the visitor, as they share everything they do. */
  isAlive?: boolean
  hidden?: boolean
  ref?: React.Ref<HTMLDivElement>
  children?: React.ReactNode
}) {
  return (
    <div
      ref={ref}
      hidden={hidden}
      inert={id === "other" && !isAlive}
      data-mode={mode}
      style={{ "--cut": cut } as React.CSSProperties}
      className={cn(
        "cut-side",
        place && (place === "light" ? "cut-left" : "cut-right"),
        // Not display: none, which would make it skip its first sweep.
        id === "other" && !place && "invisible"
      )}
    >
      {children}
    </div>
  )
}
