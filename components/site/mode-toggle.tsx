"use client"

import { MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"
import { flushSync } from "react-dom"

import { Button } from "@/components/ui/button"
import { reveal } from "@/lib/theme-store"
import { cn } from "@/lib/utils"

export function ModeToggle() {
  const { resolvedTheme, setTheme } = useTheme()

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Switch between light and dark"
      onClick={() => {
        const next = resolvedTheme === "dark" ? "light" : "dark"
        reveal(() => flushSync(() => setTheme(next)))
      }}
    >
      <span className="grid *:[grid-area:1/1]">
        <SunIcon
          className={cn(
            turning,
            "dark:scale-75 dark:-rotate-90 dark:opacity-0"
          )}
        />
        <MoonIcon
          className={cn(
            turning,
            "not-dark:scale-75 not-dark:rotate-90 not-dark:opacity-0"
          )}
        />
      </span>
    </Button>
  )
}

const turning =
  "transition-[scale,rotate,opacity] duration-250 ease-out motion-reduce:scale-100 motion-reduce:rotate-0"
