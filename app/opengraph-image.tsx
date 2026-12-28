import { DEFAULT_THEME } from "@/lib/site-theme"

import { OG_SIZE, themeImage } from "./og/image"

export const alt =
  "DesignRift: one color in, a whole theme out. A palette shown in light and dark, divided by a slanted cut."
export const size = OG_SIZE
export const contentType = "image/png"

export default function Image() {
  return themeImage(DEFAULT_THEME, "One color in, a whole theme out")
}
