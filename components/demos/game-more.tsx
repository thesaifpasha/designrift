"use client"

import { ArrowDownIcon, ArrowUpIcon } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { cn } from "@/lib/utils"

type GameButton = React.ComponentType<React.ComponentProps<"button">>

/**
 * Says that there is more below a game, because people don't look for it. It goes
 * between the scene and a grid with one child for each name, and it stays in
 * sight: at the bottom edge at first, and at the top once somebody is down there.
 */
export function GameMore({
  names,
  Main,
  Item,
  className,
}: {
  /** What each child of the grid is, in their order. */
  names: string[]
  /** The buttons of this world. */
  Main: GameButton
  Item: GameButton
  className?: string
}) {
  const bar = useRef<HTMLElement>(null)
  const [isBelow, setBelow] = useState(false)
  useEffect(() => {
    const scene = bar.current?.previousElementSibling
    if (!scene) return
    const observer = new IntersectionObserver(
      ([{ intersectionRatio }]) => setBelow(intersectionRatio < 0.4),
      { threshold: 0.4 }
    )
    observer.observe(scene)
    return () => observer.disconnect()
  }, [])

  const grid = () => bar.current?.nextElementSibling
  return (
    <nav
      ref={bar}
      aria-label="The interface of the game"
      className={cn(
        "sticky top-0 bottom-0 z-20 flex h-14 items-center gap-2 bg-card px-3 text-card-foreground",
        className
      )}
    >
      <Main
        onClick={() =>
          scrollTo(isBelow ? bar.current?.previousElementSibling : grid())
        }
        className="shrink-0"
      >
        {isBelow ? "Back to the game" : `${names.length} more screens`}
        {isBelow ? (
          <ArrowUpIcon aria-hidden className="size-4" />
        ) : (
          <ArrowDownIcon
            aria-hidden
            className="size-4 animate-[nudge_1.4s_ease-in-out_infinite] motion-reduce:animate-none"
          />
        )}
      </Main>
      <ul className="no-scrollbar flex min-w-0 flex-1 scroll-fade-x items-center gap-1.5 overflow-x-auto">
        {names.map((name, index) => (
          <li key={name} className="shrink-0">
            <Item onClick={() => scrollTo(grid()?.children[index])}>
              {name}
            </Item>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function scrollTo(element: Element | null | undefined) {
  const isCalm = matchMedia("(prefers-reduced-motion: reduce)").matches
  element?.scrollIntoView({ behavior: isCalm ? "auto" : "smooth" })
}

/** The scene leaves room for the bar and for the first look at what is below. */
export const sceneHeight = "h-[calc(100cqh-9rem)] min-h-104"

/** Goes on the grid, so nothing hides behind the bar when it is scrolled to. */
export const belowBar = "scroll-mt-14 *:scroll-mt-17"
