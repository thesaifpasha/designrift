"use client"

import { useEffect, useState } from "react"

import { FilmScreen, useFilm } from "@/components/graphics/film/screen"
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

const Ceramics = () => (
  <FilmScreen projector={useFilm("clay")} className="size-full" />
)
const Sweater = () => (
  <FilmScreen projector={useFilm("knit")} className="size-full" />
)

/**
 * How much of the wall each piece takes, from one column up to six. The sizes fit
 * together without a gap at every width, so none of them changes alone.
 */
const PIECES: { name: string; Piece: React.ComponentType; size: string }[] = [
  {
    name: "Lithograph",
    Piece: Zodiac,
    size: "row-span-4 @md:col-span-2 @md:row-span-5",
  },
  {
    name: "Ceramics in 3D",
    Piece: Ceramics,
    size: "row-span-3 @md:col-span-2 @min-[85rem]:row-span-4",
  },
  {
    name: "Your own artwork",
    Piece: Yours,
    size: "row-span-5 @md:row-span-6",
  },
  {
    name: "Photograph",
    Piece: Earthrise,
    size: "row-span-4 @md:row-span-3 @min-[85rem]:row-span-4",
  },
  {
    name: "A valley, day and night",
    Piece: Hills,
    size: "row-span-3 @md:col-span-2 @2xl:row-span-4 @min-[85rem]:row-span-3",
  },
  {
    name: "Map",
    Piece: CityMap,
    size: "row-span-4 @md:row-span-3 @min-[85rem]:row-span-4",
  },
  {
    name: "Woodcut",
    Piece: Rhinoceros,
    size: "row-span-3 @md:col-span-2 @md:row-span-4 @min-[85rem]:row-span-3",
  },
  {
    name: "Poster",
    Piece: Poster,
    size: "row-span-5 @md:row-span-4 @min-[85rem]:row-span-5",
  },
  {
    name: "Lottie animation",
    Piece: Parcel,
    size: "row-span-3 @md:row-span-4 @2xl:row-span-3 @min-[85rem]:row-span-4",
  },
  {
    name: "Wrapping paper",
    Piece: Pattern,
    size: "row-span-4 @md:row-span-3 @5xl:row-span-4",
  },
  {
    name: "Knitted sweater",
    Piece: Sweater,
    size: "row-span-3 @md:col-span-2 @2xl:col-span-3 @2xl:row-span-4 @5xl:col-span-2 @5xl:row-span-3",
  },
  { name: "Orders", Piece: Ring, size: "row-span-3" },
]

/** What a theme can color besides an app. Nothing here has a color of its own. */
export function GraphicsDemo({
  yours,
}: {
  /** Takes the place of the tool for your own artwork. */
  yours?: React.ReactNode
}) {
  return (
    <div className="@container h-full w-full overflow-hidden bg-background text-foreground">
      <div className="h-full overflow-y-auto pt-[var(--hero-inset,0px)] pb-[var(--dock,0px)]">
        <h2 className="sr-only">Graphics in the colors of the theme</h2>
        <div className="grid min-h-full grid-flow-dense auto-rows-[minmax(5.5rem,1fr)] gap-3 p-3 @md:grid-cols-2 @2xl:grid-cols-3 @5xl:grid-cols-4 @min-[85rem]:grid-cols-6">
          {PIECES.map(({ name, Piece, size }) => (
            <section
              key={name}
              aria-label={name}
              className={cn("overflow-hidden rounded-xl border", size)}
            >
              {(Piece === Yours && yours) || <Piece />}
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
