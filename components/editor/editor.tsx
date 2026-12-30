"use client"

import { Tabs } from "@ui-sdk/react/tabs"
import Link from "next/link"
import { useLayoutEffect, useState } from "react"

import { DEMOS } from "@/components/demos"
import { LogoMark, LogoWord } from "@/components/logo"
import { LogoButton } from "@/components/site/logo-button"
import { cn } from "@/lib/utils"

import { ControlPanel } from "./control-panel"
import { EditorProvider, useEditor } from "./editor-provider"
import { EditorTabs } from "./editor-tab"
import { HistoryButtons, ShuffleButton } from "./history-buttons"
import { PhoneBar } from "./phone-bar"
import { Preview } from "./preview"
import { useHash } from "./use-hash-link"
import { UseThemeDialog } from "./use-theme-dialog"
import { ViewSwitch } from "./view-switch"
import { NARROW, WakeOnWidth, WIDE } from "./wake-on-width"

export function Editor(
  props: Omit<React.ComponentProps<typeof EditorProvider>, "children">
) {
  const [split, setSplit] = useState(false)
  const [visit, setVisit] = useState(0)
  const [demo, setDemo] = useState(DEMOS[0].id)
  // A link such as /editor#video opens that demo.
  const hash = useHash()
  const [followed, setFollowed] = useState("")
  if (hash !== followed) {
    setFollowed(hash)
    if (DEMOS.some(({ id }) => id === hash)) setDemo(hash)
  }

  // Next.js only hides the editor when somebody leaves. Starting over then
  // closes every menu and dialog. The theme and its history live further up.
  useLayoutEffect(
    () => () => {
      setVisit((now) => now + 1)
      setSplit(false)
      setDemo(DEMOS[0].id)
      setFollowed("")
    },
    []
  )

  return (
    <EditorProvider {...props}>
      <Tabs
        key={visit}
        value={demo}
        onValueChange={(value) => {
          setDemo(String(value))
          // The address follows, so it can be shared and survives a reload.
          const { pathname, search } = window.location
          const end = value === DEMOS[0].id ? "" : `#${value}`
          window.history.replaceState(null, "", pathname + search + end)
        }}
        className="relative flex h-dvh flex-col overflow-hidden"
      >
        <header className="flex shrink-0 flex-wrap items-center border-b bg-card text-card-foreground lg:h-14 lg:flex-nowrap">
          <h1 className="sr-only">shadcn theme generator</h1>
          <div className="flex h-14 items-center pl-4 lg:w-80 lg:shrink-0 lg:border-r lg:pr-3 lg:pl-5">
            <EditorLogo />
            <HistoryButtons />
            <ShuffleButton className="max-lg:hidden" />
          </div>
          <div className="order-last no-scrollbar h-11 w-full min-w-0 scroll-fade-x overflow-x-auto max-lg:border-t lg:order-none lg:h-full lg:w-auto lg:flex-1">
            <EditorTabs
              label="Demo"
              tabs={DEMOS}
              className="gap-0.5 px-2 lg:px-3"
            />
          </div>
          <div className="ml-auto flex h-14 shrink-0 items-center gap-2 pr-3 lg:gap-3 lg:pr-4">
            <ViewSwitch split={split} onSplitChange={setSplit} />
            <UseThemeDialog demo={demo} />
          </div>
        </header>
        <div className="flex min-h-0 flex-1">
          <aside
            aria-label="Theme controls"
            className="flex w-80 shrink-0 flex-col border-r bg-card text-card-foreground max-lg:hidden"
          >
            <WakeOnWidth media={WIDE}>
              <ControlPanel />
            </WakeOnWidth>
          </aside>
          <main className="flex min-w-0 flex-1 flex-col">
            <Preview split={split} />
          </main>
        </div>
        <WakeOnWidth media={NARROW}>
          <PhoneBar />
        </WakeOnWidth>
      </Tabs>
    </EditorProvider>
  )
}

/**
 * The symbol shuffles, the name leads home. Phones have no room for the name,
 * and their shuffle button is always in reach, so there the symbol leads home.
 */
function EditorLogo() {
  const { shuffle } = useEditor()
  const link =
    "rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring"
  return (
    <>
      <Link
        href="/"
        aria-label="designrift home"
        className={cn(link, "mr-2 press lg:hidden")}
      >
        <LogoMark className="size-6" />
      </Link>
      <LogoButton onPress={shuffle} className="size-6 max-lg:hidden" />
      <Link
        href="/"
        aria-label="designrift home"
        className={cn(
          link,
          "mr-auto ml-1 px-1 transition-opacity duration-150 hover:opacity-65 max-lg:hidden"
        )}
      >
        <LogoWord className="h-6" />
      </Link>
    </>
  )
}
