"use client"

import { useTheme } from "next-themes"
import { useEffect, useRef } from "react"

import { GLYPHS, drawGlyphSheet, type Cell, type Ink } from "@/lib/glyph-sheet"
import { useSiteQuery } from "@/lib/theme-store"

const WORD = ["design", "rift"] as const
/** Left of the cut, right of it, and wherever the letters are stirred. */
const INKS: Ink[] = [
  ["--foreground", 0.9],
  ["--primary", 1],
  ["--highlight", 1],
]
/** The cut of the logo parts the two words: 40 degrees, with a thin gap. */
const SLANT = Math.tan((40 * Math.PI) / 180)

const REACH = 150
const TWIST = 1.5
const RIPPLE_MS = 1500

/** One character of the word, at rest. */
interface Mark {
  x: number
  y: number
  /** 0 to 1, how much of its cell the letter covers. */
  weight: number
  ink: number
}

/**
 * The name in thousands of characters, floating like ink on water: they swirl
 * around the pointer, and a press sends a ripple through them. The canvas only
 * draws while something moves.
 */
export function AsciiWordmark({ className }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const query = useSiteQuery()
  const { resolvedTheme } = useTheme()

  useEffect(() => {
    const element = canvas.current!
    const context = element.getContext("2d")!
    const scale = Math.min(devicePixelRatio, 2)
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches

    let cell: Cell = { width: 8, height: 12 }
    let marks: Mark[] = []
    let sheet: HTMLCanvasElement
    let frame = 0
    // The swirl trails the pointer a little, as if through water.
    const pointer = { x: 0, y: 0, inside: false }
    const swirl = { x: 0, y: 0, strength: 0 }
    let ripples: { x: number; y: number; start: number }[] = []

    const build = () => {
      const { width, height } = element.getBoundingClientRect()
      if (!width || !height) return
      element.width = width * scale
      element.height = height * scale
      const across = Math.min(9, Math.max(4, width / 170))
      cell = { width: across, height: across * 1.55 }
      sheet = drawGlyphSheet(INKS, cell, scale)
      marks = readWord(width, height, cell)
      wake()
    }

    const draw = (now: number) => {
      const { width, height } = element
      context.setTransform(1, 0, 0, 1, 0, 0)
      context.clearRect(0, 0, width, height)
      context.setTransform(scale, 0, 0, scale, 0, 0)

      swirl.x += (pointer.x - swirl.x) * 0.16
      swirl.y += (pointer.y - swirl.y) * 0.16
      swirl.strength += ((pointer.inside ? 1 : 0) - swirl.strength) * 0.09
      ripples = ripples.filter(({ start }) => now - start < RIPPLE_MS)

      const [glyphWidth, glyphHeight] = [
        sheet.width / GLYPHS.length,
        sheet.height / INKS.length,
      ]
      for (const mark of marks) {
        let { x, y } = mark
        let stirred = 0

        const dx = x - swirl.x
        const dy = y - swirl.y
        const near =
          swirl.strength * Math.exp(-(dx * dx + dy * dy) / (REACH * REACH))
        if (near > 0.004) {
          const turn = near * TWIST
          const [sin, cos] = [Math.sin(turn), Math.cos(turn)]
          x = swirl.x + dx * cos - dy * sin
          y = swirl.y + dx * sin + dy * cos
          stirred = near
        }
        for (const ripple of ripples) {
          const age = Math.max(0, now - ripple.start) / RIPPLE_MS
          const [rx, ry] = [x - ripple.x, y - ripple.y]
          const distance = Math.hypot(rx, ry) || 1
          const behind = (distance - age * 900) / 90
          const push = Math.exp(-behind * behind) * (1 - age)
          x += (rx / distance) * push * 26
          y += (ry / distance) * push * 26
          stirred = Math.max(stirred, push)
        }

        const glyph = Math.round(
          mark.weight * (1 - 0.55 * stirred) * (GLYPHS.length - 1)
        )
        context.drawImage(
          sheet,
          glyph * glyphWidth,
          (stirred > 0.45 ? 2 : mark.ink) * glyphHeight,
          glyphWidth,
          glyphHeight,
          x - cell.width / 2,
          y - cell.height / 2,
          cell.width,
          cell.height
        )
      }

      const settled =
        ripples.length === 0 &&
        Math.hypot(pointer.x - swirl.x, pointer.y - swirl.y) < 0.3 &&
        Math.abs((pointer.inside ? 1 : 0) - swirl.strength) < 0.004
      frame = settled ? 0 : requestAnimationFrame(draw)
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw)
    }

    const follow = ({ clientX, clientY, pointerType }: PointerEvent) => {
      if (calm || pointerType === "touch") return
      const { left, top } = element.getBoundingClientRect()
      pointer.x = clientX - left
      pointer.y = clientY - top
      if (!pointer.inside && swirl.strength < 0.02) {
        swirl.x = pointer.x
        swirl.y = pointer.y
      }
      pointer.inside = true
      wake()
    }
    const leave = () => {
      pointer.inside = false
      wake()
    }
    const press = ({ clientX, clientY }: PointerEvent) => {
      if (calm) return
      const { left, top } = element.getBoundingClientRect()
      ripples = [
        ...ripples.slice(-3),
        { x: clientX - left, y: clientY - top, start: performance.now() },
      ]
      wake()
    }

    element.addEventListener("pointermove", follow)
    element.addEventListener("pointerleave", leave)
    element.addEventListener("pointerdown", press)
    const observer = new ResizeObserver(build)
    observer.observe(element)
    // The first drawing may still use the fallback font.
    void document.fonts
      .load('600 100px "Clash Grotesk"', WORD.join(""))
      .then(build)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      element.removeEventListener("pointermove", follow)
      element.removeEventListener("pointerleave", leave)
      element.removeEventListener("pointerdown", press)
    }
    // A new theme or mode means new inks.
  }, [query, resolvedTheme])

  return <canvas ref={canvas} aria-hidden className={className} />
}

