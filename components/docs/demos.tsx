import { PRESETS } from "@/lib/engine/presets"

import { FilmDemo as Film } from "./film-demo"
import { ThemePicker, TintPicker } from "./pickers"

const SURFACES = [
  { name: "primary", label: "Primary" },
  { name: "secondary", label: "Secondary" },
  { name: "accent", label: "Accent" },
]

const STATES = [
  { suffix: "", label: "Rest" },
  { suffix: "-hover", label: "Hover" },
  { suffix: "-active", label: "Pressed" },
]

/** The three states of each surface, in both modes at once. */
export function StatesDemo() {
  return (
    <BothModes>
      <table className="w-full table-fixed border-separate border-spacing-1.5 text-left text-xs">
        <thead>
          <tr>
            {STATES.map(({ label }) => (
              <th
                key={label}
                scope="col"
                className="pb-1 font-normal text-muted-foreground"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SURFACES.map(({ name, label }) => (
            <tr key={name}>
              {STATES.map(({ suffix }) => (
                <td
                  key={suffix}
                  style={{
                    backgroundColor: `var(--${name}${suffix})`,
                    color: `var(--${name}-foreground)`,
                  }}
                  className="h-10 truncate rounded-md px-2.5 text-[0.8125rem] font-medium"
                >
                  {label}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </BothModes>
  )
}

/** The brand and gray scales behind the current theme. */
export function ScalesDemo() {
  return (
    <BothModes>
      <div className="space-y-4">
        {["primary", "gray"].map((scale) => (
          <div key={scale}>
            <p className="mb-2 text-xs text-muted-foreground">
              {scale === "primary" ? "Brand" : "Gray"}
            </p>
            <div className="flex overflow-hidden rounded-md">
              {Array.from({ length: 12 }, (_, i) => (
                <span
                  key={i}
                  style={{ backgroundColor: `var(--${scale}-${i + 1})` }}
                  className="h-12 flex-1"
                />
              ))}
            </div>
          </div>
        ))}
        <div
          aria-hidden
          className="flex text-center text-[0.6875rem] text-muted-foreground tabular-nums"
        >
          {Array.from({ length: 12 }, (_, i) => (
            <span key={i} className="flex-1">
              {i + 1}
            </span>
          ))}
        </div>
      </div>
    </BothModes>
  )
}

const EXAMPLES = {
  "1-2": Backgrounds,
  "3-5": Fills,
  "6-8": Borders,
  "9-10": Solids,
  "11-12": Texts,
}

const step = (scale: string, number: number) => `var(--${scale}-${number})`

/** A few steps at work, in the brand color and in gray. */
export function StepsDemo({ steps }: { steps: keyof typeof EXAMPLES }) {
  const Example = EXAMPLES[steps]
  return (
    <BothModes>
      <div className="grid grid-cols-2 gap-3 text-[0.8125rem] leading-none font-medium">
        <Example scale="primary" />
        <Example scale="gray" />
      </div>
    </BothModes>
  )
}

function Backgrounds({ scale }: { scale: string }) {
  return (
    <ul
      className="overflow-hidden rounded-md border"
      style={{ color: step(scale, 11), borderColor: step(scale, 6) }}
    >
      {["Page 1", "Stripe 2", "Page 1", "Stripe 2"].map((label, index) => (
        <li
          key={index}
          style={{ backgroundColor: step(scale, 1 + (index % 2)) }}
          className="px-3 py-2.5"
        >
          {label}
        </li>
      ))}
    </ul>
  )
}

function Fills({ scale }: { scale: string }) {
  return (
    <ul className="space-y-1" style={{ color: step(scale, 12) }}>
      {["Rest 3", "Hover 4", "Pressed 5"].map((label, index) => (
        <li
          key={label}
          style={{ backgroundColor: step(scale, 3 + index) }}
          className="rounded-md px-3 py-2.5"
        >
          {label}
        </li>
      ))}
    </ul>
  )
}

function Borders({ scale }: { scale: string }) {
  return (
    <ul className="space-y-2" style={{ color: step(scale, 11) }}>
      {["Card 6", "Field 7", "Focus 8"].map((label, index) => (
        <li
          key={label}
          style={{ borderColor: step(scale, 6 + index) }}
          className="rounded-md border-2 px-3 py-2"
        >
          {label}
        </li>
      ))}
    </ul>
  )
}

/** The lone gray 9 is quiet on purpose, so the text sits next to it, not on it. */
function Solids({ scale }: { scale: string }) {
  return (
    <ul className="space-y-2">
      {["Solid 9", "Hover 10"].map((label, index) => (
        <li key={label} className="flex items-center gap-2.5">
          <span
            aria-hidden
            style={{ backgroundColor: step(scale, 9 + index) }}
            className="h-9 flex-1 rounded-md"
          />
          <span className="w-16">{label}</span>
        </li>
      ))}
    </ul>
  )
}

function Texts({ scale }: { scale: string }) {
  return (
    <div
      style={{ backgroundColor: step(scale, 2) }}
      className="space-y-2.5 rounded-md p-3"
    >
      <p style={{ color: step(scale, 12) }} className="headline text-lg">
        Strong 12
      </p>
      <p style={{ color: step(scale, 11) }}>Quiet 11</p>
    </div>
  )
}

/** The themes from the example command, worn by this website. */
export function SwitcherDemo() {
  const themes = ["claude", "linear", "spotify", "ferrari"].flatMap((slug) =>
    PRESETS.filter((preset) => preset.slug === slug)
  )
  return (
    <ThemePicker themes={themes.map(({ name, spec }) => ({ name, spec }))} />
  )
}

/** The film, with a few themes to try on it. */
export function FilmDemo() {
  return (
    <div className="space-y-3">
      <Film />
      <SwitcherDemo />
    </div>
  )
}

export const TintDemo = TintPicker

function BothModes({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid overflow-hidden rounded-lg border sm:grid-cols-2">
      <div data-mode="light" className="p-4 sm:p-5">
        {children}
      </div>
      <div data-mode="dark" className="p-4 sm:p-5">
        {children}
      </div>
    </div>
  )
}
