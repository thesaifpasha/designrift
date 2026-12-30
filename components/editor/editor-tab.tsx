import { TabsIndicator, TabsList, TabsTab } from "@ui-sdk/react/tabs"
import type { LucideIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { sliding } from "@/lib/feel"

/** Tabs with one underline that slides to the chosen one. */
export function EditorTabs({
  label,
  tabs,
  className,
}: {
  label: string
  tabs: { id: string; label: string; Icon?: LucideIcon }[]
  className?: string
}) {
  return (
    <TabsList
      aria-label={label}
      className={cn(
        "group/slide relative flex h-full w-max items-stretch",
        className
      )}
    >
      {tabs.map(({ id, label, Icon }) => (
        <TabsTab
          key={id}
          value={id}
          className="flex shrink-0 items-center gap-2 px-2 text-sm font-medium text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset active:text-foreground aria-selected:text-foreground"
        >
          {/* Only where there is room for them. */}
          {Icon && <Icon aria-hidden className="size-4 max-xl:hidden" />}
          {label}
        </TabsTab>
      ))}
      <TabsIndicator
        className={cn(
          sliding,
          "top-auto h-0.5 bg-primary [clip-path:inset(0_calc(100%-var(--active-tab-left)-var(--active-tab-width))_0_var(--active-tab-left))]"
        )}
      />
    </TabsList>
  )
}
