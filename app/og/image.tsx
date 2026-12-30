import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { ImageResponse } from "next/og"
import { Children, cloneElement, isValidElement } from "react"

import type { Palette } from "@/components/graphics/film/stage"
import { Logo } from "@/components/logo"
import { themeVars } from "@/lib/engine/format"
import type { ThemeSpec } from "@/lib/engine/spec"
import { createTheme } from "@/lib/engine/theme"
import { OG_SIZE } from "@/lib/site"

import { paintHangar } from "./hangar"

/** Missing when scripts/fetch-fonts.mjs couldn't get it. Titles are in Geist then. */
const headlineFont = readFile(
  join(process.cwd(), "fonts/clash-grotesk-semibold.ttf")
).catch(() => undefined)

/**
 * The moon hangar in the colors of a theme, by day and at night, with a title. On
 * the image of a theme, the steps of its color stand above the title.
 */
export async function shareImage(
  spec: ThemeSpec,
  title: string,
  { eyebrow }: { eyebrow?: string } = {}
) {
  const theme = createTheme(spec)
  const { light, dark } = themeVars(theme, { format: "hex", scales: true })
  const palette = (dark: boolean, colors: Palette["colors"]) => ({
    dark,
    colors,
  })
  const [picture, words] = await Promise.all([
    paintHangar(palette(false, light), palette(true, dark), dark.background),
    lettering(title, dark, eyebrow),
  ])
  return picture
    .composite([{ input: words }])
    .jpeg({ quality: 86, progressive: true })
    .toBuffer()
}

async function lettering(
  title: string,
  colors: Record<string, string>,
  eyebrow?: string
) {
  const font = await headlineFont
  const response = new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        ...OG_SIZE,
        padding: "52px 54px 48px",
        color: colors.foreground,
      }}
    >
      {inlineSvg(<Logo />, { width: 190, height: 38 })}
      <div
        style={{ display: "flex", marginTop: "auto", marginBottom: 24, gap: 5 }}
      >
        {eyebrow ? (
          <div style={{ fontSize: 30, color: colors["primary-text"] }}>
            {eyebrow}
          </div>
        ) : (
          // Steps 1 and 2 are backgrounds and would vanish into the page.
          Array.from({ length: 10 }, (_, i) => (
            <div
              key={i}
              style={{
                width: 40,
                height: 40,
                backgroundColor: colors[`primary-${i + 3}`],
              }}
            />
          ))
        )}
      </div>
      <div
        style={{
          display: "flex",
          width: 570,
          fontSize: title.length > 11 ? 74 : 104,
          lineHeight: 0.98,
          letterSpacing: "-0.025em",
        }}
      >
        {title}
      </div>
    </div>,
    {
      ...OG_SIZE,
      ...(font && { fonts: [{ name: "Clash Grotesk", data: font }] }),
    }
  )
  return Buffer.from(await response.arrayBuffer())
}

/** The image renderer takes no components inside an <svg>, so unfold them first. */
function inlineSvg(node: React.ReactNode, size?: object): React.ReactNode {
  if (!isValidElement<React.PropsWithChildren>(node)) return node
  if (typeof node.type === "function") {
    const render = node.type as (props: object) => React.ReactNode
    return inlineSvg(render(node.props), size)
  }
  const children = Children.map(node.props.children, (child) =>
    inlineSvg(child)
  )
  return cloneElement(node, size, children)
}
