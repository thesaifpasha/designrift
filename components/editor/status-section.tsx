"use client"

import { RadioGroup } from "@ui-sdk/react/radio"
import { useId } from "react"

import type { StatusName } from "@/lib/engine/suggestions"
import { cn } from "@/lib/utils"

import { useEditor } from "./editor-provider"
import { Option, OwnColor, picture } from "./option"
import { Section } from "./section"

const AUTOMATIC = "automatic"

const STATUSES: { name: StatusName; label: string }[] = [
  { name: "destructive", label: "Destructive" },
  { name: "success", label: "Success" },
  { name: "warning", label: "Warning" },
  { name: "info", label: "Info" },
]

export function StatusSection() {
  return (
    <Section title="Status colors">
      <div className="space-y-4">
        {STATUSES.map((status) => (
          <StatusColors key={status.name} {...status} />
        ))}
      </div>
    </Section>
  )
}

function StatusColors({ name, label }: { name: StatusName; label: string }) {
  const { spec, facts, drag, change } = useEditor()
  const id = useId()
  const { automatic, options, current } = facts.statuses[name]
  const value = spec[name]
  const known = options.find(({ color }) => color === value)

  return (
    <div>
      <div className="mb-2 flex justify-between gap-2 text-xs">
        <h3 id={id}>{label}</h3>
        <span className="text-muted-foreground tabular-nums">
          {value ? (known?.name ?? value) : "Automatic"}
        </span>
      </div>
      <div className="grid grid-cols-6 gap-2">
        <RadioGroup
          aria-labelledby={id}
          value={value ? (known?.name ?? null) : AUTOMATIC}
          onValueChange={(picked) =>
            picked &&
            change({ [name]: options.find((it) => it.name === picked)?.color })
          }
          className="contents"
        >
          <Option value={AUTOMATIC} label="Automatic" hideLabel filled>
            <StatusSwatch fill={automatic.fill} ink={automatic.ink}>
              Auto
            </StatusSwatch>
          </Option>
          {options.map((option) => (
            <Option
              key={option.name}
              value={option.name}
              label={option.name}
              hideLabel
              filled
            >
              <StatusSwatch fill={option.fill} />
            </Option>
          ))}
        </RadioGroup>
        <OwnColor
          label={`Your own ${label.toLowerCase()} color`}
          value={known ? undefined : value}
          start={value ?? automatic.color}
          compact
          onDrag={(color) => drag({ [name]: color })}
          onCommit={(color) => change({ [name]: color })}
        >
          <StatusSwatch fill={current} />
        </OwnColor>
      </div>
    </div>
  )
}

function StatusSwatch({
  fill,
  ink,
  children,
}: {
  fill?: string
  ink?: string
  children?: React.ReactNode
}) {
  return (
    <span
      aria-hidden
      style={{ backgroundColor: fill, color: ink }}
      className={cn(
        picture,
        "grid h-7 place-items-center rounded-sm text-[0.625rem] font-medium"
      )}
    >
      {children}
    </span>
  )
}
