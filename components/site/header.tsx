"use client"

import Link from "next/link"
import { useSelectedLayoutSegment } from "next/navigation"

import { LogoWord } from "@/components/logo"
import { Button } from "@/components/ui/button"
import { REPO } from "@/lib/site"
import { applyRandomPreset } from "@/lib/theme-store"
import { useOnScroll } from "@/lib/use-on-scroll"
import { cn } from "@/lib/utils"

import { GitHubIcon } from "./github-icon"
import { Glass } from "./glass"
import { LogoButton } from "./logo-button"
import { ModeToggle } from "./mode-toggle"

/** The homepage starts over artwork. Other pages need glass only on scroll. */
export function SiteHeader() {
  const home = useSelectedLayoutSegment() === null
  const floating = useOnScroll(isAwayFromTop)

  return (
    <header className="sticky top-0 z-40 mx-auto w-full max-w-7xl px-2 pt-2 sm:px-5">
      <div className="relative flex h-14 items-center gap-1 px-3 max-[22.5rem]:gap-0 max-[22.5rem]:px-1.5">
        <Glass
          className={cn(
            "-z-10 transition-[opacity,scale] duration-300 ease-out",
            !home && !floating && "scale-[0.985] opacity-0"
          )}
        />
        <LogoButton onPress={applyRandomPreset} className="size-7" />
        <Link
          href="/"
          aria-label="designrift home"
          className="mr-auto rounded-sm px-1 transition-opacity duration-150 outline-none hover:opacity-65 focus-visible:ring-3 focus-visible:ring-ring"
        >
          <LogoWord className="h-7" />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1">
          <Button variant="ghost" render={<Link href="/editor" />}>
            Editor
          </Button>
          <Button variant="ghost" render={<Link href="/docs" />}>
            Docs
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="designrift on GitHub"
            // Phones have no room for it. The footer has it as well.
            className="max-sm:hidden"
            render={<a href={`https://github.com/${REPO}`} />}
          >
            <GitHubIcon />
          </Button>
        </nav>
        <ModeToggle />
      </div>
    </header>
  )
}

const isAwayFromTop = () => window.scrollY > 16
