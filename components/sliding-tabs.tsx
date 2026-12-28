import { TabsIndicator, TabsList, TabsTab } from "@ui-sdk/react/tabs"

import { sliding } from "@/lib/feel"
import { cn } from "@/lib/utils"

/** Tabs on a track, with one highlight that slides to the chosen one. */
export function SlidingTabs({
  label,
  tabs,
  className,
}: {
  label: string
  tabs: { value: string; label: string }[]
  className?: string
}) {
  return (
    <TabsList
      aria-label={label}
      className={cn(
        "group/slide relative isolate flex rounded-lg bg-muted p-[3px]",
        className
      )}
    >
      <TabsIndicator
        className={cn(
          sliding,
          "-z-1 bg-background [clip-path:inset(3px_calc(100%-var(--active-tab-left)-var(--active-tab-width))_3px_var(--active-tab-left)_round_var(--radius-md))]"
        )}
      />
      {tabs.map((tab) => (
        <TabsTab
          key={tab.value}
          value={tab.value}
          className="flex-auto rounded-md font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring active:text-foreground aria-selected:text-foreground"
        >
          {tab.label}
        </TabsTab>
      ))}
    </TabsList>
  )
}
