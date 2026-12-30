import { createTexture, type Texture } from "../../film/gl"

/**
 * The pass was rendered once, in gray, with one picture for every light. Up to four
 * of them lie side by side in a file and become the channels of one texture, so a
 * single read gets four lights.
 */
async function loadPlates(url: URL, columns: number, rows: number) {
  const file = await (await fetch(url)).blob()
  const sheet = await createImageBitmap(file, { colorSpaceConversion: "none" })
  const [width, height] = [sheet.width / columns, sheet.height / rows]
  const canvas = new OffscreenCanvas(sheet.width, sheet.height)
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!
  ctx.drawImage(sheet, 0, 0)
  const gray = ctx.getImageData(0, 0, sheet.width, sheet.height).data
  sheet.close()
  const packed = new ImageData(width, height)
  packed.data.fill(255)
  for (let cell = 0; cell < columns * rows; cell++) {
    const left = (cell % columns) * width
    const top = Math.floor(cell / columns) * height
    for (let y = 0; y < height; y++) {
      let from = ((top + y) * width * columns + left) * 4
      let to = y * width * 4 + cell
      for (let x = 0; x < width; x++, from += 4, to += 4) {
        packed.data[to] = gray[from]
      }
    }
  }
  return createTexture(packed)
}

export interface Plates {
  /** The place lit by moon, sky, the fire in the ribs and the braziers. */
  far: Texture
  /** The place lit by a spell, what it covers of the sky, nearness, drifting snow. */
  near: Texture
  /** The skeleton lit by moon, sky and its own fire. */
  bones: Texture
  /** The skeleton lit by braziers and a spell, and its outline. */
  glow: Texture
}

let loading: Promise<Plates> | undefined

export const loadPass = () =>
  (loading ??= Promise.all([
    loadPlates(new URL("./far.avif", import.meta.url), 2, 2),
    loadPlates(new URL("./near.avif", import.meta.url), 2, 2),
    loadPlates(new URL("./bones.avif", import.meta.url), 3, 1),
    loadPlates(new URL("./glow.avif", import.meta.url), 3, 1),
  ]).then(([far, near, bones, glow]) => ({ far, near, bones, glow })))
