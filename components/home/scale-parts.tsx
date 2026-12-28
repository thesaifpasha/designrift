"use client"

import { createContext, use } from "react"

export type Step = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12

interface Job {
  step: Step
  job: string
  /** The class an interface would use this step with. */
  code: string
  fill: string
}

export const SCALE: Job[] = [
  {
    step: 1,
    job: "Page background",
    code: "bg-primary-1",
    fill: "bg-primary-1",
  },
  {
    step: 2,
    job: "Subtle surface",
    code: "bg-primary-2",
    fill: "bg-primary-2",
  },
  { step: 3, job: "Quiet fill", code: "bg-primary-3", fill: "bg-primary-3" },
  {
    step: 4,
    job: "Quiet fill, hovered",
    code: "bg-primary-4",
    fill: "bg-primary-4",
  },
  {
    step: 5,
    job: "Quiet fill, selected",
    code: "bg-primary-5",
    fill: "bg-primary-5",
  },
  {
    step: 6,
    job: "Thin divider",
    code: "border-primary-6",
    fill: "bg-primary-6",
  },
  { step: 7, job: "Border", code: "border-primary-7", fill: "bg-primary-7" },
  {
    step: 8,
    job: "Hovered border, focus ring",
    code: "border-primary-8",
    fill: "bg-primary-8",
  },
  { step: 9, job: "Solid fill", code: "bg-primary-9", fill: "bg-primary-9" },
  {
    step: 10,
    job: "Solid fill, hovered",
    code: "bg-primary-10",
    fill: "bg-primary-10",
  },
  {
    step: 11,
    job: "Colored text",
    code: "text-primary-11",
    fill: "bg-primary-11",
  },
  {
    step: 12,
    job: "Strong text",
    code: "text-primary-12",
    fill: "bg-primary-12",
  },
]

export type Phase = "rest" | "hover" | "press" | "focus"

/** What the visitor is looking at: a step of the scale or a part of the interface. */
export type Look = { step: Step } | { part: string; phase: Phase }

/** The steps a part is colored with in each phase. */
type Wear = Record<Phase, Step[]>

const always = (...steps: Step[]): Wear => ({
  rest: steps,
  hover: steps,
  press: steps,
  focus: steps,
})

/**
 * The one list both directions read from: it colors the interface and it says
 * which bars answer. Of three boxes and three fields one is always chosen, one
 * looks hovered and one rests, so no step ever loses its element.
 */
export function describeParts(
  box: number,
  field: number
): Record<string, Wear> {
  const parts: Record<string, Wear> = {
    page: always(1),
    card: always(2),
    tag: always(3, 12),
    divider: always(6),
    count: always(7),
    meter: always(9),
    accent: always(11),
    title: always(12),
    print: { rest: [9], hover: [10], press: [10], focus: [8, 9] },
    ship: { rest: [10], hover: [10], press: [10], focus: [8, 10] },
  }
  for (const i of [0, 1, 2]) {
    const shade = i === box ? 5 : i === looksHovered(box) ? 4 : 3
    parts[`box-${i}`] = {
      rest: [shade],
      hover: [shade === 5 ? 5 : 4],
      press: [5],
      focus: [shade, 8],
    }
    parts[`field-${i}`] =
      i === field || i === looksHovered(field)
        ? always(8)
        : { ...always(8), rest: [7] }
  }
  return parts
}

/** Which of three siblings shows the hovered state while another is chosen. */
export function looksHovered(chosen: number) {
  return (chosen + 2) % 3
}

interface Xray {
  parts: Record<string, Wear>
  look?: Look
  /** The active steps. Empty means the interface shows all of its colors. */
  steps: Step[]
}

export const XrayContext = createContext<Xray>({ parts: {}, steps: [] })

export function usePart(id: string) {
  const { parts, look, steps } = use(XrayContext)
  const looked = look && "part" in look && look.part === id
  const uses = parts[id][looked ? look.phase : "rest"]
  return {
    uses,
    looked,
    /** Whether a color of this step is on show, or has stepped back. */
    shows: (step: Step) => steps.length === 0 || steps.includes(step),
    marked: uses.some((step) => steps.includes(step)),
    attributes: { "data-part": id, "data-uses": uses.join(" ") },
  }
}
