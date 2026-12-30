"use client"

import { createSharedState } from "@/lib/shared-state"
import { cn } from "@/lib/utils"

const TURN = 18
const ALONG = 57
const ACROSS = 51

/** Where two streets meet, on the grid before it is turned. */
type Corner = [column: number, row: number]
const SHOP: Corner = [6, 6]

/** Ways to the shop, corner by corner, so they follow the streets exactly. */
const ROUTES: { from: string; minutes: number; corners: Corner[] }[] = [
  { from: "Station", minutes: 9, corners: [[5, 9], [5, 8], [6, 8], SHOP] },
  { from: "Market", minutes: 6, corners: [[8, 5], [7, 5], [7, 6], SHOP] },
  {
    from: "Harbor",
    minutes: 14,
    corners: [[8, 8], [8, 7], [7, 7], [7, 6], SHOP],
  },
]

function place([column, row]: Corner) {
  const [x, y] = [column * ALONG - 340, row * ACROSS - 340]
  const angle = (TURN * Math.PI) / 180
  return [
    200 + x * Math.cos(angle) - y * Math.sin(angle),
    200 + x * Math.sin(angle) + y * Math.cos(angle),
  ].map((value) => Math.round(value * 10) / 10)
}

const [shopX, shopY] = place(SHOP)

const lines = (count: number, gap: number, draw: (at: number) => string) =>
  Array.from({ length: count }, (_, index) => draw(-140 + index * gap)).join("")

const useRoute = createSharedState(ROUTES[0])

/** The way to the shop. Pick where you start and the route draws itself. */
export function CityMap({ className }: { className?: string }) {
  const [route, setRoute] = useRoute()
  const [x, y] = place(route.corners[0])

  return (
    <div className={cn("relative size-full", className)}>
      <svg
        viewBox="0 0 400 400"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={`Map: from ${route.from} to Fernhill, ${route.minutes} minutes on foot`}
        className="absolute inset-0 size-full bg-gray-4"
      >
        <g transform={`rotate(${TURN} 200 200)`}>
          <path d="M236 -140h130v176H236z" className="fill-primary-5" />
          <path
            d="M-60 246h104v70H-60zM112 -30h52v66h-52z"
            className="fill-primary-4"
          />
          <g className="fill-primary-8">
            {[
              [262, -34],
              [290, -8],
              [324, -30],
              [350, 4],
              [270, 14],
              [312, 20],
              [340, -58],
              [286, -60],
            ].map(([cx, cy]) => (
              <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r="7" />
            ))}
          </g>
          <path
            d={
              lines(12, ALONG, (at) => `M${at} -160V560`) +
              lines(12, ACROSS, (at) => `M-160 ${at}H560`)
            }
            strokeWidth="7"
            className="stroke-card"
          />
        </g>
        <path
          d="M-20 128C60 150 96 60 180 52S292 -4 330 -30"
          strokeWidth="46"
          className="fill-none stroke-chart-4"
        />
        <path
          d="M-20 246 430 392M20 -20 214 430"
          strokeWidth="14"
          className="stroke-card"
        />
        <path
          d="M-20 246 430 392"
          strokeWidth="2"
          strokeDasharray="7 9"
          className="stroke-gray-7"
        />
        <path
          key={route.from}
          d={`M${route.corners.map(place).join("L")}`}
          pathLength={100}
          strokeWidth="9"
          strokeDasharray="100"
          className="fill-none stroke-primary transition-[stroke-dashoffset] duration-900 ease-in-out [stroke-linecap:round] [stroke-linejoin:round] motion-safe:starting:[stroke-dashoffset:100]"
        />
        <circle
          cx={x}
          cy={y}
          r="11"
          strokeWidth="7"
          className="fill-card stroke-primary"
        />
        <g transform={`translate(${shopX} ${shopY})`}>
          <path
            d="M0 6C-22-20-32-34-32-50a32 32 0 0 1 64 0c0 16-10 30-32 56z"
            className="fill-highlight"
          />
          <path
            d="M-13-46h26v14a7 7 0 0 1-7 7H-6a7 7 0 0 1-7-7zM-16-58 0-70l16 12v7h-32z"
            className="fill-highlight-foreground"
          />
        </g>
      </svg>
      <fieldset className="absolute inset-x-3 bottom-3 flex gap-1 rounded-lg border bg-card p-1 text-card-foreground">
        <legend className="sr-only">Start from</legend>
        {ROUTES.map((entry) => (
          <button
            key={entry.from}
            type="button"
            aria-pressed={entry === route}
            onClick={() => setRoute(entry)}
            className="min-w-0 flex-1 press rounded-md px-1.5 py-1.5 text-xs leading-tight font-medium outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-3 focus-visible:ring-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            <span className="block truncate">{entry.from}</span>
            <span className="font-normal tabular-nums">
              {entry.minutes} min
            </span>
          </button>
        ))}
      </fieldset>
    </div>
  )
}
