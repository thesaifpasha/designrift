import { THEME_PARAMS, ok, publicGet, readTheme, themeLinks } from "@/lib/api"
import { formatColor } from "@/lib/engine/format"
import { checkContrast, createTheme, type ThemeMode } from "@/lib/engine/theme"

/** One color in, a complete light and dark theme out, with how to install it. */
export const GET = publicGet(THEME_PARAMS, async (_request, params) => {
  const input = readTheme(params)
  if (input instanceof Response) return input

  const theme = createTheme(input.spec)
  const { minimum, passesAA } = checkContrast(theme)
  const colors = (values: Record<string, string>) =>
    Object.fromEntries(
      Object.entries(values).map(([name, hex]) => [
        name,
        formatColor(hex, input.format),
      ])
    )
  const scales = (mode: ThemeMode) =>
    Object.fromEntries(
      Object.entries(mode.scales).map(([name, scale]) => [
        name,
        (scale as string[]).map((hex) => formatColor(hex, input.format)),
      ])
    )

  return ok({
    name: input.name,
    spec: input.spec,
    ...themeLinks(input.query),
    contrast: { minimum, passesAA },
    adjustments: theme.adjustments,
    light: colors(theme.light.tokens),
    dark: colors(theme.dark.tokens),
    ...(input.scales && {
      scales: { light: scales(theme.light), dark: scales(theme.dark) },
    }),
  })
})
