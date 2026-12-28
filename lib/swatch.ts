import type { ThemeSpec } from "./engine/spec"
import { createTheme } from "./engine/theme"
import type { TokenName } from "./engine/tokens"
import { markTokens } from "./mark-tokens"

/** A theme in miniature: enough color to recognize it, in light and dark. */
export interface Swatch {
  name: string
  spec: ThemeSpec
  /** CSS variables --swatch, --swatch-text, --swatch-line, --swatch-1 to 3, and its own --radius. */
  style: React.CSSProperties
}

/** Runs on the server, so pages can show many themes without shipping the math. */
export function createSwatch(name: string, spec: ThemeSpec): Swatch {
  const { light, dark } = createTheme(spec)
  const color = (token: TokenName) =>
    `light-dark(${light.tokens[token]}, ${dark.tokens[token]})`
  const [main, second, third] = markTokens(spec)
  return {
    name,
    spec,
    style: {
      "--radius": `${spec.radius}rem`,
      "--swatch": color("background"),
      "--swatch-text": color("foreground"),
      "--swatch-line": color("border"),
      "--swatch-1": color(main),
      "--swatch-2": color(second),
      "--swatch-3": color(third),
    } as React.CSSProperties,
  }
}
