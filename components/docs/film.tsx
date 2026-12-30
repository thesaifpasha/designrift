"use client"

import { FilmScreen, useAllFilms } from "@/components/graphics/film/screen"

export default function Film() {
  const { projector } = useAllFilms()
  return <FilmScreen projector={projector} className="size-full" />
}
