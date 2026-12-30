import { DRONES } from "@/components/graphics/scenes/hangar/flight"

import { ABILITIES, SQUAD, numbersOf, type Ability } from "./game-modern-data"
import { act } from "./game-modern-foes"
import { freshFoe, next, nextId, say, tally, wound } from "./game-modern-rules"
import {
  HOLD,
  PATIENCE,
  REST,
  SHIELD,
  type Happening,
  type Outcome,
  type State,
} from "./game-modern-state"

/** The gate closes: what is left in the hall bursts, and the round goes on the board. */
function seal(state: State, now: number): State {
  const happened: Happening[] = [{ kind: "close" }]
  const foes = { ...state.foes }
  for (const name of DRONES) {
    if (foes[name].isHere) happened.push({ kind: "burst", target: name })
    foes[name] = {
      ...foes[name],
      isHere: false,
      charge: undefined,
      bolt: undefined,
    }
  }
  const bursts = state.tallies.reduce((sum, row) => sum + row.bursts, 0)
  const tallies = state.tallies.map((row, index) =>
    index ? row : { ...row, score: row.score + state.relay * 3 }
  )
  return next(
    state,
    now,
    {
      phase: "sealed",
      endsAt: now + REST,
      foes,
      tallies,
      board: tallies,
      xp: state.xp + 120 + state.relay,
      notice: {
        id: nextId(),
        title: "Gate sealed",
        text: `Relay held at ${state.relay}%, ${bursts} drones burst`,
        until: now + REST - 1.5,
      },
      feed: say(state, "Base", `wave ${state.wave} held`, "good"),
    },
    happened
  )
}

/** The gate opens again, and the next wave comes through it one by one. */
function open(state: State, now: number): State {
  const wave = state.wave + 1
  const foes = { ...state.foes }
  DRONES.forEach((name, index) => {
    foes[name] = {
      ...freshFoe(name, wave, now + 1.6 + index * 1.3, foes[name].serial),
      isHere: false,
    }
  })
  return next(
    state,
    now,
    {
      phase: "hold",
      wave,
      endsAt: now + HOLD,
      isWarned: false,
      foes,
      relay: Math.max(state.relay, 70),
      you: {
        ...state.you,
        shield: SHIELD,
        health: Math.max(state.you.health, 70),
      },
      tallies: state.tallies.map(({ name, role }) => tally(name, role)),
      notice: {
        id: nextId(),
        title: `Wave ${String(wave).padStart(2, "0")}`,
        text: "Hold the relay until the gate closes",
        until: now + 3,
      },
    },
    [{ kind: "open" }]
  )
}

/** What time does: everything that was due by now happens. Mostly nothing is. */
export function step(state: State, now: number, chance: () => number): State {
  if (now < state.wakeAt) return state
  if (now >= state.endsAt)
    return state.phase === "hold" ? seal(state, now) : open(state, now)
  let changed = state
  const happened: Happening[] = []
  const merge = (result?: Outcome) => {
    if (!result) return
    changed = { ...changed, ...result.change }
    happened.push(...result.happened)
  }
  if (state.phase === "hold") {
    for (const name of DRONES) merge(act(changed, now, name, chance))
    if (!state.isWarned && now >= state.endsAt - 10) {
      merge({
        change: {
          isWarned: true,
          notice: {
            id: nextId(),
            title: "Gate closing",
            text: "Ten seconds",
            until: now + 2.2,
          },
        },
        happened: [],
      })
    }
  }
  const { gun, you, abilities } = changed
  if (gun.reloadUntil && now >= gun.reloadUntil) {
    changed = {
      ...changed,
      gun: {
        ...gun,
        ammo: numbersOf(changed.loadout).magazine,
        reloadUntil: 0,
      },
    }
  }
  if (you.shield < SHIELD && now >= you.hurtAt + 4) {
    changed = {
      ...changed,
      you: {
        ...you,
        shield: Math.min(SHIELD, you.shield + 20),
        hurtAt: you.hurtAt + 0.5,
      },
    }
  }
  for (const key of Object.keys(abilities) as Ability[]) {
    const slot = changed.abilities[key]
    if (!slot.readyAt || now < slot.readyAt) continue
    const charges = slot.charges + 1
    const readyAt =
      charges < ABILITIES[key].charges ? now + ABILITIES[key].seconds : 0
    changed = {
      ...changed,
      abilities: { ...changed.abilities, [key]: { charges, readyAt } },
    }
  }
  if (now >= changed.squadAt) {
    // Somebody of the squad lands a shot, or takes one.
    const mate = Math.floor(chance() * SQUAD.length)
    const here = DRONES.filter((name) => changed.foes[name].isHere)
    const target = here[Math.floor(chance() * here.length)]
    const health = Math.max(
      35,
      Math.min(100, changed.squad[mate].health + (chance() < 0.3 ? -22 : 9))
    )
    changed = {
      ...changed,
      squadAt: now + 1.6 + chance() * 2.4,
      squad: changed.squad.map((row, index) =>
        index === mate ? { ...row, health } : row
      ),
    }
    if (target && changed.phase === "hold")
      merge(
        wound(changed, now, target, 9 + chance() * 16, mate + 1, {
          isCritical: false,
          isOurs: false,
        })
      )
  }
  if (!changed.isAuto && now >= changed.touchedAt + PATIENCE)
    changed = { ...changed, isAuto: true }
  return changed === state ? state : next(changed, now, {}, happened)
}
