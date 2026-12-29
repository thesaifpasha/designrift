"use client"

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHandle,
  DrawerTitle,
  DrawerTrigger,
  DrawerBackdrop,
  DrawerClose,
} from "@ui-sdk/react/drawer"
import { SlidersHorizontalIcon, XIcon } from "lucide-react"
import { useState, useSyncExternalStore } from "react"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"
import { growing } from "@/lib/feel"

import { StrengthPicker } from "./background-section"
import { BrandColorPicker, SuggestedColors } from "./color-section"
import { ControlPanel } from "./control-panel"
import { useEditor } from "./editor-provider"
import { ShuffleButton } from "./history-buttons"
import { usePresetsLink } from "./use-presets-link"

/** At half height the preview above stays visible and usable. */
const HALF = 0.55

/** Where Tailwind's `lg:hidden` still shows this bar. */
const NARROW = "(width < 64rem)"

/** Below 1024px: the quick controls, and a drawer with the full panel. */
export function PhoneBar() {
  const { spec } = useEditor()
  const linked = usePresetsLink()
  const visible = useSyncExternalStore(
    onWidthChange,
    () => window.matchMedia(NARROW).matches,
    () => false
  )
  const [open, setOpen] = useState<boolean | null>(null)

  return (
    <div
      role="toolbar"
      aria-label="Theme controls"
      className="flex shrink-0 items-center gap-2 border-t bg-card px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] text-card-foreground lg:hidden"
    >
      <Popover>
        <PopoverTrigger
          data-values
          aria-label={`Color, ${spec.color}`}
          style={{ backgroundColor: spec.color }}
          className="size-11 shrink-0 press rounded-md border outline-none focus-visible:ring-3 focus-visible:ring-ring"
        />
        <PopoverContent
          side="top"
          align="start"
          sideOffset={12}
          className={cn(growing, "w-[min(24rem,100vw-1.5rem)]")}
        >
          <BrandColorPicker />
          <SuggestedColors />
        </PopoverContent>
      </Popover>
      <StrengthPicker compact />
      <ShuffleButton variant="outline" className="size-11" />
      <Drawer
        open={open ?? (linked && visible)}
        onOpenChange={setOpen}
        snapPoints={[HALF, 1]}
        modalAbove={HALF}
      >
        <DrawerTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              aria-label="All controls"
              className="size-11"
            />
          }
        >
          <SlidersHorizontalIcon />
        </DrawerTrigger>
        <DrawerBackdrop className="bg-foreground/20 dark:bg-background/70" />
        <DrawerContent className="flex h-[calc(100dvh-3.5rem)] flex-col rounded-t-xl border border-b-0 bg-card text-card-foreground outline-none">
          <DrawerHandle
            aria-label="Resize"
            className="mx-auto mt-2 h-5 w-16 rounded-md outline-none after:mx-auto after:block after:h-1 after:w-10 after:rounded-full after:bg-border-hover after:transition-[scale] after:duration-150 after:ease-out focus-visible:ring-3 focus-visible:ring-ring active:after:scale-x-125 motion-reduce:active:after:scale-100"
          />
          <DrawerTitle className="sr-only">Theme</DrawerTitle>
          <DrawerDescription className="sr-only">
            Every control of the theme you are editing.
          </DrawerDescription>
          <ControlPanel
            action={
              <DrawerClose
                render={
                  <Button variant="ghost" size="icon" aria-label="Close" />
                }
              >
                <XIcon />
              </DrawerClose>
            }
          />
        </DrawerContent>
      </Drawer>
    </div>
  )
}

function onWidthChange(notify: () => void) {
  const query = window.matchMedia(NARROW)
  query.addEventListener("change", notify)
  return () => query.removeEventListener("change", notify)
}