/** Sets the name as large as fits, then reads which cells its letters cover. */
function readWord(width: number, height: number, cell: Cell): Mark[] {
  const columns = Math.floor(width / cell.width)
  const rows = Math.floor(height / cell.height)
  // Four by four samples per cell are plenty for edges at this size.
  const picture = document.createElement("canvas")
  picture.width = columns * 4
  picture.height = rows * 4
  const context = picture.getContext("2d", { willReadFrequently: true })!
  context.scale(picture.width / width, picture.height / height)
  const family = getComputedStyle(document.documentElement).getPropertyValue(
    "--font-sans"
  )
  const setFont = (size: number) => {
    context.font = `600 ${size}px "Clash Grotesk", ${family || "sans-serif"}`
  }
  // All measured at 100px, then scaled. The space leaves the cut some room.
  setFont(100)
  const [first, second] = WORD.map((word) => context.measureText(word))
  const space = 7
  const across = first.width + space + second.width
  const above = first.actualBoundingBoxAscent
  const lowercase = context.measureText("n").actualBoundingBoxAscent
  const factor = Math.min((width / across) * 0.97, (height / above) * 0.78)
  setFont(100 * factor)
  const left = (width - across * factor) / 2
  const baseline = above * factor + cell.height
  context.fillText(WORD[0], left, baseline)
  context.fillText(WORD[1], left + (first.width + space) * factor, baseline)
  // The cut crosses the middle of the space, halfway up the small letters.
  const cutX = left + (first.width + space / 2) * factor
  const cutY = baseline - (lowercase / 2) * factor

  const { data } = context.getImageData(0, 0, picture.width, picture.height)
  const marks: Mark[] = []
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      let covered = 0
      for (let i = 0; i < 16; i++) {
        const sx = column * 4 + (i % 4)
        const sy = row * 4 + (i >> 2)
        covered += data[(sy * picture.width + sx) * 4 + 3]
      }
      covered /= 16 * 255
      if (covered < 0.12) continue
      const x = (column + 0.5) * cell.width
      const y = (row + 0.5) * cell.height
      const beyondCut = x - cutX - (y - cutY) * SLANT
      const inSecond = x > cutX
      // Corners that reach across the cut fall away, so it stays clean.
      if ((inSecond ? beyondCut : -beyondCut) < cell.width) continue
      // A slow wave through the letters keeps large areas from looking flat.
      const wave = 0.5 + 0.5 * Math.sin(column * 0.35 + row * 0.8)
      marks.push({
        x,
        y,
        weight: covered * (0.62 + 0.38 * wave),
        ink: inSecond ? 1 : 0,
      })
    }
  }
  return marks
}
