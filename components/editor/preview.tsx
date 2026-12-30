"use client"

import { TabsPanel } from "@ui-sdk/react/tabs"
import { memo } from "react"

import { APPS, TABS } from "@/components/demos"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

/**
 * The demos, edge to edge. A new theme only swaps the page's stylesheet, so
 * nothing in here renders again while a color is being dragged.
 */
export const Preview = memo(function Preview({
  split,
  app,
  onAppChange,
}: {
  split: boolean
  /** The screen behind the tab Apps. */
  app: string
  onAppChange: (app: string) => void
}) {
  return TABS.map(({ id, Component }) => {
    const Demo = Component ?? APPS.find((entry) => entry.id === app)!.Component
    return (
      <TabsPanel
        key={id}
        value={id}
        className="flex min-h-0 min-w-0 flex-1 flex-col outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {!Component && <AppSwitch app={app} onChange={onAppChange} />}
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          <Pane mode={split ? "light" : undefined}>
            <Demo />
          </Pane>
          {split && (
            <Pane mode="dark">
              <Demo />
            </Pane>
          )}
        </div>
      </TabsPanel>
    )
  })
})

/** The second row, for the apps. It looks like the one that switches games. */
function AppSwitch({
  app,
  onChange,
}: {
  app: string
  onChange: (app: string) => void
}) {
  return (
    <div className="no-scrollbar shrink-0 scroll-fade-x overflow-x-auto border-b bg-background px-3 py-2">
      <ToggleGroup
        aria-label="App"
        deselectable={false}
        value={[app]}
        onValueChange={([value]) => onChange(String(value))}
        className="gap-0.5"
      >
        {APPS.map(({ id, label }) => (
          <ToggleGroupItem key={id} value={id}>
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}

function Pane({
  mode,
  children,
}: {
  mode?: "light" | "dark"
  children: React.ReactNode
}) {
  return (
    <div
      data-mode={mode}
      className="relative min-h-0 min-w-0 flex-1 basis-0 overflow-auto"
    >
      {children}
    </div>
  )
}
