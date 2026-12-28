import { parseColor } from "@/lib/engine/color"
import { COLOR_SCHEME, themeRules, themeVars } from "@/lib/engine/format"
import {
  DEFAULT_SPEC,
  parseSpec,
  specToParams,
  type ThemeSpec,
} from "@/lib/engine/spec"
import { createTheme } from "@/lib/engine/theme"
import { findPreset } from "@/lib/engine/presets"
import { SITE_URL } from "@/lib/site"

const MAX_THEMES = 8

export const SWITCHER_PARAMS = ["themes", "radius"]

export interface SwitcherTheme {
  /** Value of the data-theme attribute. */
  name: string
  label: string
  spec: ThemeSpec
}

/**
 * Reads `themes=stripe,claude,0e7490`: presets and hex colors, mixed
 * freely. `radius` gives all of them the same corners.
 */
export function readSwitcherThemes(
  params: URLSearchParams
): SwitcherTheme[] | { issues: string[] } {
  const names = [
    ...new Set((params.get("themes") ?? "").split(",").filter(Boolean)),
  ]
  if (names.length < 2 || names.length > MAX_THEMES) {
    return {
      issues: [
        `"themes" needs 2 to ${MAX_THEMES} presets or hex colors, separated by commas: themes=stripe,claude,0e7490.`,
      ],
    }
  }
  const corners = params.has("radius")
    ? parseSpec(
        new URLSearchParams({ color: "000", radius: params.get("radius")! })
      )
    : undefined
  if (corners?.issues) return { issues: corners.issues }
  const shared = corners?.spec && { radius: corners.spec.radius }

  const themes: SwitcherTheme[] = []
  for (const name of names) {
    const preset = findPreset(name)
    const color = parseColor(name)
    if (preset) {
      themes.push({
        name,
        label: preset.name,
        spec: { ...preset.spec, ...shared },
      })
    } else if (color) {
      const hex = color.slice(1)
      themes.push({
        name: `color-${hex}`,
        label: color,
        spec: { ...DEFAULT_SPEC, color, ...shared },
      })
    } else {
      return {
        issues: [
          `"${name.slice(0, 40)}" is neither a preset nor a hex color. GET /api/presets lists the presets.`,
        ],
      }
    }
  }
  return themes
}

/**
 * One registry item with every theme's variables and a component that picks
 * between them. The first theme also becomes the project's own, so there is
 * always one to fall back to.
 */
export function createSwitcher(themes: SwitcherTheme[]) {
  const all = themes.map(({ spec }) => themeVars(createTheme(spec)))
  // Written as rules, because for components the shadcn CLI leaves a project's
  // existing cssVars alone.
  const css: Record<string, Record<string, string>> = {
    ":root": { ...COLOR_SCHEME[":root"], ...customProperties(all[0].light) },
    ".dark": { ...COLOR_SCHEME[".dark"], ...customProperties(all[0].dark) },
  }
  for (const [i, { name }] of themes.entries()) {
    const vars = all[i]
    css[`[data-theme="${name}"]`] = customProperties(vars.light)
    // The page is dark, or just one section of it.
    css[
      `.dark[data-theme="${name}"], .dark [data-theme="${name}"], [data-theme="${name}"] .dark`
    ] = customProperties(vars.dark)
  }

  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: "designrift-switcher",
    type: "registry:component",
    title: "Theme switcher",
    description: `Switches between ${themes.map(({ label }) => label).join(", ")} without a reload.`,
    docs: [
      `Render <ThemeScript /> at the top of <body>, put data-theme="${themes[0].name}" and suppressHydrationWarning on <html>, and place <ThemeSwitcher /> anywhere.`,
      "Adjust a theme by eye:",
      ...themes.map(
        ({ label, spec }) =>
          `${label}: ${SITE_URL}/editor?${specToParams(spec)}`
      ),
    ].join("\n"),
    cssVars: { theme: all[0].theme },
    css: { ...css, ...themeRules() },
    files: [
      {
        path: "components/theme-switcher.tsx",
        type: "registry:component",
        target: "@components/theme-switcher.tsx",
        content: componentSource(themes),
      },
    ],
  }
}

function customProperties(vars: Record<string, string>) {
  return Object.fromEntries(
    Object.entries(vars).map(([name, value]) => [`--${name}`, value])
  )
}

function componentSource(themes: SwitcherTheme[]): string {
  const list = themes
    .map(
      ({ name, label, spec }) =>
        `  { name: "${name}", label: "${label}", color: "${spec.color}" },`
    )
    .join("\n")

  return `"use client"

import { useSyncExternalStore } from "react"

const THEMES = [
${list}
]

const STORAGE_KEY = "color-theme"

/** Applies the saved theme before the first paint. Render it at the top of <body>. */
export function ThemeScript() {
  const names = JSON.stringify(THEMES.map(({ name }) => name))
  const script = \`try{var t=localStorage.getItem("\${STORAGE_KEY}");if(\${names}.includes(t))document.documentElement.dataset.theme=t}catch{}\`
  return <script dangerouslySetInnerHTML={{ __html: script }} />
}

/** Swaps every color in the app. Works with the .dark class, in either mode. */
export function setColorTheme(name: string) {
  // Buttons fade between colors. All of them at once would look like lag.
  const still = document.createElement("style")
  still.textContent = "*,*::before,*::after{transition:none!important}"
  document.head.append(still)
  document.documentElement.dataset.theme = name
  requestAnimationFrame(() => requestAnimationFrame(() => still.remove()))
  try {
    localStorage.setItem(STORAGE_KEY, name)
  } catch {
    // Storage can be blocked. The theme still changes for this visit.
  }
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributeFilter: ["data-theme"],
  })
  return () => observer.disconnect()
}

export function ThemeSwitcher() {
  const active = useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme,
    () => undefined
  )
  return (
    <div role="group" aria-label="Color theme" className="flex gap-2">
      {THEMES.map(({ name, label, color }) => (
        <button
          key={name}
          type="button"
          title={label}
          aria-label={label}
          aria-pressed={active === name}
          onClick={() => setColorTheme(name)}
          style={{ backgroundColor: color }}
          className="size-6 rounded-full border border-foreground/30 ring-offset-2 ring-offset-background outline-none hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:ring-2 aria-pressed:ring-foreground motion-safe:transition-transform"
        />
      ))}
    </div>
  )
}
`
}
