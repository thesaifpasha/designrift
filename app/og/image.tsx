import { readFile } from "node:fs/promises"
import { join } from "node:path"

import { ImageResponse } from "next/og"
import { Children, cloneElement, isValidElement } from "react"

import { Logo } from "@/components/logo"
import type { ThemeSpec } from "@/lib/engine/spec"
import { createTheme, type ThemeMode } from "@/lib/engine/theme"

export const OG_SIZE = { width: 1200, height: 630 }

/** The cut of the logo, 40 degrees. The gap starts below the title to leave it whole. */
const DARK_SIDE = "polygon(500px 0px, 1200px 0px, 1200px 630px, 1029px 630px)"
const GAP = "polygon(759px 330px, 778px 330px, 1031px 630px, 1012px 630px)"

/** Missing when scripts/fetch-fonts.mjs couldn't get it. Titles are in Geist then. */
const headlineFont = readFile(
  join(process.cwd(), "fonts/clash-grotesk-semibold.ttf")
).catch(() => undefined)

/** A theme as a picture: one layout in light and dark, divided by the cut of the logo. */
export async function themeImage(
  spec: ThemeSpec,
  title: string,
  init?: ConstructorParameters<typeof ImageResponse>[1]
) {
  const theme = createTheme(spec)
  const font = await headlineFont
  return new ImageResponse(
    <div style={{ display: "flex", ...OG_SIZE }}>
      <Half mode={theme.light} title={title} radius={spec.radius} />
      <Half
        mode={theme.dark}
        title={title}
        radius={spec.radius}
        clipPath={DARK_SIDE}
      />
      <div
        style={{
          position: "absolute",
          ...OG_SIZE,
          clipPath: GAP,
          backgroundColor: theme.light.tokens.background,
        }}
      />
    </div>,
    {
      ...OG_SIZE,
      ...(font && { fonts: [{ name: "Clash Grotesk", data: font }] }),
      ...init,
    }
  )
}

function Half({
  mode: { tokens, scales },
  title,
  radius,
  clipPath,
}: {
  mode: ThemeMode
  title: string
  radius: number
  clipPath?: string
}) {
  const charts = [
    tokens["chart-1"],
    tokens["chart-2"],
    tokens["chart-3"],
    tokens["chart-4"],
    tokens["chart-5"],
  ]
  const statuses = [tokens.success, tokens.warning, tokens.info]
  const corner = Math.min(radius * 28, 36)

  return (
    <div
      style={{
        position: "absolute",
        ...OG_SIZE,
        display: "flex",
        flexDirection: "column",
        padding: "64px 72px",
        color: tokens.foreground,
        backgroundColor: tokens.background,
        ...(clipPath && { clipPath }),
      }}
    >
      {inlineSvg(<Logo />, { width: 220, height: 44 })}
      <div
        style={{
          display: "flex",
          marginTop: "auto",
          marginBottom: 52,
          fontSize: title.length > 24 ? 74 : 112,
          lineHeight: 1.05,
          letterSpacing: "-0.02em",
        }}
      >
        {title}
      </div>
      {/* Steps 1 and 2 are backgrounds and would vanish into the page. */}
      <Swatches colors={scales.primary.slice(2)} height={132} corner={corner} />
      <div style={{ display: "flex", gap: 14, marginTop: 14 }}>
        <Swatches colors={scales.gray.slice(2)} height={76} corner={corner} />
        <Swatches
          colors={[...charts, ...statuses]}
          height={76}
          corner={corner}
        />
      </div>
    </div>
  )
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

function Swatches({
  colors,
  height,
  corner,
}: {
  colors: string[]
  height: number
  corner: number
}) {
  return (
    <div
      style={{
        display: "flex",
        flex: "1 1 0",
        height,
        maxHeight: height,
        borderRadius: corner,
        overflow: "hidden",
      }}
    >
      {colors.map((color, i) => (
        <div key={i} style={{ flex: "1 1 0", backgroundColor: color }} />
      ))}
    </div>
  )
}
