/**
 * Downloads Clash Grotesk, the headline font, before the site starts or builds.
 *
 * Its license lets anyone host it on their own site but not pass the file on,
 * so it can't be part of this public repository. Everyone gets their own copy
 * from Fontshare instead: https://www.fontshare.com/licenses/itf-ffl
 * Without it, headlines fall back to Geist and nothing else changes.
 */
import { existsSync } from "node:fs"
import { mkdir, writeFile } from "node:fs/promises"

const FONTS = [
  // Every weight in one file, for the website.
  { file: "../public/fonts/clash-grotesk.woff2", style: 1, type: "woff2" },
  // For share images. Their renderer reads neither woff2 nor variable fonts.
  { file: "../fonts/clash-grotesk-semibold.ttf", style: 600, type: "ttf" },
]

for (const { file, style, type } of FONTS) {
  const path = new URL(file, import.meta.url)
  if (existsSync(path)) continue
  try {
    const css = await get(
      `https://api.fontshare.com/v2/css?f[]=clash-grotesk@${style}`
    ).then((response) => response.text())
    const address = css.match(new RegExp(`url\\('(//[^']+\\.${type})'\\)`))?.[1]
    if (!address) throw new Error(`Fontshare lists no ${type} file`)
    const font = await get(`https:${address}`).then((r) => r.arrayBuffer())
    await mkdir(new URL(".", path), { recursive: true })
    await writeFile(path, new Uint8Array(font))
  } catch (error) {
    console.warn(`Headlines use Geist, Clash Grotesk is missing: ${error}`)
  }
}

async function get(address) {
  const response = await fetch(address, { signal: AbortSignal.timeout(15_000) })
  if (!response.ok) throw new Error(`${address} answered ${response.status}`)
  return response
}
