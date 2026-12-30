import { whenIdle } from "@/lib/when-idle"

import { compiled } from "./gl"
import { readPalette } from "./projector"
import type { Reel } from "./reel"

interface Entry {
  slug: string
  name: string
  /** Who made it, if it wasn't us. */
  credit?: string
  /** Gives a new one each time, so that two players never disturb each other. */
  open: () => Promise<Reel>
}

/** Every technique we have. Each one loads when somebody is about to see it. */
export const REELS: Entry[] = [
  {
    slug: "animation",
    name: "Animation",
    open: () => import("./scenes").then(({ animation }) => animation),
  },
  {
    slug: "oil",
    name: "Oil paint",
    credit: "Vincent van Gogh, 1889",
    open: () => import("./oil/reel").then(({ open }) => open()),
  },
  {
    slug: "pixel",
    name: "Pixel art",
    open: () => import("./pixel/reel").then(({ open }) => open()),
  },
  {
    slug: "clay",
    name: "3D",
    open: () => import("./clay/reel").then(({ open }) => open()),
  },
  {
    slug: "print",
    name: "Woodblock",
    credit: "Katsushika Hokusai, 1831",
    open: () => import("./print/reel").then(({ open }) => open()),
  },
  {
    slug: "footage",
    name: "Footage",
    credit: "NOAA Ocean Exploration, 2016",
    open: () => import("./footage/reel").then(({ open }) => open()),
  },
  {
    slug: "knit",
    name: "Knitting",
    open: () => import("./knit/reel").then(({ open }) => open()),
  },
  {
    slug: "photo",
    name: "Pop art",
    credit: "Eadweard Muybridge, 1887",
    open: () => import("./photo/reel").then(({ open }) => open()),
  },
  {
    slug: "marble",
    name: "Marbling",
    open: () => import("./marble/reel").then(({ open }) => open()),
  },
]

let last: Promise<unknown> = Promise.resolve()

/**
 * Gives a film that can start at once, without holding up the one that plays. One
 * after the other, because nine at once would stall a phone.
 */
export function openReel(slug: string) {
  const { open } = REELS.find((entry) => entry.slug === slug)!
  const opened = last.then(idle).then(open).then(rehearse)
  last = opened.catch(() => undefined)
  return opened
}

const idle = () => new Promise<void>(whenIdle)

/**
 * The first picture takes the longest, because everything travels to the graphics
 * card. So it is drawn where nobody sees it.
 */
async function rehearse(reel: Reel) {
  await compiled()
  await idle()
  const [width, height] = [32, 18]
  const canvas = document.createElement("canvas")
  const ctx = Object.assign(canvas, { width, height }).getContext("2d")!
  reel.draw({ ctx, width, height, palette: readPalette(document.body) }, 0)
  return reel
}
