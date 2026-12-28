/** From quiet to loud. */
export const GLYPHS = [".", ":", "-", "=", "+", "/", "x", "X", "%", "#", "@"]

/** A color variable of the theme and how opaque it is. */
export type Ink = [color: string, opacity: number]

export interface Cell {
  width: number
  height: number
}

/**
 * Every glyph (columns) in every ink (rows), drawn once in the current theme.
 * Copying them onto a canvas is far cheaper than drawing text there.
 */
export function drawGlyphSheet(
  inks: Ink[],
  cell: Cell,
  /** Canvas pixels per CSS pixel. */
  scale: number
): HTMLCanvasElement {
  const width = Math.ceil(cell.width * scale)
  const height = Math.ceil(cell.height * scale)
  const sheet = document.createElement("canvas")
  sheet.width = width * GLYPHS.length
  sheet.height = height * inks.length

  const context = sheet.getContext("2d")!
  const styles = getComputedStyle(document.documentElement)
  context.font = `700 ${cell.height * 0.86 * scale}px ui-monospace, Menlo, Consolas, monospace`
  context.textAlign = "center"
  context.textBaseline = "middle"
  inks.forEach(([color, opacity], row) => {
    context.fillStyle = styles.getPropertyValue(color)
    context.globalAlpha = opacity
    GLYPHS.forEach((glyph, column) =>
      context.fillText(glyph, (column + 0.5) * width, (row + 0.5) * height)
    )
  })
  return sheet
}
