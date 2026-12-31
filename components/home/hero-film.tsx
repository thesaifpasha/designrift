"use client"

import { createPortal } from "react-dom"

import { FilmScreen, useAllFilms } from "@/components/graphics/film/screen"

import { CutSide, type Side } from "./cut-side"
import { FilmBar } from "./film-bar"

/** The films on both sides of the cut, always at the same moment. */
export default function HeroFilm({
  sides,
  controls,
}: {
  sides: Side[]
  controls: HTMLDivElement
}) {
  const films = useAllFilms()

  return (
    <>
      {sides.map((side) => (
        <CutSide key={side.id} side={side}>
          <FilmScreen projector={films.projector} className="size-full" />
        </CutSide>
      ))}
      {createPortal(<FilmBar films={films} />, controls)}
    </>
  )
}
