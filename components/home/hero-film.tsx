"use client"

import { FilmScreen, useAllFilms } from "@/components/graphics/film/screen"

import { CutSide, type Side } from "./cut-side"
import { FilmBar } from "./film-bar"

/** The films on both sides of the cut, always at the same moment. */
export default function HeroFilm({ sides }: { sides: Side[] }) {
  const films = useAllFilms()

  return (
    <>
      {sides.map((side) => (
        <CutSide key={side.id} side={side}>
          <FilmScreen projector={films.projector} className="size-full" />
        </CutSide>
      ))}
      <FilmBar films={films} />
    </>
  )
}
