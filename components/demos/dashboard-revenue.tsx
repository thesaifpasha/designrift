"use client"

import { useId } from "react"
import { Bar, BarChart, XAxis, YAxis, type BarShapeProps } from "recharts"

import { ChartContainer } from "@/components/ui/chart"

import { shortDate } from "./format"

export interface RevenueBlock {
  date: string
  revenue: number
  previous: number
}

/** Sideways per step up: the blocks lean back along the cut of the logo. */
const SLANT = 0.8391
const DEPTH = 14

/** A bar as a solid block, after ReUI's 3D bar chart. */
function Block({
  x,
  y,
  width,
  height,
  paint,
  dimmed,
}: BarShapeProps & { paint: string; dimmed: boolean }) {
  if (height <= 0) return null
  const rise = Math.min(DEPTH, width * 0.5)
  const back = rise * SLANT
  return (
    <g
      className="transition-opacity duration-200"
      opacity={dimmed ? 0.35 : 1}
      strokeLinejoin="round"
    >
      <path
        d={`M${x} ${y}l${-back} ${-rise}v${height}l${back} ${rise}z`}
        fill={`url(#${paint}-side)`}
      />
      <path
        d={`M${x} ${y}h${width}l${-back} ${-rise}h${-width}z`}
        style={{ fill: "color-mix(in oklab, var(--primary) 62%, white)" }}
      />
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        fill={`url(#${paint}-front)`}
      />
    </g>
  )
}

/** Each face runs from the main color down into the second one. */
const FACES = [
  { name: "front", light: "var(--card) 18%" },
  { name: "side", light: "black 32%" },
]
const COLORS = ["var(--primary)", "var(--highlight)"]

export function RevenueBlocks({
  blocks,
  active,
  onActiveChange,
}: {
  blocks: RevenueBlock[]
  active?: string
  /** Called with the date under the pointer, or nothing once it leaves. */
  onActiveChange: (date?: string) => void
}) {
  const paint = useId()
  return (
    <ChartContainer
      config={{ revenue: { label: "Revenue" } }}
      initialDimension={{ width: 560, height: 200 }}
      className="absolute inset-0 aspect-auto"
    >
      <BarChart
        data={blocks}
        margin={{ top: DEPTH + 2, right: 0, bottom: 0, left: DEPTH }}
        barCategoryGap="24%"
        onMouseMove={({ activeLabel }) =>
          onActiveChange(
            activeLabel === undefined ? undefined : `${activeLabel}`
          )
        }
        onMouseLeave={() => onActiveChange()}
      >
        <defs>
          {FACES.map(({ name, light }) => (
            <linearGradient
              key={name}
              id={`${paint}-${name}`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              {COLORS.map((color, index) => (
                <stop
                  key={color}
                  offset={index}
                  style={{
                    stopColor: `color-mix(in oklab, ${light}, ${color})`,
                  }}
                />
              ))}
            </linearGradient>
          ))}
        </defs>
        <XAxis
          dataKey="date"
          tick={{ fill: "var(--muted-foreground)" }}
          tickLine={false}
          axisLine={false}
          tickMargin={8}
          interval="equidistantPreserveStart"
          minTickGap={12}
          tickFormatter={shortDate}
        />
        <YAxis hide domain={[0, "dataMax"]} />
        <Bar
          dataKey="revenue"
          maxBarSize={40}
          animationDuration={450}
          animationEasing="ease-out"
          shape={(bar: BarShapeProps) => (
            <Block
              {...bar}
              paint={paint}
              dimmed={active !== undefined && bar.payload?.date !== active}
            />
          )}
        />
      </BarChart>
    </ChartContainer>
  )
}
