import Color from "colorjs.io"

import { THEME_FILE, THEME_FILE_IMPORT } from "@/lib/commands"
import { SITE_URL } from "@/lib/site"

import { toOklch } from "./color"
import { specToParams } from "./spec"
import type { Theme, ThemeMode } from "./theme"
import { EXTRA_TOKENS, SHADCN_TOKENS } from "./tokens"

export const COLOR_FORMATS = ["oklch", "hex", "hsl"] as const

/** `hsl` writes bare channels, which is what shadcn/ui on Tailwind v3 expects. */
export type ColorFormat = (typeof COLOR_FORMATS)[number]

export interface FormatOptions {
  format?: ColorFormat
  /** Also emit the 12-step scales as --primary-1 to --primary-12, --gray-1 and so on. */
  scales?: boolean
}

export type CssRule = { [property: string]: string | CssRule }

/** What `npx shadcn add <url>` installs. */
export interface RegistryTheme {
  $schema: string
  name: string
  type: "registry:theme"
  title: string
  description: string
  cssVars: {
    theme: Record<string, string>
    light: Record<string, string>
    dark: Record<string, string>
  }
  css: CssRule
}

/**
 * Stock shadcn/ui grows every corner with --radius. Past about 1rem that turns
 * whatever is two lines tall into a pill: chat bubbles, choice cards, alerts.
 * These stop earlier. Buttons and fields (`md`) and badges (`4xl`) hold a
 * single line, so they may go all the way.
 */
const SURFACE_CORNERS: Record<string, string> = {
  "radius-lg": "min(var(--radius), 1rem)",
  "radius-xl": "min(calc(var(--radius) * 1.4), 1.25rem)",
  "radius-2xl": "min(calc(var(--radius) * 1.8), 1.375rem)",
  "radius-3xl": "min(calc(var(--radius) * 2.2), 1.375rem)",
}

/**
 * What `npx shadcn init` adds to a project's stylesheet: a Tailwind class for
 * each of its tokens and for the corner sizes. Pasted CSS has to bring its own.
 */
const SHADCN_CLASSES: Record<string, string> = {
  ...Object.fromEntries(
    SHADCN_TOKENS.map((name) => [`color-${name}`, `var(--${name})`])
  ),
  "radius-sm": "calc(var(--radius) * 0.6)",
  "radius-md": "calc(var(--radius) * 0.8)",
  "radius-4xl": "calc(var(--radius) * 2.6)",
}

/** Tokens whose `text-*` class should use a readable shade instead of the fill color. */
const TEXT_SHADES = ["primary", "success", "warning", "info"]

/**
 * Stock shadcn/ui fades a button to 80-90% opacity on hover and has no pressed
 * color. These rules give the same, unedited classes a real shade for both.
 */
const STATE_CLASSES: [className: string, token: string][] = [
  ["hover:bg-primary/80", "primary"],
  ["hover:bg-primary/90", "primary"],
  ["hover:bg-secondary/80", "secondary"],
  [
    "hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]",
    "secondary",
  ],
]

/** Makes scrollbars, date pickers and other browser controls follow the mode. */
export const COLOR_SCHEME = {
  ":root": { "color-scheme": "light" },
  ".dark": { "color-scheme": "dark" },
}

/** The theme as one CSS file that overrides whatever theme a project has. */
export function toCss(theme: Theme, options: FormatOptions = {}): string {
  const { light, dark, theme: tailwind } = themeVars(theme, options)
  const source = `${SITE_URL}/editor?${specToParams(theme.spec)}`
  const blocks = [
    `/*\n * DesignRift theme. Save it as ${THEME_FILE} next to your global stylesheet and\n * add this line below the other imports there: ${THEME_FILE_IMPORT}\n * Edit the theme at ${source}\n */`,
    // Doubled selectors beat the colors a project already has, so the file
    // works wherever it is imported or pasted.
    block(":root:root", { ...COLOR_SCHEME[":root"], ...prefixed(light) }),
    block(".dark.dark", { ...COLOR_SCHEME[".dark"], ...prefixed(dark) }),
  ]
  // Tailwind v3 has no @theme; its config maps the variables instead.
  if (options.format !== "hsl") {
    blocks.push(
      block("@theme inline", prefixed({ ...SHADCN_CLASSES, ...tailwind })),
      ...Object.entries(themeRules()).map(([selector, rule]) =>
        block(selector, rule as CssRule)
      )
    )
  }
  return `${blocks.join("\n\n")}\n`
}

