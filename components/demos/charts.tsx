"use client"

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
  type BarShapeProps,
} from "recharts"

import { ChartContainer, ChartTooltip } from "@/components/ui/chart"
import { cn } from "@/lib/utils"

import { ChartTip } from "./chart-tip"
import { data } from "./data"
import { count, money, shortDate, shortMoney } from "./format"

const CATEGORIES = [
  { id: "ceramics", label: "Ceramics", color: "var(--chart-1)" },
  { id: "linen", label: "Linen", color: "var(--chart-2)" },
  { id: "lamps", label: "Lamps", color: "var(--chart-3)" },
  { id: "kitchen", label: "Kitchen", color: "var(--chart-4)" },
  { id: "gifts", label: "Gifts", color: "var(--chart-5)" },
] as const
const CUSTOMERS = [
  { id: "firstTime", label: "First order", color: "var(--chart-1)" },
  { id: "returning", label: "Returning", color: "var(--chart-2)" },
]

const byId = (
  entries: readonly { id: string; label: string; color: string }[]
) =>
  Object.fromEntries(
    entries.map(({ id, label, color }) => [id, { label, color }])
  )

const categoryTotals = CATEGORIES.map(({ id, label, color }) => ({
  label,
  fill: color,
  revenue: data.weekly.reduce((total, week) => total + week[id], 0),
}))
const channels = data.channels.map((channel, index) => ({
  ...channel,
  fill: `var(--chart-${index + 1})`,
}))
const channelTotal = channels.reduce((total, { revenue }) => total + revenue, 0)

const tick = { fill: "var(--muted-foreground)" }
const axis = { tick, tickLine: false, axisLine: false }
const grid = (
  <CartesianGrid vertical={false} stroke="var(--border)" strokeOpacity={0.6} />
)
const weeks = (
  <XAxis
    {...axis}
    dataKey="week"
    tickMargin={8}
    minTickGap={32}
    tickFormatter={shortDate}
  />
)
const weekOf = (date: string) => `Week of ${shortDate(date)}`

function Panel({
  title,
  detail,
  className,
  children,
}: {
  title: string
  detail: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <section
      className={cn(
        "flex min-h-72 min-w-0 flex-col rounded-xl border bg-card p-4 text-card-foreground",
        className
      )}
    >
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground">{detail}</p>
      {children}
    </section>
  )
}

function Legend({
  entries,
}: {
  entries: readonly { label: string; color: string }[]
}) {
  return (
    <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {entries.map(({ label, color }) => (
        <li key={label} className="flex items-center gap-1.5">
          <span className="size-2 rounded-full" style={{ background: color }} />
          {label}
        </li>
      ))}
    </ul>
  )
}

/** Fills what is left of a panel. */
function Plot({
  config,
  children,
}: {
  config: React.ComponentProps<typeof ChartContainer>["config"]
  children: React.ComponentProps<typeof ChartContainer>["children"]
}) {
  return (
    <div className="relative mt-3 min-h-40 flex-1">
      <ChartContainer config={config} className="absolute inset-0 aspect-auto">
        {children}
      </ChartContainer>
    </div>
  )
}

/** A bar whose corners follow the theme's radius. */
function ThemedBar({ x, y, width, height, fill }: BarShapeProps) {
  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      fill={fill}
      className="[rx:min(var(--radius-sm),0.5rem)]"
    />
  )
}

function CategoryBars() {
  return (
    <Panel
      title="Revenue by category"
      detail="Last 12 weeks"
      className="@4xl:col-span-2"
    >
      <Plot config={{ revenue: { label: "Revenue" } }}>
        <BarChart data={categoryTotals} margin={{ top: 4, right: 0, left: 0 }}>
          {grid}
          <XAxis
            {...axis}
            tick={{ ...tick, fontSize: 11 }}
            dataKey="label"
            tickMargin={8}
            interval={0}
          />
          <YAxis
            {...axis}
            width={44}
            tickCount={4}
            tickFormatter={shortMoney}
          />
          <ChartTooltip
            cursor={{ fill: "var(--muted)", opacity: 0.5 }}
            content={<ChartTip title={String} value={money} />}
          />
          <Bar
            dataKey="revenue"
            name="Revenue"
            maxBarSize={56}
            shape={ThemedBar}
            isAnimationActive={false}
          />
        </BarChart>
      </Plot>
    </Panel>
  )
}

