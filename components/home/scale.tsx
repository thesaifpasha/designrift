"use client"

import { useEffect, useMemo, useRef, useState } from "react"

import { Bars } from "./scale-bars"
import { Interface } from "./scale-interface"
import {
  XrayContext,
  describeParts,
  type Look,
  type Phase,
  type Step,
} from "./scale-parts"
import { Readout } from "./scale-readout"

const TOUR_PACE = 1800
/** A surface answers once the pointer rests on it, so crossing a gap is silent. */
const REST = 120
/** A finger that starts to scroll is gone before this. */
const TAP = 90
const LEAVE = 500

/**
 * An x-ray of an interface. Pointing at a step shows everything colored with
 * it, and pointing at anything shows its steps. Until then a tour does both.
 */
export function Scale() {
  const [box, setBox] = useState(2)
  const [field, setField] = useState(2)
  /** Where the pointer is. */
  const [pointed, setPointed] = useState<Look>()
  /** What was tapped, clicked or focused. It stays when the pointer leaves. */
  const [held, setHeld] = useState<Look>()
  const [touched, setTouched] = useState(false)
  /** The tour begins at the step everyone knows: a solid button. */
  const [stop, setStop] = useState<Step>(9)
  /** The readout keeps the last steps when nothing is active anymore. */
  const [last, setLast] = useState<Step[]>([])

  const figure = useRef<HTMLElement>(null)
  const timer = useRef(0)
  const aim = useRef("")

  const xray = useMemo(() => {
    const look = pointed ?? held ?? (touched ? undefined : { step: stop })
    const parts = describeParts(box, field)
    const steps = !look
      ? []
      : "step" in look
        ? [look.step]
        : parts[look.part][look.phase]
    return { parts, look, steps }
  }, [box, field, pointed, held, touched, stop])
  if (xray.steps.length > 0 && xray.steps.join() !== last.join()) {
    setLast(xray.steps)
  }

  useEffect(() => {
    if (touched || !figure.current) return
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let pace: number
    const observer = new IntersectionObserver(
      ([entry]) => {
        clearInterval(pace)
        if (!entry.isIntersecting) return
        pace = window.setInterval(
          () => setStop((n) => ((n % 12) + 1) as Step),
          TOUR_PACE
        )
      },
      { threshold: 0.6 }
    )
    observer.observe(figure.current)
    return () => {
      observer.disconnect()
      clearInterval(pace)
    }
  }, [touched])

  useEffect(() => () => clearTimeout(timer.current), [])

  function point(look: Look | undefined, delay: number) {
    const next = JSON.stringify(look) ?? ""
    const waiting = timer.current !== 0
    if (next === aim.current && !waiting) return
    aim.current = next
    clearTimeout(timer.current)
    const show = () => {
      timer.current = 0
      setPointed(look)
      if (look) setTouched(true)
    }
    if (delay) timer.current = window.setTimeout(show, delay)
    else show()
  }

  function hold(look: Look | undefined) {
    clearTimeout(timer.current)
    timer.current = 0
    aim.current = ""
    setPointed(undefined)
    setHeld(look)
    setTouched(true)
  }

  function followMouse(event: React.PointerEvent) {
    if (event.pointerType === "touch") return
    const look = lookAt(event.target, event.buttons & 1 ? "press" : "hover")
    if (look) return point(look, isSurface(look) ? REST : 0)
    // Between the interface and the bars there is nothing: keep what is shown.
    clearTimeout(timer.current)
    timer.current = 0
    aim.current = "gap"
    if (held) setPointed(undefined)
    stay()
  }

  /** Stops the tour where it is, for example to copy the color on show. */
  function stay() {
    if (!touched) hold(xray.look)
  }

  function pressDown(event: React.PointerEvent) {
    const look = lookAt(event.target, "press")
    if (!look) return
    if ("step" in look) {
      const again = held && "step" in held && held.step === look.step
      setHeld(again ? undefined : look)
      setTouched(true)
    } else if (event.pointerType === "touch") point(look, TAP)
    else followMouse(event)
  }

  /** A finger can slide across the bars. The browser reports where it began. */
  function slide(event: React.PointerEvent) {
    if (event.pointerType !== "touch") return followMouse(event)
    if (!lookAtStep(event.target)) return
    const under = document.elementFromPoint(event.clientX, event.clientY)
    const look = lookAtStep(under)
    if (look && look.step !== xray.steps[0]) setHeld(look)
  }

  function release(event: React.PointerEvent) {
    if (event.pointerType !== "touch") return followMouse(event)
    const look = lookAt(event.target, "hover")
    if (!look) stay()
    else if ("part" in look) hold(look)
  }

  return (
    <XrayContext value={xray}>
      <figure
        ref={figure}
        aria-label="An interface and the 12 steps it is colored with"
        onPointerMove={slide}
        onPointerDown={pressDown}
        onPointerUp={release}
        onPointerCancel={() => point(undefined, 0)}
        onPointerLeave={(event) => {
          if (event.pointerType !== "touch") point(undefined, LEAVE)
        }}
        onFocus={({ target }) => {
          if (!target.matches(":focus-visible")) return
          const look = lookAt(target, "focus")
          if (look) hold(look)
          else stay()
        }}
        onBlur={() => {
          if (held && "part" in held && held.phase === "focus")
            setHeld(undefined)
        }}
        onKeyDown={({ key }) => {
          if (key === "Escape") hold(undefined)
        }}
        className="[--bar:4.5rem] [--lean:calc(var(--bar)*0.8391)] lg:[--bar:7.5rem]"
      >
        <Readout steps={last} announce={touched} />
        <Interface box={box} onBox={setBox} field={field} onField={setField} />
        <div className="mt-5 lg:mt-6">
          <Bars />
        </div>
      </figure>
    </XrayContext>
  )
}

function lookAtStep(target: EventTarget | null) {
  if (!(target instanceof Element)) return
  const bar = target.closest<HTMLElement>("[data-step]")
  if (bar) return { step: Number(bar.dataset.step) as Step }
}

function lookAt(target: EventTarget, phase: Phase): Look | undefined {
  const bar = lookAtStep(target)
  if (bar || !(target instanceof Element)) return bar
  const part = target.closest<HTMLElement>("[data-part]")?.dataset.part
  return part ? { part, phase } : undefined
}

function isSurface(look: Look) {
  return "part" in look && (look.part === "page" || look.part === "card")
}
