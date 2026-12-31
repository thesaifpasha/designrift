"use client"

import { ShuffleIcon } from "lucide-react"
import { useId, useRef, useState } from "react"

import { LOGO_SHAPES, LogoGradient } from "@/components/logo"
import { originOf, type Origin } from "@/lib/theme-store"
import { cn } from "@/lib/utils"

/** var(--ease-in-out) and var(--ease-out), which element.animate() can't read. */
const TURN = "cubic-bezier(0.77, 0, 0.175, 1)"
const LAND = "cubic-bezier(0.34, 1.56, 0.64, 1)"

/**
 * The symbol of the logo as a button that changes the theme. Its pieces drift
 * apart along the cut under the pointer and close up while pressed. Then the
 * square turns half around, which lands it on itself, the half circle flips
 * like a coin and the dot hops.
 */
export function LogoButton({
  onPress,
  className,
}: {
  onPress: (origin: Origin) => void
  className?: string
}) {
  const lower = useRef<SVGPathElement>(null)
  const upper = useRef<SVGPathElement>(null)
  const square = useRef<SVGGElement>(null)
  const halfCircle = useRef<SVGPathElement>(null)
  const halfDot = useRef<SVGPathElement>(null)
  const gradient = useId()
  const [discovered, setDiscovered] = useState(false)

  const whirl = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const parts = [square, lower, upper, halfCircle, halfDot]
    // A second click starts over at once instead of waiting for the first.
    for (const { current } of parts) {
      current!.getAnimations().forEach((animation) => {
        if (!(animation instanceof CSSTransition)) animation.cancel()
      })
    }
    // The theme has changed by now, so the pieces show its colors in passing.
    const inks = (color: string) => ["currentColor", color, "currentColor"]
    square.current!.animate(
      { transform: ["rotate(0deg)", "rotate(180deg)"] },
      { duration: 620, easing: TURN }
    )
    lower.current!.animate(
      {
        transform: ["none", "translate(-3px, 2.5px)", "none"],
        fill: inks("var(--primary)"),
      },
      { duration: 620, easing: "ease-in-out" }
    )
    upper.current!.animate(
      {
        transform: ["none", "translate(3px, -2.5px)", "none"],
        fill: inks("var(--primary)"),
      },
      { duration: 620, easing: "ease-in-out" }
    )
    halfCircle.current!.animate(
      { transform: ["scaleX(1)", "scaleX(-1)", "scaleX(1)"] },
      { duration: 560, delay: 60, easing: "ease-in-out" }
    )
    halfDot.current!.animate(
      [
        { transform: "none", easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
        { transform: "translateY(-9px) rotate(180deg)", easing: LAND },
        { transform: "translateY(0) rotate(360deg)" },
      ],
      { duration: 640, delay: 80 }
    )
  }

  return (
    <button
      type="button"
      aria-label="Try a random theme"
      onClick={({ currentTarget }) => {
        setDiscovered(true)
        onPress(originOf(currentTarget))
        whirl()
      }}
      className={cn(
        "group/logo relative shrink-0 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring",
        !discovered && "hint-shuffle",
        className
      )}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden
        className="size-full overflow-visible *:[transform-box:fill-box]"
      >
        <g ref={square} className="origin-center">
          <path
            ref={lower}
            d={LOGO_SHAPES.triangles[0]}
            fill="currentColor"
            className={cn(
              piece,
              "[--apart:-1.7px_1.4px] [--tight:0.7px_-0.6px]"
            )}
          />
          <path
            ref={upper}
            d={LOGO_SHAPES.triangles[1]}
            fill="currentColor"
            className={cn(
              piece,
              "[--apart:1.7px_-1.4px] [--tight:-0.7px_0.6px]"
            )}
          />
        </g>
        <path
          ref={halfCircle}
          d={LOGO_SHAPES.halfCircle}
          fill={`url(#${gradient})`}
          className={cn(
            piece,
            "origin-left [--apart:2.4px_0] [--tight:-1.4px_0]"
          )}
        />
        <path
          ref={halfDot}
          d={LOGO_SHAPES.halfDot}
          fill="currentColor"
          className={cn(
            piece,
            "origin-center [--apart:2.4px_1.6px] [--tight:-1.4px_-1px]"
          )}
        />
        <LogoGradient id={gradient} />
      </svg>
      {/* Plain CSS. The real tooltips would add 45 KB to every page. */}
      <span
        aria-hidden
        className="pointer-events-none absolute top-full -left-1 z-50 mt-5 flex w-max origin-top-left items-center gap-1.5 rounded-md bg-invert px-2.5 py-1.5 text-xs font-medium text-invert-foreground opacity-0 transition-opacity duration-150 ease-out group-hover/logo:opacity-100 group-focus-visible/logo:opacity-100 group-active/logo:opacity-0 before:absolute before:-top-1 before:left-3.5 before:size-2 before:rotate-45 before:bg-invert motion-reduce:transition-none"
      >
        <ShuffleIcon className="size-3.5" />
        Shuffle colors
      </span>
    </button>
  )
}

/** Apart under the pointer, squeezed together while pressed. */
const piece =
  "transition-[translate] duration-250 ease-out motion-safe:group-hover/logo:[translate:var(--apart)] motion-safe:group-active/logo:[translate:var(--tight)] motion-safe:group-active/logo:duration-100"