function CustomerLines() {
  return (
    <Panel
      title="First and returning customers"
      detail="Orders per week"
      className="@2xl:col-span-2 @4xl:col-span-3"
    >
      <Legend entries={CUSTOMERS} />
      <Plot config={byId(CUSTOMERS)}>
        <LineChart data={data.weekly} margin={{ top: 4, right: 8, left: 0 }}>
          {grid}
          {weeks}
          <YAxis
            {...axis}
            width={32}
            domain={[0, 150]}
            ticks={[0, 50, 100, 150]}
          />
          <ChartTooltip
            cursor={{ stroke: "var(--border-hover)" }}
            content={<ChartTip title={weekOf} value={count} />}
          />
          {CUSTOMERS.map(({ id, label, color }) => (
            <Line
              key={id}
              dataKey={id}
              name={label}
              type="monotone"
              stroke={color}
              strokeWidth={2}
              dot={false}
              activeDot={{ stroke: "var(--card)", strokeWidth: 2, r: 5 }}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </Plot>
    </Panel>
  )
}

function ChannelDonut() {
  return (
    <Panel
      title="Sales by channel"
      detail="Last 30 days"
      className="@4xl:col-span-2"
    >
      <div className="flex flex-1 flex-wrap items-center gap-x-6">
        <div className="relative mx-auto mt-3 size-44 shrink-0">
          <ChartContainer
            config={{}}
            className="relative z-10 aspect-square size-full"
          >
            <PieChart>
              <ChartTooltip content={<ChartTip value={money} />} />
              <Pie
                data={channels}
                dataKey="revenue"
                nameKey="label"
                innerRadius="68%"
                outerRadius="100%"
                startAngle={90}
                endAngle={-270}
                stroke="var(--card)"
                strokeWidth={3}
                isAnimationActive={false}
              />
            </PieChart>
          </ChartContainer>
          <p className="absolute inset-0 grid place-content-center text-center">
            <span className="text-xl font-semibold tracking-tight tabular-nums">
              {shortMoney(channelTotal)}
            </span>
            <span className="text-xs text-muted-foreground">in total</span>
          </p>
        </div>
        <ul className="mt-3 grid min-w-32 flex-1 gap-2 text-sm">
          {channels.map(({ id, label, revenue, fill }) => (
            <li key={id} className="flex items-center gap-2">
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ background: fill }}
              />
              <span className="min-w-0 flex-1 truncate">{label}</span>
              <span className="text-muted-foreground tabular-nums">
                {Math.round((revenue / channelTotal) * 100)}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Panel>
  )
}

function CategoryAreas() {
  return (
    <Panel
      title="Weekly revenue"
      detail="Stacked by category"
      className="@2xl:col-span-2 @4xl:col-span-3"
    >
      <Legend entries={CATEGORIES} />
      <Plot config={byId(CATEGORIES)}>
        <AreaChart data={data.weekly} margin={{ top: 4, right: 0, left: 0 }}>
          {grid}
          {weeks}
          <YAxis
            {...axis}
            width={44}
            tickCount={4}
            tickFormatter={shortMoney}
          />
          <ChartTooltip
            cursor={{ stroke: "var(--border-hover)" }}
            content={<ChartTip title={weekOf} value={money} />}
          />
          {CATEGORIES.map(({ id, label, color }) => (
            <Area
              key={id}
              dataKey={id}
              name={label}
              stackId="revenue"
              type="monotone"
              stroke="var(--card)"
              strokeWidth={1.5}
              fill={color}
              fillOpacity={1}
              activeDot={false}
              isAnimationActive={false}
            />
          ))}
        </AreaChart>
      </Plot>
    </Panel>
  )
}

export function ChartsDemo() {
  return (
    <div className="@container h-full w-full overflow-hidden bg-background text-foreground">
      <div className="h-full overflow-y-auto">
        <div className="grid min-h-full gap-4 p-4 @2xl:grid-cols-2 @4xl:grid-cols-5 @4xl:grid-rows-2 @4xl:p-6">
          <h2 className="sr-only">Sales charts</h2>
          <CategoryAreas />
          <ChannelDonut />
          <CategoryBars />
          <CustomerLines />
        </div>
      </div>
    </div>
  )
}
