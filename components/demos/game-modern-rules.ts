import {
  DRONES,
  type DroneName,
} from "@/components/graphics/scenes/hangar/flight"

import { ABILITIES, FOES, SQUAD, STOCK, numbersOf } from "./game-modern-data"
import {
  HOLD,
  PATIENCE,
  SHIELD,
  HEALTH,
  type Foe,
  type Happening,
  type Line,
  type Mark,
  type Outcome,
  type State,
  type Tally,
} from "./game-modern-state"

const NONE: Happening[] = []
let serial = 0
export const nextId = () => ++serial

const tally = (name: string, role: string): Tally => ({
  name,
  role,
  score: 0,
  bursts: 0,
  assists: 0,
  damage: 0,
  shots: 0,
  hits: 0,
})

/** The round before the first one, so the board has something to show from the start. */
const BEFORE: Tally[] = [
  {
    name: "You",
    role: "Vanguard",
    score: 1240,
    bursts: 8,
    assists: 4,
    damage: 1680,
    shots: 131,
    hits: 77,
  },
  {
    name: "Vita",
    role: "Signals",
    score: 930,
    bursts: 5,
    assists: 9,
    damage: 1125,
    shots: 88,
    hits: 63,
  },
  {
    name: "Okafor",
    role: "Heavy",
    score: 1550,
    bursts: 11,
    assists: 3,
    damage: 2310,
    shots: 214,
    hits: 98,
  },
  {
    name: "Lindh",
    role: "Scout",
    score: 705,
    bursts: 4,
    assists: 6,
    damage: 890,
    shots: 52,
    hits: 44,
  },
]

const freshFoe = (
  name: DroneName,
  wave: number,
  at: number,
  count = 1
): Foe => {
  const most = Math.round(
    FOES[name].health * (1 + 0.08 * Math.min(wave - 1, 6))
  )
  return {
    serial: count,
    health: most,
    most,
    isHere: true,
    nextAt: at,
    markedUntil: 0,
  }
}

export function start(): State {
  const state: State = {
    stamp: 0,
    wakeAt: 0,
    phase: "hold",
    wave: 1,
    endsAt: HOLD,
    isWarned: false,
    foes: {
      alpha: freshFoe("alpha", 1, 2.5),
      bravo: freshFoe("bravo", 1, 4),
      charlie: freshFoe("charlie", 1, 5.5),
    },
    you: { shield: SHIELD, health: HEALTH, hurtAt: -10, safeUntil: 0 },
    relay: 100,
    gun: {
      ammo: numbersOf(STOCK).magazine,
      shots: 0,
      nextAt: 0,
      reloadUntil: 0,
    },
    loadout: STOCK,
    abilities: {
      pulse: { charges: ABILITIES.pulse.charges, readyAt: 0 },
      patch: { charges: ABILITIES.patch.charges, readyAt: 0 },
      arc: { charges: ABILITIES.arc.charges, readyAt: 0 },
    },
    nova: 35,
    tallies: [
      tally("You", "Vanguard"),
      ...SQUAD.map(({ name, role }) => tally(name, role)),
    ],
    board: BEFORE,
    squad: SQUAD.map(() => ({ health: 100, says: "", saysUntil: 0 })),
    squadAt: 3,
    feed: [],
    marks: [],
    isAuto: true,
    touchedAt: -100,
    xp: 1340,
    happened: NONE,
  }
  return { ...state, wakeAt: wakeOf(state) }
}

/** When time has to look at the game again. */
function wakeOf(state: State) {
  const { foes, gun, abilities, you, squadAt, endsAt, isAuto, touchedAt } =
    state
  const times = [endsAt, squadAt, isAuto ? Infinity : touchedAt + PATIENCE]
  if (state.phase === "hold") {
    for (const name of DRONES) {
      const { bolt, charge, nextAt, isHere } = foes[name]
      // Nobody new comes in the last seconds before the gate closes.
      if (isHere || nextAt <= endsAt - 4)
        times.push(bolt?.lands ?? Infinity, charge?.until ?? nextAt)
    }
    if (!state.isWarned) times.push(endsAt - 10)
  }
  if (gun.reloadUntil) times.push(gun.reloadUntil)
  for (const { charges, readyAt } of Object.values(abilities))
    if (!charges || readyAt) times.push(readyAt)
  if (you.shield < SHIELD) times.push(you.hurtAt + 4)
  return Math.min(...times.filter((time) => time > 0))
}

/** A changed game, stamped, with what the scene should show. */
export function next(
  state: State,
  now: number,
  change: Partial<State>,
  happened: Happening[] = NONE
): State {
  const changed = { ...state, ...change, stamp: now, happened }
  changed.wakeAt = wakeOf(changed)
  return changed
}

export const say = (
  state: State,
  who: string,
  text: string,
  tone: Line["tone"] = "plain"
) => [...state.feed.slice(-4), { id: nextId(), who, text, tone }]

/** Takes health from a drone. Gives the changes and what the scene shows. */
export function wound(
  state: State,
  now: number,
  name: DroneName,
  amount: number,
  by: number,
  mark: Omit<Mark, "id" | "target" | "amount">
): Outcome {
  const foe = state.foes[name]
  const dealt = Math.round(amount * (foe.markedUntil > now ? 1.4 : 1))
  const health = Math.max(0, foe.health - dealt)
  const tallies = state.tallies.map((row, index) =>
    index === by
      ? {
          ...row,
          damage: row.damage + Math.min(dealt, foe.health),
          hits: row.hits + 1,
          bursts: row.bursts + (health ? 0 : 1),
          score:
            row.score + (health ? Math.round(dealt / 2) : FOES[name].worth),
        }
      : !health && index !== by && row.hits % 3 === 0
        ? { ...row, assists: row.assists + 1, score: row.score + 40 }
        : row
  )
  const marks = [
    ...state.marks.slice(-5),
    { ...mark, id: nextId(), target: name, amount: dealt },
  ]
  const happened: Happening[] = [{ kind: "hit", target: name, at: mark.at }]
  const who = by ? SQUAD[by - 1].name : "You"
  let { feed } = state
  // A drone that is hit hard while it charges loses its shot.
  let charge = foe.charge && { ...foe.charge, taken: foe.charge.taken + dealt }
  if (charge && charge.taken > foe.most * 0.5) {
    charge = undefined
    happened.push({ kind: "stagger", target: name })
    feed = say(state, who, `broke the ${FOES[name].kind}'s aim`, "good")
  }
  let changed: Foe = { ...foe, health, charge }
  if (!health) {
    changed = {
      ...changed,
      isHere: false,
      charge: undefined,
      bolt: undefined,
      nextAt: now + 2.6 + (foe.serial % 3) * 0.7,
    }
    happened.push({ kind: "burst", target: name })
    feed = say(
      state,
      who,
      `burst ${FOES[name].kind} ${String(foe.serial).padStart(2, "0")}`,
      by ? "plain" : "good"
    )
  }
  return {
    change: {
      foes: { ...state.foes, [name]: changed },
      tallies,
      marks,
      feed,
      nova: by ? state.nova : Math.min(100, state.nova + dealt * 0.06),
      xp: state.xp + (by ? 0 : Math.round(dealt / 4) + (health ? 0 : 25)),
    },
    happened,
  }
}

export { freshFoe, tally }
