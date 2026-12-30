"use client"

import { ShuffleIcon } from "lucide-react"
import { createSharedState } from "@/lib/shared-state"
import { cn } from "@/lib/utils"

/** Shapes on a 100 by 100 tile, made to meet their neighbors at the edges. */
const SHAPES = [
  "M0 0h100a100 100 0 0 1-100 100z",
  "M0 0a50 50 0 0 0 100 0z",
  "M0 0a100 100 0 0 1 100 100a100 100 0 0 1-100-100z",
  "M0 0h100L0 100z",
  "M0 0h25v100H0zM50 0h25v100H50z",
  "M50 8a42 42 0 1 0 0 84 42 42 0 0 0 0-84z",
  "M0 0h100a100 100 0 0 1-100 100zM0 0h50a50 50 0 0 1-50 50z",
]

/** [ground, shape]. Neighbors on the list differ clearly in lightness. */
const COLORS = [
  ["primary", "chart-4"],
  ["highlight", "chart-5"],
  ["primary-3", "primary"],
  ["chart-5", "highlight"],
  ["chart-4", "primary"],
  ["card", "chart-5"],
  ["chart-2", "primary-3"],
]

const SIZE = 100
const COLUMNS = 6
const ROWS = 6

/** Written out, so Tailwind finds these classes. */
const FILLS: Record<string, string> = {
  primary: "fill-primary",
  highlight: "fill-highlight",
  card: "fill-card",
  "primary-3": "fill-primary-3",
  "chart-2": "fill-chart-2",
  "chart-4": "fill-chart-4",
  "chart-5": "fill-chart-5",
}

/** Small and predictable, so the server and the browser draw the same picture. */
function numbers(seed: number) {
  let state = seed * 7919 + 17
  return () => (state = (state * 16807) % 2147483647)
}

const next = numbers(3)
const TILES = Array.from({ length: COLUMNS * ROWS }, (_, index) => {
  const [ground, shape] = COLORS[next() % COLORS.length]
  return {
    x: (index % COLUMNS) * SIZE,
    y: Math.floor(index / COLUMNS) * SIZE,
    d: SHAPES[next() % SHAPES.length],
    ground: FILLS[ground],
    shape: FILLS[shape],
  }
})

const useTurns = createSharedState(TILES.map(() => next() % 4))
const useRound = createSharedState(1)

/** Wrapping paper. Press a tile to turn it, or let all of them turn. */
export function Pattern({ className }: { className?: string }) {
  const [turns, setTurns] = useTurns()
  const [round, setRound] = useRound()

  return (
    <div className={cn("group/pattern relative size-full", className)}>
      <svg
        viewBox={`0 0 ${COLUMNS * SIZE} ${ROWS * SIZE}`}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
        className="absolute inset-0 size-full"
      >
        {/* A hair larger than its tile, so no line shows between two. */}
        {TILES.map(({ x, y, ground }, index) => (
          <rect
            key={index}
            x={x - 0.5}
            y={y - 0.5}
            width={SIZE + 1}
            height={SIZE + 1}
            className={ground}
          />
        ))}
        {TILES.map(({ x, y, d, shape }, index) => (
          <g
            key={index}
            transform={`translate(${x} ${y})`}
            onClick={() =>
              setTurns(turns.map((turn, i) => (i === index ? turn + 1 : turn)))
            }
            className="cursor-pointer"
          >
            <rect width={SIZE} height={SIZE} className="fill-transparent" />
            <path
              d={d}
              style={{
                transform: `rotate(${turns[index] * 90}deg)`,
                transitionDelay: `${((x + y) / SIZE) * 22}ms`,
              }}
              className={cn(
                shape,
                "origin-[50px_50px] transition-transform duration-500 ease-in-out motion-reduce:transition-none"
              )}
            />
          </g>
        ))}
      </svg>
      <button
        type="button"
        aria-label="Shuffle the pattern"
        onClick={() => {
          const random = numbers(round + 11)
          setTurns(turns.map((turn) => turn + (random() % 4)))
          setRound(round + 1)
        }}
        className="absolute right-3 bottom-3 grid size-9 press place-items-center rounded-md bg-background text-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring"
      >
        <ShuffleIcon className="size-4" />
      </button>
    </div>
  )
}
