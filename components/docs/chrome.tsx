"use client"

import Link from "next/link"

import { LogoWord } from "@/components/logo"
import { LogoButton } from "@/components/site/logo-button"
import { ModeToggle } from "@/components/site/mode-toggle"
import { applyRandomPreset } from "@/lib/theme-store"
import { cn } from "@/lib/utils"

/** The logo as in the header of the site: the mark plays, the name leads home. */
export function DocsLogo({ className }: { className?: string }) {
  return (
    <div className={cn(className, "gap-1")}>
      <LogoButton onPress={applyRandomPreset} className="size-7" />
      <Link
        href="/"
        aria-label="DesignRift home"
        className="rounded-sm px-1 transition-opacity duration-150 outline-none hover:opacity-65 focus-visible:ring-3 focus-visible:ring-ring"
      >
        <LogoWord className="h-7" />
      </Link>
    </div>
  )
}

export function DocsModeToggle({ className }: { className?: string }) {
  return (
    <div className={className}>
      <ModeToggle />
    </div>
  )
}
