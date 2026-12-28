"use client"

import { TabsPanel } from "@ui-sdk/react/tabs"
import { memo } from "react"

import { DEMOS } from "@/components/demos"

/**
 * The demos, edge to edge. A new theme only swaps the page's stylesheet, so
 * nothing in here renders again while a color is being dragged.
 */
export const Preview = memo(function Preview({ split }: { split: boolean }) {
  return DEMOS.map(({ id, Component }) => (
    <TabsPanel
      key={id}
      value={id}
      className="flex min-h-0 min-w-0 flex-1 flex-col outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset lg:flex-row"
    >
      <Pane mode={split ? "light" : undefined}>
        <Component />
      </Pane>
      {split && (
        <Pane mode="dark">
          <Component />
        </Pane>
      )}
    </TabsPanel>
  ))
})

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
