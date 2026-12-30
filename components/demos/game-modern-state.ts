import type { Kind, Name } from "@/components/graphics/scenes/hangar/events"
import type { DroneName } from "@/components/graphics/scenes/hangar/flight"

import type { Ability, Loadout } from "./game-modern-data"

/** Something for the scene to show. */
export interface Happening {
  kind: Kind
  target?: Name
  at?: { x: number; y: number }
  power?: number
}

export interface Foe {
  /** Counts up with every new one, for its name. */
  serial: number
  health: number
  most: number
  isHere: boolean
  /** When the next one comes, or when this one acts next. */
  nextAt: number
  /** Charging a shot until then, at us or at the relay. */
  charge?: { until: number; atRelay: boolean; taken: number }
  /** A shot of its own that is on its way. */
  bolt?: { lands: number; atRelay: boolean }
  /** Marked by a pulse until then: it takes more damage. */
  markedUntil: number
}

/** A number that flies off where a shot landed. */
export interface Mark {
  id: number
  target: DroneName
  at?: { x: number; y: number }
  amount: number
  isCritical: boolean
  isOurs: boolean
}

export interface Line {
  id: number
  who: string
  text: string
  tone: "good" | "bad" | "plain"
}

export interface Tally {
  name: string
  role: string
  score: number
  bursts: number
  assists: number
  damage: number
  shots: number
  hits: number
}

export interface State {
  /** The moment of the last change. Whoever shows a duration counts from here. */
  stamp: number
  /** The earliest moment at which time changes something by itself. */
  wakeAt: number
  phase: "hold" | "sealed"
  wave: number
  /** The gate closes, or the next wave starts. */
  endsAt: number
  isWarned: boolean
  foes: Record<DroneName, Foe>
  you: { shield: number; health: number; hurtAt: number; safeUntil: number }
  relay: number
  gun: { ammo: number; shots: number; nextAt: number; reloadUntil: number }
  loadout: Loadout
  abilities: Record<Ability, { charges: number; readyAt: number }>
  /** The big one fills up with damage dealt, to 100. */
  nova: number
  tallies: Tally[]
  /** The last finished round, for the board. */
  board: Tally[]
  squad: { health: number; says: string; saysUntil: number }[]
  squadAt: number
  feed: Line[]
  marks: Mark[]
  notice?: { id: number; title: string; text: string; until: number }
  /** Who hit us last, so the HUD can point there. */
  danger?: { id: number; from: DroneName }
  /** Whether it plays itself, and when somebody last did something. */
  isAuto: boolean
  touchedAt: number
  xp: number
  happened: Happening[]
}

/** What one event does: the changes to the game and what the scene shows. */
export interface Outcome {
  change: Partial<State>
  happened: Happening[]
}

export const SHIELD = 100
export const HEALTH = 100
/** Seconds the gate stays open, and seconds until the next wave. */
export const HOLD = 80
export const REST = 8
/** Seconds without input after which it plays itself again. */
export const PATIENCE = 12