export function toRegistryTheme(
  theme: Theme,
  name: string,
  options: FormatOptions = {}
): RegistryTheme {
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name,
    type: "registry:theme",
    title: name,
    description: `Light and dark shadcn/ui theme built from ${theme.spec.color} by DesignRift.`,
    cssVars: themeVars(theme, options),
    css: { ...COLOR_SCHEME, ...themeRules() },
  }
}

/** Just the variables, for a <style> element that repaints a page already set up. */
export function toRuntimeCss(theme: Theme): string {
  const { light, dark } = themeVars(theme, { format: "hex", scales: true })
  return [
    block(':root, [data-mode="light"]', prefixed(light)),
    block('.dark, [data-mode="dark"]', prefixed(dark)),
  ].join("\n")
}

export function formatColor(hex: string, format: ColorFormat): string {
  if (format === "hex") return hex
  if (format === "oklch") {
    const { l, c, h } = toOklch(hex)
    return `oklch(${round(l, 4)} ${round(c, 5)} ${round(h, 2)})`
  }
  const [h, s, l] = new Color(hex).to("hsl").coords
  return `${round(h || 0, 1)} ${round(s, 1)}% ${round(l, 1)}%`
}

/** The theme as shadcn's cssVars: values per mode, plus the utilities Tailwind has to learn. */
export function themeVars(
  theme: Theme,
  { format = "oklch", scales }: FormatOptions = {}
): RegistryTheme["cssVars"] {
  const mode = ({ tokens, scales: steps }: ThemeMode) => {
    const values = [...SHADCN_TOKENS, ...EXTRA_TOKENS].map((name) => [
      name,
      formatColor(tokens[name], format),
    ])
    if (scales) {
      for (const [name, scale] of Object.entries(steps)) {
        scale.forEach((hex: string, i: number) =>
          values.push([`${name}-${i + 1}`, formatColor(hex, format)])
        )
      }
    }
    return Object.fromEntries(values) as Record<string, string>
  }

  const light = mode(theme.light)
  const known = new Set<string>(SHADCN_TOKENS)
  return {
    // shadcn projects already map its own tokens, so only map the new ones.
    theme: Object.fromEntries([
      ...Object.entries(SURFACE_CORNERS),
      ...Object.keys(light)
        .filter((name) => !known.has(name))
        .map((name) => [`color-${name}`, `var(--${name})`]),
      ...TEXT_SHADES.map((name) => [
        `text-color-${name}`,
        `var(--${name}-text)`,
      ]),
    ]) as Record<string, string>,
    light: { radius: `${theme.spec.radius}rem`, ...light },
    dark: mode(theme.dark),
  }
}

/**
 * What a theme needs beyond variables. Selected text takes the main color, which
 * stock shadcn/ui only does inside its inputs. The states of stock buttons live
 * in Tailwind's utilities layer: late enough to beat the stock class, while a
 * project's own `dark:hover:` classes still win.
 */
export function themeRules(): CssRule {
  // Attribute selectors match the class as written, with nothing to escape.
  const selectors = (token: string, state: string) =>
    STATE_CLASSES.filter(([, name]) => name === token)
      .map(([className]) => `[class~="${className}"]:${state}`)
      .join(", ")
  const rules = (state: "hover" | "active"): CssRule =>
    Object.fromEntries(
      ["primary", "secondary"].map((token) => [
        selectors(token, state),
        { "background-color": `var(--${token}-${state})` },
      ])
    )
  return {
    "@layer base": {
      "::selection": {
        "background-color": "var(--primary)",
        color: "var(--primary-foreground)",
      },
    },
    "@layer utilities": {
      // Touch screens keep :hover after a tap, so only real pointers get it.
      "@media (hover: hover)": rules("hover"),
      ...rules("active"),
    },
  }
}

function prefixed(vars: Record<string, string>): CssRule {
  return Object.fromEntries(
    Object.entries(vars).map(([name, value]) => [`--${name}`, value])
  )
}

function block(selector: string, rule: CssRule, indent = ""): string {
  const inner = `${indent}  `
  const lines = Object.entries(rule).map(([key, value]) =>
    typeof value === "string"
      ? `${inner}${key}: ${value};`
      : block(key, value, inner)
  )
  return `${indent}${selector} {\n${lines.join("\n")}\n${indent}}`
}

function round(value: number, digits: number): number {
  return Number(value.toFixed(digits))
}
