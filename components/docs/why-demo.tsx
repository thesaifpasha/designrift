import { contrast } from "@/lib/engine/color"
import { DEFAULT_SPEC } from "@/lib/engine/spec"
import { createTheme } from "@/lib/engine/theme"

type Mode = "light" | "dark"

/** The default theme of shadcn/ui, from ui.shadcn.com/docs/theming. */
const SHADCN: Record<Mode, Record<string, string>> = {
  light: {
    background: "#ffffff",
    foreground: "#0a0a0a",
    card: "#ffffff",
    "card-foreground": "#0a0a0a",
    "primary-foreground": "#fafafa",
    secondary: "#f5f5f5",
    "secondary-foreground": "#171717",
    muted: "#f5f5f5",
    "muted-foreground": "#737373",
    border: "#e5e5e5",
    "chart-1": "oklch(0.646 0.222 41.116)",
    "chart-2": "oklch(0.6 0.118 184.704)",
    "chart-3": "oklch(0.398 0.07 227.392)",
    "chart-4": "oklch(0.828 0.189 84.429)",
    "chart-5": "oklch(0.769 0.188 70.08)",
  },
  dark: {
    background: "#0a0a0a",
    foreground: "#fafafa",
    card: "#171717",
    "card-foreground": "#fafafa",
    "primary-foreground": "#171717",
    secondary: "#262626",
    "secondary-foreground": "#fafafa",
    muted: "#262626",
    "muted-foreground": "#a1a1a1",
    border: "#2e2e2e",
    "chart-1": "oklch(0.488 0.243 264.376)",
    "chart-2": "oklch(0.696 0.17 162.48)",
    "chart-3": "oklch(0.769 0.188 70.08)",
    "chart-4": "oklch(0.627 0.265 303.9)",
    "chart-5": "oklch(0.645 0.246 16.439)",
  },
}

const YELLOW = "#facc15"
const NAVY = "#1e2a5e"

const themed = (color: string, mode: Mode) =>
  createTheme({ ...DEFAULT_SPEC, color })[mode].tokens

/** What most people do: a new --primary, and everything else stays. */
const swapped = (color: string, mode: Mode) => ({
  ...SHADCN[mode],
  primary: color,
  "primary-text": color,
  "primary-hover": `color-mix(in oklab, ${color} 80%, transparent)`,
  "primary-active": `color-mix(in oklab, ${color} 80%, transparent)`,
})

const ratio = (a: string, b: string) =>
  (Math.floor(contrast(a, b) * 10) / 10).toFixed(1)

const yellow = themed(YELLOW, "light")
const navy = themed(NAVY, "dark")

const SAMPLES = [
  {
    title: "Only --primary is yellow",
    mode: "light",
    tokens: swapped(YELLOW, "light"),
    note: `White on the button has a contrast of ${ratio(SHADCN.light["primary-foreground"], YELLOW)}. Text needs 4.5.`,
  },
  {
    title: "designrift, the same yellow",
    mode: "light",
    tokens: yellow,
    note: `Dark text on it has ${ratio(yellow["primary-foreground"], yellow.primary)}. Links get a shade you can read.`,
  },
  {
    title: "Only --primary is navy",
    mode: "dark",
    tokens: swapped(NAVY, "dark"),
    note: `The button has a contrast of ${ratio(NAVY, SHADCN.dark.card)} to the card, and its text ${ratio(SHADCN.dark["primary-foreground"], NAVY)}.`,
  },
  {
    title: "designrift, the same navy",
    mode: "dark",
    tokens: navy,
    note: `Lightened until it stands out. The text on it has ${ratio(navy["primary-foreground"], navy.primary)}.`,
  },
] as const

const BARS = [54, 82, 64, 100, 74]

/** One brand color, once as the only change to shadcn's default and once as a theme. */
export function OnlyPrimaryDemo() {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {SAMPLES.map(({ title, mode, tokens, note }) => (
        <figure
          key={title}
          className="flex flex-col overflow-hidden rounded-lg border"
        >
          <div
            data-mode={mode}
            style={Object.fromEntries(
              Object.entries(tokens).map(([name, value]) => [
                `--${name}`,
                value,
              ])
            )}
            className="flex-1 p-4 sm:p-5"
          >
            <Sample />
          </div>
          <figcaption className="border-t bg-card p-4 text-sm leading-snug text-card-foreground">
            <span className="block font-medium">{title}</span>
            <span className="text-muted-foreground">{note}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}

function Sample() {
  return (
    <div className="space-y-4 rounded-lg border bg-card p-4 text-sm leading-snug text-card-foreground">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-medium">Team plan</p>
          <p className="text-xs text-muted-foreground">12 of 20 seats used</p>
        </div>
        <span className="text-xs font-medium text-primary">See usage</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full w-3/5 bg-primary" />
      </div>
      <div className="flex h-16 items-end gap-1.5">
        {BARS.map((height, index) => (
          <span
            key={height}
            style={{
              height: `${height}%`,
              backgroundColor: `var(--chart-${index + 1})`,
            }}
            className="flex-1 rounded-sm"
          />
        ))}
      </div>
      <div className="flex gap-2 font-medium">
        <span className="rounded-md bg-primary px-3 py-1.5 text-primary-foreground hover:bg-primary-hover">
          Upgrade
        </span>
        <span className="rounded-md bg-secondary px-3 py-1.5 text-secondary-foreground">
          Compare
        </span>
      </div>
    </div>
  )
}
