"use client"

import { useEffect, useId } from "react"

import { FilmScreen } from "@/components/graphics/film/screen"
import { createSharedState } from "@/lib/shared-state"
import { cn } from "@/lib/utils"

import {
  Caption,
  CutButton,
  Panel,
  Plate,
  Segments,
  plateOf,
} from "./game-modern-parts"
import { speak } from "./game-modern-play"
import {
  LOOKS,
  answer,
  dress,
  lookAt,
  vita,
  wake,
  type Look,
} from "./game-modern-vita"
import { useReducedMotion } from "./use-reduced-motion"

/** What you can tell her, and what she says to it. Her squad hears it as well. */
const ORDERS = [
  { ask: "Mark them", says: "Three contacts. You see them now.", winks: false },
  { ask: "Hold the relay", says: "Nobody touches it.", winks: false },
  { ask: "Nice shot", says: "I know.", winks: true },
  { ask: "Stay close", says: "Right behind you.", winks: true },
]

const TRAITS = [
  { label: "Range", value: 9 },
  { label: "Nerve", value: 8 },
  { label: "Speed", value: 6 },
]

const useLook = createSharedState<Look>("field")
const useLine = createSharedState("Relay online. Ready when you are.")

/** Vita from the animated film. She looks at the pointer and answers to orders. */
export function Operator() {
  const [look, setLook] = useLook()
  const [line, setLine] = useLine()
  const name = useId()
  const reduced = useReducedMotion()
  useEffect(() => wake(reduced), [reduced])

  return (
    <Panel index={4} title="Vita" caption="Signals, squad 7" className="h-full">
      <div
        className="relative min-h-72 flex-1 overflow-hidden"
        onPointerMove={({ currentTarget, clientX, clientY }) => {
          const { left, top, width, height } =
            currentTarget.getBoundingClientRect()
          lookAt(
            ((clientX - left) / width) * 2 - 1,
            ((clientY - top) / height) * 2 - 1
          )
        }}
        onPointerLeave={() => lookAt(0, 0)}
      >
        <FilmScreen projector={vita} className="absolute inset-0 size-full" />
        <div
          aria-live="polite"
          className="absolute bottom-3 left-3 max-w-[80%]"
        >
          <Plate
            key={line}
            cut="both"
            tone="popover"
            className="animate-in px-3.5 py-2 text-sm font-medium duration-200 fade-in slide-in-from-bottom-1 motion-reduce:animate-none"
          >
            {line}
          </Plate>
        </div>
      </div>
      <div className="grid gap-4 border-t p-4">
        <div className="grid grid-cols-2 gap-2">
          {ORDERS.map(({ ask, says, winks }) => (
            <CutButton
              key={ask}
              onClick={() => {
                setLine(says)
                answer(!winks)
                speak(0, says)
              }}
            >
              {ask}
            </CutButton>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-4">
          {TRAITS.map(({ label, value }) => (
            <div key={label}>
              <Caption className="mb-1.5">{label}</Caption>
              <Segments label={label} value={value} most={10} count={5} />
            </div>
          ))}
        </div>
        <fieldset className="flex items-center gap-1">
          <legend className="sr-only">Colors she wears</legend>
          <Caption aria-hidden className="mr-auto">
            Colors
          </Caption>
          {Object.entries(LOOKS).map(([id, { name: label }]) => (
            <label
              key={id}
              style={{ clipPath: plateOf("top", 8) }}
              className={cn(
                "press cursor-pointer bg-accent px-3 py-2 text-xs font-semibold tracking-wide text-accent-foreground uppercase hover:bg-accent-hover",
                "has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:-outline-offset-3 has-focus-visible:outline-ring"
              )}
            >
              <input
                type="radio"
                name={name}
                value={id}
                checked={id === look}
                onChange={() => {
                  setLook(id as Look)
                  dress(id as Look)
                  answer(false)
                }}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </fieldset>
      </div>
    </Panel>
  )
}
