"use client"

import { ProductArt } from "@/components/graphics/products"
import { cn } from "@/lib/utils"

import type { Appearance } from "./settings-data"

/** A shop front the size of a stamp. */
function Stamp({
  mode,
  className,
}: {
  mode: "light" | "dark"
  className?: string
}) {
  return (
    <span
      data-mode={mode}
      className={cn("flex flex-col gap-1 bg-background p-1.5", className)}
    >
      <span className="flex items-center gap-1">
        <span className="size-2 rounded-sm bg-primary" />
        <span className="h-1 w-5 rounded-sm bg-foreground" />
        <span className="ml-auto h-1.5 w-3 rounded-sm bg-highlight" />
      </span>
      <span className="grid min-h-0 flex-1 place-items-center rounded-sm bg-primary-3">
        <ProductArt name="Paper globe lamp" className="size-12" />
      </span>
      <span className="flex gap-1">
        <span className="h-3 flex-1 rounded-sm bg-secondary" />
        <span className="h-3 flex-1 rounded-sm bg-primary" />
        <span className="h-3 flex-1 rounded-sm bg-muted" />
      </span>
    </span>
  )
}

export function ModeArt({ mode }: { mode: Appearance["mode"] }) {
  return (
    <span
      aria-hidden
      className="relative block min-h-24 flex-1 overflow-hidden rounded-md border"
    >
      <Stamp
        mode={mode === "dark" ? "dark" : "light"}
        className="absolute inset-0"
      />
      {mode === "system" && (
        <Stamp
          mode="dark"
          className="absolute inset-0 [clip-path:inset(0_0_0_50%)]"
        />
      )}
    </span>
  )
}

const block = "rounded-sm bg-primary"
const soft = "rounded-sm bg-chart-2"

export function LayoutArt({ layout }: { layout: Appearance["layout"] }) {
  return (
    <span
      aria-hidden
      className="flex min-h-16 flex-1 flex-col gap-1 rounded-md bg-muted p-1.5"
    >
      {layout === "poster" && (
        <>
          <span className={cn(block, "flex-[2]")} />
          <span className="flex flex-1 gap-1">
            <span className={cn(soft, "flex-1")} />
            <span className={cn(soft, "flex-1")} />
            <span className={cn(soft, "flex-1")} />
          </span>
        </>
      )}
      {layout === "grid" && (
        <span className="grid flex-1 grid-cols-3 gap-1">
          {[block, soft, block, soft, block, soft].map((fill, index) => (
            <span key={index} className={fill} />
          ))}
        </span>
      )}
      {layout === "shelf" &&
        [0, 1].map((row) => (
          <span
            key={row}
            className="flex flex-1 items-end justify-evenly border-b-3 border-primary"
          >
            <span className={cn(soft, "h-2/3 w-2.5 rounded-b-none")} />
            <span className={cn(soft, "h-full w-3.5 rounded-b-none")} />
            <span className={cn(soft, "h-1/2 w-3 rounded-b-none")} />
          </span>
        ))}
    </span>
  )
}

/** One corner, drawn large. */
export function CornerArt({ radius }: { radius: string | undefined }) {
  return (
    <span
      aria-hidden
      className="flex min-h-14 flex-1 overflow-hidden rounded-md bg-muted pt-3 pl-3"
    >
      <span
        style={
          radius === undefined
            ? undefined
            : ({ "--radius": radius } as React.CSSProperties)
        }
        className="flex flex-1"
      >
        <span className="flex-1 rounded-tl-2xl border-t-4 border-l-4 border-primary bg-primary-3" />
      </span>
    </span>
  )
}

const GAPS = { airy: "gap-2 p-3", normal: "gap-1 p-2", tight: "gap-0.5 p-1" }

export function DensityArt({ density }: { density: Appearance["density"] }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid min-h-14 flex-1 grid-cols-3 rounded-md bg-muted",
        GAPS[density]
      )}
    >
      {[soft, block, soft, block, soft, block].map((fill, index) => (
        <span key={index} className={fill} />
      ))}
    </span>
  )
}
