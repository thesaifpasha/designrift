"use client"

import { ArrowRightIcon } from "lucide-react"
import Link from "next/link"

import { Hills } from "@/components/graphics/hills"
import { Earthrise, Zodiac } from "@/components/graphics/plates"
import { Poster } from "@/components/graphics/prints"
import { Button } from "@/components/ui/button"

import { CutSide, type Side } from "./cut-side"

/** The homepage shows one composition. The full gallery lives in the editor. */
export default function HeroGraphics({ sides }: { sides: Side[] }) {
  return sides.map((side) => (
    <CutSide key={side.id} side={side}>
      <div className="grid size-full grid-cols-2 grid-rows-[3fr_2fr] gap-2 bg-background px-2 pt-[calc(var(--hero-inset)+0.5rem)] pb-[calc(var(--dock)+0.5rem)] text-foreground *:overflow-clip *:rounded-xl *:border sm:grid-cols-4 sm:grid-rows-2 sm:gap-3 sm:px-4">
        <div className="col-span-2 sm:row-span-2">
          <Zodiac />
        </div>
        <div className="relative col-span-2">
          <Hills />
          <Button
            className="absolute right-2 bottom-2"
            render={<Link href="/editor#graphics" />}
          >
            Try your file
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </div>
        <div className="max-sm:hidden">
          <Earthrise className="mask-[center_36%]" />
        </div>
        <div className="max-sm:hidden">
          <Poster />
        </div>
      </div>
    </CutSide>
  ))
}
