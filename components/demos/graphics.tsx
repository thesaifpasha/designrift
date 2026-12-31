"use client"

import { useEffect, useState } from "react"

import { Hills } from "@/components/graphics/hills"
import { Lottie } from "@/components/graphics/lottie"
import { CityMap } from "@/components/graphics/map"
import { Pattern } from "@/components/graphics/pattern"
import { Earthrise, Rhinoceros, Zodiac } from "@/components/graphics/plates"
import { Poster } from "@/components/graphics/prints"
import { Ring } from "@/components/graphics/ring"
import { Yours } from "@/components/graphics/yours"
import { cn } from "@/lib/utils"

/** An ordinary Lottie file. Everything about its colors happens outside of it. */
function Parcel() {
  const [file, setFile] = useState<object>()
  useEffect(() => {
    void import("@/components/graphics/parcel.json").then((module) =>
      setFile(module.default)
    )
  }, [])
  return (
    <Lottie
      file={file}
      poster={112}
      className="size-full bg-primary-3 p-[6%]"
    />
  )
}

/** Sixteen cells fill either two or four columns, with room for the upload tool. */
const PIECES = [
  {
    name: "Lithograph",
    Piece: Zodiac,
    size: "@md:col-span-2 @md:row-span-2",
  },
  {
    name: "Your own artwork",
    Piece: Yours,
    size: "row-span-2",
  },
  {
    name: "Photograph",
    Piece: Earthrise,
  },
  {
    name: "A valley, day and night",
    Piece: Hills,
    size: "@md:col-span-2",
  },
  {
    name: "Map",
    Piece: CityMap,
  },
  {
    name: "Woodcut",
    Piece: Rhinoceros,
    size: "@md:col-span-2",
  },
  {
    name: "Poster",
    Piece: Poster,
  },
  {
    name: "Lottie animation",
    Piece: Parcel,
  },
  {
    name: "Wrapping paper",
    Piece: Pattern,
  },
  { name: "Orders", Piece: Ring },
]

/** What a theme can color besides an app. Nothing here has a color of its own. */
export function GraphicsDemo() {
  return (
    <div className="@container h-full w-full overflow-y-auto bg-background text-foreground">
      <h2 className="sr-only">Graphics in the colors of the theme</h2>
      <div className="grid min-h-full grid-flow-dense auto-rows-[clamp(16rem,26cqw,26rem)] gap-3 p-3 @md:grid-cols-2 @5xl:grid-cols-4">
        {PIECES.map(({ name, Piece, size }) => (
          <section
            key={name}
            aria-label={name}
            className={cn("overflow-hidden rounded-xl border", size)}
          >
            <Piece />
          </section>
        ))}
      </div>
    </div>
  )
}
