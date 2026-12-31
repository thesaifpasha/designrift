"use client"

import {
  AppWindowIcon,
  ClapperboardIcon,
  Gamepad2Icon,
  MoonIcon,
  ShapesIcon,
  SunIcon,
} from "lucide-react"

import type { Mode } from "@/lib/mode"

export type Subject = "video" | "game" | "graphics" | "interface"
export type View = Mode | "compare"

const SUBJECTS = [
  { value: "video", label: "Video", Icon: ClapperboardIcon },
  { value: "game", label: "Game", Icon: Gamepad2Icon },
  { value: "graphics", label: "Graphics", Icon: ShapesIcon },
  { value: "interface", label: "Interface", Icon: AppWindowIcon },
] as const

/** Four big buttons. The selected look is one painted copy, shown through a window that slides. */
export function SubjectSwitch({
  subject,
  onChange,
  onApproach,
}: {
  subject: Subject
  onChange: (subject: Subject) => void
  /** Somebody is about to choose, so the rest can start loading. */
  onApproach: () => void
}) {
  const index = SUBJECTS.findIndex(({ value }) => value === subject)

  return (
    <fieldset
      onPointerEnter={onApproach}
      onFocus={onApproach}
      className="relative grid min-w-0 grid-cols-4 rounded-[calc(var(--radius)*0.8+0.25rem)] bg-muted p-1 sm:w-[27rem] lg:w-[33rem]"
    >
      <legend className="sr-only">What to show in this theme</legend>
      {SUBJECTS.map(({ value, label, Icon }) => (
        <label
          key={value}
          className="flex h-10 press cursor-pointer items-center justify-center gap-2 rounded-md text-sm font-medium text-muted-foreground select-none hover:text-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring max-sm:text-xs lg:h-12 lg:text-base"
        >
          <input
            type="radio"
            name="board-subject"
            value={value}
            checked={value === subject}
            onChange={() => onChange(value)}
            className="sr-only"
          />
          <Icon className="size-4.5 min-[24.5rem]:max-sm:hidden lg:size-5" />
          <span className="max-[24.5rem]:sr-only">{label}</span>
        </label>
      ))}
      <div
        aria-hidden
        style={{
          clipPath: `inset(0 ${75 - index * 25}% 0 ${index * 25}% round calc(var(--radius) * 0.8))`,
        }}
        className="pointer-events-none absolute inset-1 grid grid-cols-4 bg-primary text-primary-foreground transition-[clip-path] duration-300 ease-in-out motion-reduce:transition-none"
      >
        {SUBJECTS.map(({ value, label, Icon }) => (
          <span
            key={value}
            className="flex items-center justify-center gap-2 text-sm font-medium max-sm:text-xs lg:text-base"
          >
            <Icon className="size-4.5 min-[24.5rem]:max-sm:hidden lg:size-5" />
            <span className="max-[24.5rem]:hidden">{label}</span>
          </span>
        ))}
      </div>
    </fieldset>
  )
}

const VIEWS = [
  { value: "light", label: "Light", Icon: SunIcon },
  { value: "dark", label: "Dark", Icon: MoonIcon },
  { value: "compare", label: "Compare light and dark", Icon: CompareIcon },
] as const

/** Plain radio buttons, because every richer control delays the first tap. */
export function ViewSwitch({
  view,
  onChange,
}: {
  view: View | undefined
  onChange: (view: View) => void
}) {
  return (
    <fieldset className="flex shrink-0 gap-0.5">
      <legend className="sr-only">How to show it</legend>
      {VIEWS.map(({ value, label, Icon }) => (
        <label
          key={value}
          title={label}
          className="grid size-9 press cursor-pointer place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground has-checked:bg-accent has-checked:text-accent-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring"
        >
          <input
            type="radio"
            name="board-view"
            value={value}
            aria-label={label}
            checked={value === view}
            onChange={() => onChange(value)}
            className="sr-only"
          />
          <Icon className="size-4.5" />
        </label>
      ))}
    </fieldset>
  )
}

function CompareIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4H6l12 16H5.5A2.5 2.5 0 0 1 3 17.5Z" />
      <path
        d="M10 4h8.5A2.5 2.5 0 0 1 21 6.5v11q0 .8-.4 1.2Z"
        fill="currentColor"
      />
    </svg>
  )
}
