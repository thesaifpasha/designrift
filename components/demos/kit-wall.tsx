"use client"

import { createContext, useContext, useEffect, useMemo, useState } from "react"

import { ProductArt } from "@/components/graphics/products"
import { cn } from "@/lib/utils"

import { GROUNDS, type Ground, PRINT } from "./kit-parts"

export type WallActions = {
  /** Scrolls to a tile and puts the focus into it. */
  jump: (id: string) => void
  top: () => void
  bottom: () => void
}

const WallContext = createContext<WallActions | null>(null)
export const WallProvider = WallContext.Provider

export function useWall() {
  const wall = useContext(WallContext)
  if (!wall) throw new Error("useWall belongs inside the wall.")
  return wall
}

/** Scrolls only the wall itself, never the page around it. */
export function useWallActions(
  scroller: React.RefObject<HTMLElement | null>
): WallActions {
  return useMemo(() => {
    const scroll = (top: number) =>
      scroller.current?.scrollTo({
        top,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      })
    return {
      jump(id) {
        const wall = scroller.current
        const tile = wall?.querySelector<HTMLElement>(`[data-tile="${id}"]`)
        if (!wall || !tile) return
        const view = wall.getBoundingClientRect()
        const box = tile.getBoundingClientRect()
        // The column drifts on the way, so the tile covers more than the scroll.
        const way = box.top - view.top - (view.height - box.height) / 2
        const column = tile.closest<HTMLElement>(".kit-drift")
        const drift = column?.getAnimations().length
          ? Number(column.style.getPropertyValue("--drift"))
          : 0
        const range = wall.scrollHeight - view.height
        scroll(wall.scrollTop + (way * range) / (range + drift))
        tile.focus({ preventScroll: true })
      },
      top: () => scroll(0),
      bottom: () => scroll(scroller.current?.scrollHeight ?? 0),
    }
  }, [scroller])
}

/** How many columns fit. Null until the wall has been measured. */
export function useColumns(wall: React.RefObject<HTMLElement | null>) {
  const [columns, setColumns] = useState<1 | 2 | 3 | 4 | 5 | null>(null)
  useEffect(() => {
    if (!wall.current) return
    const observer = new ResizeObserver(([{ contentRect }]) => {
      const { width } = contentRect
      // A hidden tab measures zero. It keeps what it had.
      if (width === 0) return
      setColumns(
        width < 500
          ? 1
          : width < 720
            ? 2
            : width < 1000
              ? 3
              : width < 1360
                ? 4
                : 5
      )
    })
    observer.observe(wall.current)
    return () => observer.disconnect()
  }, [wall])
  return columns
}

/*
 * A drifting column is --drift longer than the wall and travels that much
 * further while you scroll from top to bottom, so both of its ends come into
 * view. The steps are whole pixels, which keeps the text sharp. Without scroll
 * timelines, or with reduced motion, every column is as long as the wall.
 */
const DRIFT = `
@keyframes kit-drift { to { transform: translateY(calc(var(--drift) * -1px)) } }
@supports (animation-timeline: scroll()) {
  @media (prefers-reduced-motion: no-preference) {
    .kit-drift {
      margin-bottom: calc(var(--drift) * -1px);
      animation: kit-drift 1ms steps(var(--drift)) both;
      animation-timeline: scroll(nearest block);
    }
  }
}`

export function DriftStyle() {
  return (
    <style href="kit-drift" precedence="medium">
      {DRIFT}
    </style>
  )
}

export function Column({
  drift,
  children,
}: {
  /** In pixels. */
  drift: number
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-3",
        drift > 0 && "kit-drift will-change-transform"
      )}
      style={{ "--drift": drift } as React.CSSProperties}
    >
      {children}
    </div>
  )
}

export type Brick = { product: string; ground: Ground; height: number }

/** A picture that runs off the wall, so the wall seems to go on. */
export function EdgeBrick({
  brick: { product, ground, height },
  edge,
}: {
  brick: Brick
  edge: "top" | "bottom"
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "relative shrink-0 overflow-hidden rounded-xl border",
        GROUNDS[ground],
        edge === "top"
          ? "rounded-t-none border-t-0"
          : "grow-2 rounded-b-none border-b-0"
      )}
      style={{ minHeight: height }}
    >
      <ProductArt
        name={product}
        className={cn(
          PRINT[ground],
          "absolute left-1/2 w-44 -translate-x-1/2",
          edge === "top" ? "-bottom-2" : "top-3"
        )}
      />
    </div>
  )
}
