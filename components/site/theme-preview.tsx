import { CheckIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { themeVars } from "@/lib/engine/format"
import type { Theme } from "@/lib/engine/theme"

const BARS = [38, 64, 46, 82, 58, 94, 72]
const CHARTS = [
  "bg-chart-1",
  "bg-chart-2",
  "bg-chart-3",
  "bg-chart-4",
  "bg-chart-5",
]

/**
 * A piece of an app in one mode of a theme, whatever the page itself wears. The
 * variables sit on its frame, so every class inside reads them.
 */
export function ThemePreview({
  theme,
  mode,
}: {
  theme: Theme
  mode: "light" | "dark"
}) {
  const vars = themeVars(theme, { format: "hex", scales: true })
  const style = Object.fromEntries(
    Object.entries({ ...vars.light, ...vars[mode] }).map(([name, value]) => [
      `--${name}`,
      value,
    ])
  )
  return (
    <div
      data-mode={mode}
      // Only a picture. Its buttons do nothing.
      inert
      style={style as React.CSSProperties}
      className="space-y-4 bg-background p-5 text-foreground sm:p-7"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold">Fernhill</p>
        <Badge className="bg-success text-success-foreground">
          <CheckIcon />
          Shipped
        </Badge>
      </div>
      <div className="rounded-xl bg-primary p-5 text-primary-foreground">
        <p className="text-sm">Revenue, last 7 days</p>
        <p className="mt-1 text-3xl font-semibold tabular-nums">$8,420</p>
        <div className="mt-4 flex h-16 items-end gap-1.5">
          {BARS.map((height, index) => (
            <span
              key={index}
              style={{ height: `${height}%` }}
              className="flex-1 bg-primary-foreground/70 last:bg-primary-foreground"
            />
          ))}
        </div>
      </div>
      <div className="rounded-xl border bg-card p-5 text-card-foreground">
        <p className="font-medium">Send the refunds?</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Six orders arrived with a cracked mug.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button>Approve</Button>
          <Button variant="secondary">Edit first</Button>
          <Button variant="outline">Decline</Button>
        </div>
      </div>
      <div className="flex h-3 overflow-hidden rounded-full">
        {CHARTS.map((chart) => (
          <span key={chart} className={`${chart} flex-1`} />
        ))}
      </div>
    </div>
  )
}
