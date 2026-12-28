import type { TooltipContentProps } from "recharts"

/** The tooltip of every demo chart. Pass the functions that write its text. */
export function ChartTip({
  active,
  payload,
  label,
  title,
  value,
}: Partial<TooltipContentProps> & {
  title?: (label: string) => string
  value: (value: number) => string
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="grid min-w-36 gap-1.5 rounded-[min(var(--radius-md),0.75rem)] border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      {title && label !== undefined && (
        <p className="font-medium">{title(String(label))}</p>
      )}
      {payload.map((item) => (
        <p
          key={String(item.dataKey)}
          className="flex items-center gap-2 whitespace-nowrap"
        >
          <span
            className="size-2 rounded-full"
            style={{
              background: item.payload?.fill ?? `var(--color-${item.dataKey})`,
            }}
          />
          <span className="text-muted-foreground">{item.name}</span>
          <span className="ml-auto pl-3 font-medium tabular-nums">
            {value(Number(item.value))}
          </span>
        </p>
      ))}
    </div>
  )
}
