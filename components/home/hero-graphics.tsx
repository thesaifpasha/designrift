"use client"

import { ArrowRightIcon } from "lucide-react"
import Link from "next/link"
import { useEffect, useRef } from "react"

import { GraphicsDemo } from "@/components/demos/graphics"
import { Button } from "@/components/ui/button"

import { CutSide, type Side } from "./cut-side"

/** The wall of graphics, once for each side of the cut. */
export default function HeroGraphics({ sides }: { sides: Side[] }) {
  const first = useRef<HTMLDivElement>(null)

  // What moves by itself has to be at the same place on both sides.
  useEffect(() => {
    const animations = first.current!.parentElement!.getAnimations({
      subtree: true,
    })
    for (const animation of animations) {
      if (animation instanceof CSSAnimation) animation.startTime = 0
    }
  }, [sides.length])

  return sides.map((side) => (
    <CutSide
      key={side.id}
      side={side}
      ref={side.id === "chosen" ? first : undefined}
    >
      <GraphicsDemo yours={<YoursNext />} />
    </CutSide>
  ))
}

function YoursNext() {
  return (
    <div className="flex size-full flex-col justify-between gap-4 bg-primary p-5 text-primary-foreground">
      <p className="headline text-5xl leading-[0.95]">
        Yours
        <br />
        next
      </p>
      <div className="grid gap-3 text-sm">
        <p>
          Drop a photo, an SVG or a Lottie file in the editor. It gets the
          colors of your theme.
        </p>
        <Button
          className="w-fit bg-primary-foreground text-(--primary) hover:bg-primary-foreground/90 active:bg-primary-foreground/80"
          render={<Link href="/editor#graphics" />}
        >
          Try your file
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </div>
    </div>
  )
}
