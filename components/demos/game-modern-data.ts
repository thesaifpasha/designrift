import type { DroneName } from "@/components/graphics/scenes/hangar/flight"

/** The three kinds of drone. Each place in the hall always has the same kind. */
export const FOES: Record<
  DroneName,
  {
    kind: string
    health: number
    /** Seconds between two things it does, least and most. */
    pace: [number, number]
    /** How often it dodges instead of attacking, from 0 to 1. */
    shy: number
    /** Seconds it needs to charge a shot. */
    charge: number
    /** What a shot takes from us, and from the relay in percent. */
    bite: number
    drain: number
    /** How often it goes for the relay. */
    greed: number
    worth: number
  }
> = {
  alpha: {
    kind: "Stinger",
    health: 120,
    pace: [2.4, 3.8],
    shy: 0.6,
    charge: 1.2,
    bite: 11,
    drain: 3,
    greed: 0.2,
    worth: 100,
  },
  bravo: {
    kind: "Warden",
    health: 300,
    pace: [3.6, 5.2],
    shy: 0.25,
    charge: 1.7,
    bite: 17,
    drain: 7,
    greed: 0.65,
    worth: 180,
  },
  charlie: {
    kind: "Lancer",
    health: 190,
    pace: [4.2, 6],
    shy: 0.35,
    charge: 2.1,
    bite: 26,
    drain: 9,
    greed: 0.4,
    worth: 140,
  },
}

export const ABILITIES = {
  pulse: {
    key: "Q",
    label: "Pulse",
    hint: "Marks every drone",
    charges: 2,
    seconds: 9,
  },
  patch: {
    key: "E",
    label: "Patch",
    hint: "Restores the shield",
    charges: 1,
    seconds: 14,
  },
  arc: {
    key: "F",
    label: "Arc",
    hint: "Shocks every drone",
    charges: 2,
    seconds: 11,
  },
} as const
export type Ability = keyof typeof ABILITIES

export const SQUAD = [
  { name: "Vita", role: "Signals", tag: "VT" },
  { name: "Okafor", role: "Heavy", tag: "OK" },
  { name: "Lindh", role: "Scout", tag: "LD" },
] as const

/** What can be mounted on the cannon. Every part changes some of its numbers. */
export interface Part {
  id: string
  name: string
  note: string
  damage?: number
  /** Shots per second. */
  rate?: number
  magazine?: number
  /** Seconds to reload. */
  reload?: number
  /** How far off the middle a hit still counts as critical, from 0 to 1. */
  focus?: number
}

export const SLOTS = {
  barrel: {
    label: "Barrel",
    parts: [
      { id: "rail", name: "Long rail", note: "Standard issue" },
      {
        id: "twin",
        name: "Twin coil",
        note: "Faster, lighter shots",
        damage: -5,
        rate: 2.2,
      },
      {
        id: "lance",
        name: "Lance",
        note: "Slow and heavy",
        damage: 16,
        rate: -2.4,
        magazine: -8,
      },
    ],
  },
  cell: {
    label: "Cell",
    parts: [
      { id: "mk2", name: "Cell Mk II", note: "Standard issue" },
      {
        id: "deep",
        name: "Deep cell",
        note: "More shots, slow to swap",
        magazine: 12,
        reload: 0.5,
      },
      {
        id: "quick",
        name: "Quick cell",
        note: "Swaps in a blink",
        magazine: -6,
        reload: -0.6,
      },
    ],
  },
  optic: {
    label: "Optic",
    parts: [
      { id: "frame", name: "Open frame", note: "Standard issue" },
      { id: "prism", name: "Prism", note: "Wider critical zone", focus: 0.2 },
      {
        id: "range",
        name: "Rangefinder",
        note: "Harder hits, tighter zone",
        damage: 4,
        focus: -0.12,
      },
    ],
  },
} satisfies Record<string, { label: string; parts: Part[] }>
export type Slot = keyof typeof SLOTS
export const SLOT_NAMES = Object.keys(SLOTS) as Slot[]
export type Loadout = Record<Slot, string>

export const STOCK: Loadout = { barrel: "rail", cell: "mk2", optic: "frame" }

/** The cannon without anything on it. */
const BASE = { damage: 22, rate: 6.5, magazine: 24, reload: 1.4, focus: 0.45 }
export type Numbers = typeof BASE
export const NUMBERS = Object.keys(BASE) as (keyof Numbers)[]

/** What the cannon can do with these parts on it. */
export function numbersOf(loadout: Loadout): Numbers {
  const numbers = { ...BASE }
  for (const slot of SLOT_NAMES) {
    const part: Part | undefined = SLOTS[slot].parts.find(
      ({ id }) => id === loadout[slot]
    )
    for (const key of NUMBERS) numbers[key] += part?.[key] ?? 0
  }
  return numbers
}
