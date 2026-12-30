"use client"

import { Tabs, TabsPanel } from "@ui-sdk/react/tabs"
import { useLayoutEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

import { BackgroundSection } from "./background-section"
import { ColorSection } from "./color-section"
import { ContrastSection } from "./contrast-section"
import { CornersSection } from "./corners-section"
import { EditorTabs } from "./editor-tab"
import { PresetSearch, PresetTiles } from "./presets"
import { SecondColorSection } from "./second-color-section"
import { StatusSection } from "./status-section"
import { useAskedFor } from "./use-hash-link"

const TABS = [
  { id: "customize", label: "Customize" },
  { id: "presets", label: "Presets" },
]

/** Every control of the theme, or a library to start from. */
export function ControlPanel({
  action,
}: {
  /** Sits at the end of the tab bar. */
  action?: React.ReactNode
}) {
  const linked = useAskedFor("presets")
  const [chosen, setChosen] = useState<string | null>(null)
  const tab = chosen ?? (linked ? "presets" : "customize")
  const [search, setSearch] = useState("")
  // The library is long, so it waits until somebody wants to see it.
  const [browsed, setBrowsed] = useState(false)
  if (tab === "presets" && !browsed) setBrowsed(true)

  return (
    <Tabs
      value={tab}
      onValueChange={setChosen}
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex h-12 shrink-0 items-center justify-between border-b px-2.5">
        <EditorTabs label="Theme" tabs={TABS} />
        {action}
      </div>
      <TabsPanel value="customize" keepMounted data-values className={panel}>
        <ScrollArea shown={tab === "customize"}>
          <ColorSection />
          <BackgroundSection />
          <SecondColorSection />
          <CornersSection />
          <StatusSection />
          <ContrastSection />
        </ScrollArea>
      </TabsPanel>
      <TabsPanel value="presets" keepMounted className={panel}>
        {browsed && (
          <>
            <PresetSearch value={search} onChange={setSearch} />
            <ScrollArea shown={tab === "presets"} className="px-5 pt-1 pb-5">
              <PresetTiles search={search} />
            </ScrollArea>
          </>
        )}
      </TabsPanel>
    </Tabs>
  )
}

/** Remembers its place itself, since not every browser does for hidden content. */
function ScrollArea({
  shown,
  className,
  children,
}: {
  shown: boolean
  className?: string
  children: React.ReactNode
}) {
  const area = useRef<HTMLDivElement>(null)
  const place = useRef(0)

  useLayoutEffect(() => {
    // Even setting it to 0 makes the browser lay out the whole page at once.
    if (shown && area.current && place.current > 0) {
      area.current.scrollTop = place.current
    }
  }, [shown])

  return (
    <div
      ref={area}
      onScroll={({ currentTarget }) => {
        if (shown) place.current = currentTarget.scrollTop
      }}
      className={cn(
        "relative min-h-0 flex-1 scrollbar-thin overflow-y-auto",
        className
      )}
    >
      {children}
    </div>
  )
}

const panel = "flex min-h-0 flex-1 flex-col outline-none"
