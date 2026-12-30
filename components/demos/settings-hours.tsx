"use client"

import { CopyIcon } from "lucide-react"

import {
  TimePicker,
  TimePickerContent,
  TimePickerInput,
} from "@/components/reui/time-picker"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

import {
  type Day,
  DAY_NAMES,
  DAYS,
  type Hours,
  type Shop,
  type ShopErrors,
  toMinutes,
  TODAY,
} from "./settings-data"
import { HoursBar } from "./settings-hours-bar"
import { Panel } from "./settings-parts"

/** 9:00 AM instead of 09:00 AM */
const WORDS = {
  functions: {
    formatSegment: (value: number, unit: "hour" | "minute" | "second") =>
      unit === "hour" ? String(value) : String(value).padStart(2, "0"),
  },
}

function TimeField({
  label,
  value,
  disabled,
  invalid,
  onChange,
}: {
  label: string
  value: string
  disabled: boolean
  invalid: boolean
  onChange: (value: string) => void
}) {
  return (
    <TimePicker
      aria-label={label}
      value={value}
      hourCycle={12}
      minuteStep={15}
      i18n={WORDS}
      disabled={disabled}
      invalid={invalid}
      onValueChange={(next) => next && onChange(next)}
    >
      <TimePickerInput className="min-w-0 flex-1 @lg:w-30 @lg:flex-none" />
      <TimePickerContent />
    </TimePicker>
  )
}

/** One day. Drag the bar or type the times. */
function DayRow({
  day,
  hours,
  error,
  onChange,
}: {
  day: Day
  hours: Hours
  error?: string
  onChange: (hours: Hours) => void
}) {
  const { open, from, to } = hours
  const name = DAY_NAMES[day]
  return (
    <li className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
      <Switch
        aria-label={`Open on ${name}`}
        checked={open}
        onCheckedChange={(next) => onChange({ ...hours, open: next })}
      />
      <span
        className={cn(
          "w-9 text-sm",
          day === TODAY ? "font-semibold" : "font-medium",
          !open && "text-muted-foreground"
        )}
      >
        {name.slice(0, 3)}
      </span>
      <div className="hidden min-w-0 flex-1 @lg:block">
        {open ? (
          <HoursBar day={name} hours={hours} onChange={onChange} />
        ) : (
          <p className="flex h-7 items-center justify-center rounded-md bg-muted text-xs font-medium text-muted-foreground">
            Closed
          </p>
        )}
      </div>
      <TimeField
        label={`${name}, opens at`}
        value={from}
        disabled={!open}
        invalid={!!error}
        onChange={(next) => onChange({ ...hours, from: next })}
      />
      <TimeField
        label={`${name}, closes at`}
        value={to}
        disabled={!open}
        invalid={!!error}
        onChange={(next) => onChange({ ...hours, to: next })}
      />
      {error && (
        <p role="alert" className="w-full text-right text-xs text-destructive">
          {error}
        </p>
      )}
    </li>
  )
}

export function HoursPanel({
  shop: { hours },
  errors,
  onChange,
}: {
  shop: Shop
  errors: ShopErrors
  onChange: (patch: Partial<Shop>) => void
}) {
  const minutes = DAYS.reduce((sum, day) => {
    const { open, from, to } = hours[day]
    return open ? sum + Math.max(0, toMinutes(to) - toMinutes(from)) : sum
  }, 0)
  return (
    <Panel
      spot="hours"
      className="grid gap-0 overflow-hidden p-0 @2xl:grid-cols-[13rem_minmax(0,1fr)] @6xl:grid-cols-1 @6xl:grid-rows-[auto_1fr]"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 bg-secondary p-4 text-secondary-foreground @2xl:flex-col @2xl:items-start @6xl:flex-row @6xl:items-end">
        <div>
          <h4 className="font-semibold">Opening hours</h4>
          <p className="mt-1 headline text-6xl leading-none tabular-nums @2xl:text-8xl @6xl:text-6xl">
            {Math.round((minutes / 60) * 4) / 4}
          </p>
          <p className="mt-1 font-medium">hours a week</p>
        </div>
        <Button
          className="bg-secondary-foreground text-secondary hover:bg-secondary-foreground/90 active:bg-secondary-foreground/80"
          onClick={() =>
            onChange({
              hours: {
                ...hours,
                tue: hours.mon,
                wed: hours.mon,
                thu: hours.mon,
                fri: hours.mon,
              },
            })
          }
        >
          <CopyIcon data-icon="inline-start" />
          Monday to Friday
        </Button>
      </div>
      <ul className="flex flex-col justify-between gap-2 p-4">
        {DAYS.map((day) => (
          <DayRow
            key={day}
            day={day}
            hours={hours[day]}
            error={errors[day]}
            onChange={(next) => onChange({ hours: { ...hours, [day]: next } })}
          />
        ))}
      </ul>
    </Panel>
  )
}
