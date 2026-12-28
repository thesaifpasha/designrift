import { PRESETS } from "@/lib/engine/presets"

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

/** The themes from the example command, worn by this website. */
export function SwitcherDemo() {
  const themes = ["claude", "linear", "spotify", "ferrari"].flatMap((slug) =>
    PRESETS.filter((preset) => preset.slug === slug)
  )
  return (
    <ThemePicker themes={themes.map(({ name, spec }) => ({ name, spec }))} />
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
