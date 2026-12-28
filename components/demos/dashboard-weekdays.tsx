"use client"

import { useId } from "react"
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
} from "recharts"

import { ChartContainer, ChartTooltip } from "@/components/ui/chart"

import { ChartTip } from "./chart-tip"
import type { RevenueDay } from "./data"
import { count } from "./format"

const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
]

/** How many orders a usual Monday, Tuesday and so on brings. */
export function usualWeek(days: RevenueDay[]) {
  return WEEKDAYS.map((name, index) => {
    // getUTCDay counts from Sunday.
    const same = days.filter(
      ({ date }) => (new Date(date).getUTCDay() + 6) % 7 === index
    )
    const orders = same.reduce((total, day) => total + day.orders, 0)
    return { name, orders: Math.round(orders / same.length) }
  })
}

/** ReUI's radar chart, glowing in the theme's second color. */
export function WeekdayRadar({ week }: { week: ReturnType<typeof usualWeek> }) {
  const paint = useId()
  return (
    <ChartContainer
      config={{ orders: { label: "Orders", color: "var(--highlight)" } }}
      initialDimension={{ width: 240, height: 200 }}
      className="absolute inset-0 aspect-auto"
    >
      <RadarChart data={week} outerRadius="80%">
        <defs>
          <radialGradient id={`${paint}-fill`}>
            <stop
              offset="0%"
              stopColor="var(--color-orders)"
              stopOpacity={0.12}
            />
            <stop
              offset="100%"
              stopColor="var(--color-orders)"
              stopOpacity={0.6}
            />
          </radialGradient>
          <filter
            id={`${paint}-glow`}
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
          >
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
        <PolarGrid stroke="var(--border)" strokeDasharray="3 3" />
        <PolarAngleAxis
          dataKey="name"
          tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
          tickFormatter={(name: string) => name.slice(0, 3)}
        />
        <PolarRadiusAxis
          domain={[0, "dataMax"]}
          tick={false}
          axisLine={false}
        />
        <ChartTooltip
          cursor={false}
          content={<ChartTip title={String} value={count} />}
        />
        <Radar
          dataKey="orders"
          name="Orders"
          fill={`url(#${paint}-fill)`}
          fillOpacity={1}
          stroke="var(--color-orders)"
          strokeWidth={2.5}
          strokeLinejoin="round"
          filter={`url(#${paint}-glow)`}
          dot={{ r: 3.5, fill: "var(--color-orders)", strokeWidth: 0 }}
        />
      </RadarChart>
    </ChartContainer>
  )
}
