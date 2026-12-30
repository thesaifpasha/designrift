import type { Kind, Name } from "@/components/graphics/scenes/pass/moves"

import type { Tone } from "./game-fantasy-jewels"
import type { Sign } from "./game-fantasy-signs"

/** The four kinds of magic. Each has a color, and a cut of stone for those who see none. */
export const SCHOOLS = {
  star: { name: "Star", tone: "highlight", cut: "star", light: "accent" },
  sun: { name: "Sun", tone: "warning", cut: "drop", light: "warning-text" },
  tide: { name: "Tide", tone: "info", cut: "diamond", light: "info-text" },
  scale: {
    name: "Balance",
    tone: "success",
    cut: "shield",
    light: "success-text",
  },
} as const satisfies Record<
  string,
  { name: string; tone: Tone; cut: string; light: string }
>
export type School = keyof typeof SCHOOLS

export type SpellId = "arrow" | "flare" | "tide" | "twins" | "ward"
/** Everything the mage can do: five spells, the great one and two flasks. */
export type Deed = SpellId | "great" | "health" | "mana"

export interface Spell {
  id: SpellId
  name: string
  sign: Sign
  key: string
  school: School
  mana: number
  /** Seconds until it can be cast again. */
  rest: number
  damage: number
  /** How much of the great spell it charges, out of 100. */
  charge: number
  text: string
}

export const SPELLS: Spell[] = [
  {
    id: "arrow",
    name: "Star Arrow",
    sign: "sagittarius",
    key: "1",
    school: "star",
    mana: 20,
    rest: 0,
    damage: 170,
    charge: 6,
    text: "A quick shot. Fills the Wheel.",
  },
  {
    id: "flare",
    name: "Lion's Flare",
    sign: "leo",
    key: "2",
    school: "sun",
    mana: 90,
    rest: 7,
    damage: 520,
    charge: 10,
    text: "Fire. The dead of winter fear it.",
  },
  {
    id: "tide",
    name: "Bearer's Tide",
    sign: "aquarius",
    key: "3",
    school: "tide",
    mana: 70,
    rest: 10,
    damage: 280,
    charge: 8,
    text: "Drenches him. His blows land softer for 8 seconds.",
  },
  {
    id: "twins",
    name: "Twin Silence",
    sign: "gemini",
    key: "4",
    school: "star",
    mana: 50,
    rest: 12,
    damage: 180,
    charge: 4,
    text: "Two strikes that break what he winds up.",
  },
  {
    id: "ward",
    name: "Ward of Scales",
    sign: "libra",
    key: "5",
    school: "scale",
    mana: 80,
    rest: 16,
    damage: 0,
    charge: 0,
    text: "Takes the next 500 damage for 8 seconds.",
  },
]

export const GREAT = {
  name: "Wheel of Heaven",
  key: "r",
  damage: 1600,
  /** Seconds he stands stunned, and seconds every spell hits harder afterwards. */
  stun: 2,
  glow: 10,
}
export const FLASKS = {
  health: { name: "Heart's Draught", key: "q", gives: 900, rest: 12 },
  mana: { name: "Moon Draught", key: "e", gives: 450, rest: 12 },
}

/** Seconds between two deeds, whatever they are. */
export const PAUSE = 1
export const WARD = { takes: 500, lasts: 8 }
export const DRENCH = { lasts: 8, softens: 0.7 }
/** Fire on old ice. */
export const FEARS: School = "sun"
export const FEAR = 1.25

export const BOSS = {
  name: "Hollowtusk",
  title: "the Winter King",
  health: 21000,
  /** Shares of his health at which the next phase begins. */
  phases: [0.66, 0.33],
  phaseNames: ["Risen", "Rimebound", "Hollow"],
}

export interface Move {
  name: string
  /** Seconds he winds up, damage when it lands, and whether silence breaks it. */
  winds: number
  damage: number
  breaks: boolean
}
export const MOVES = {
  sweep: { name: "Tusk Sweep", winds: 0, damage: 170, breaks: false },
  slam: { name: "Glacial Slam", winds: 2.8, damage: 620, breaks: true },
  breath: { name: "Winter's Breath", winds: 3.2, damage: 470, breaks: false },
} satisfies Record<string, Move>
export type MoveId = keyof typeof MOVES

/** What he does, over and over. The breath only comes once he is angry. */
export const ROUTINE: MoveId[] = [
  "sweep",
  "sweep",
  "slam",
  "sweep",
  "breath",
  "sweep",
  "slam",
]
/** Seconds between two of his moves, by phase. */
export const TEMPO = [3.6, 3.1, 2.6]

/** A window of time, such as a spell that rests or a blessing that lasts. */
export interface Span {
  from: number
  until: number
}

/** A number that flies up from where something was hit. */
export interface Hit {
  id: number
  at: number
  amount: number
  where: "skull" | "core" | "hero"
  kind: "hit" | "crit" | "hurt" | "warded" | "heal" | "mana"
  school?: School
}

/** Something for the scene to show. */
export interface Cue {
  id: number
  kind: Kind
  light?: string
  power?: number
  target?: Name
}

export interface Fight {
  round: number
  /** He rises, they fight, the mage is down for a moment, or he is dust. */
  stage: "rise" | "fight" | "down" | "won"
  since: number
  /** Nothing happens before this moment. */
  wake: number
  /** A number that gives the next bit of chance. */
  seed: number
  health: number
  mana: number
  /** When mana was counted last. It grows by itself. */
  counted: number
  ward?: Span & { left: number }
  glow?: Span
  charge: number
  flasks: { health: number; mana: number }
  rests: Partial<Record<Deed, Span>>
  pause: Span
  /** Spells on their way to him. */
  bolts: { lands: number; spell: SpellId | "great"; crit: boolean }[]
  boss: {
    health: number
    phase: number
    step: number
    next: number
    move?: Span & { id: MoveId }
    drenched?: Span
    stunned?: Span
  }
  hits: Hit[]
  cues: Cue[]
  count: number
  /** Who plays: the stars by themselves, or the visitor. */
  pilot: "stars" | "you"
  touched: number
  /** How often the mage fell in this fight, and how often she silenced him. */
  falls: number
  breaks: number
  /** What he said or what happened last, for the line under his name. */
  note?: string
}

export const isOver = (span: Span | undefined, now: number) =>
  !span || now >= span.until
