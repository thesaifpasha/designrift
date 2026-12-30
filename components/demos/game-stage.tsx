"use client"

import { FilmScreen } from "@/components/graphics/film/screen"
import { cn } from "@/lib/utils"

import type { Game } from "./game-engine"

/**
 * The scene of a game with its HUD on top. The view follows the pointer, and keys
 * count only while the game has the focus, so the editor keeps its own.
 */
export function GameStage<State, Kind extends string, Name extends string>({
  game,
  label,
  keys,
  ref,
  className,
  children,
  ...events
}: {
  game: Game<State, Kind, Name>
  label: string
  /** What a key does, by its name in small letters, such as "q" or "1". */
  keys: Record<string, () => void>
  className?: string
  ref?: React.Ref<HTMLElement>
  children: React.ReactNode
} & Pick<
  React.ComponentProps<"section">,
  "onPointerDown" | "onPointerMove" | "onPointerUp" | "onPointerLeave"
>) {
  return (
    <section
      ref={ref}
      tabIndex={0}
      aria-label={label}
      {...events}
      onPointerMove={(event) => {
        const { left, top, width, height } =
          event.currentTarget.getBoundingClientRect()
        game.look(
          ((event.clientX - left) / width) * 2 - 1,
          ((event.clientY - top) / height) * 2 - 1
        )
        events.onPointerMove?.(event)
      }}
      // A finger may be about to scroll, so it counts once it is lifted.
      onPointerDown={(event) => {
        if (event.pointerType !== "touch") events.onPointerDown?.(event)
      }}
      onPointerUp={(event) => {
        if (event.pointerType === "touch") events.onPointerDown?.(event)
        events.onPointerUp?.(event)
      }}
      onKeyDown={(event) => {
        if (event.ctrlKey || event.metaKey || event.altKey) return
        const press = keys[event.key.toLowerCase()]
        // A button that has the focus answers to space and enter by itself.
        const isButton = event.target !== event.currentTarget
        if (!press || (isButton && /^(?: |enter)$/i.test(event.key))) return
        event.preventDefault()
        if (!event.repeat) press()
      }}
      className={cn(
        "@container/stage relative isolate touch-pan-y overflow-hidden bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset",
        className
      )}
    >
      <FilmScreen
        projector={game.projector}
        className="absolute inset-0 -z-10 size-full"
      />
      {children}
    </section>
  )
}
