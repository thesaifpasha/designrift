import { cacheLife } from "next/cache"

import { DEFAULT_THEME } from "@/lib/site-theme"

import { OG_SIZE, themeImage } from "./og/image"

export const alt =
  "designrift: one color in, a whole world out. A palette shown in light and dark, divided by a slanted cut."
export const size = OG_SIZE
export const contentType = "image/png"

export default async function Image() {
  return new Response(await draw(), {
    headers: { "Content-Type": contentType },
  })
}

async function draw() {
  "use cache"
  cacheLife("max")
  const image = await themeImage(
    DEFAULT_THEME,
    "One color in, a whole world out"
  )
  return image.arrayBuffer()
}
