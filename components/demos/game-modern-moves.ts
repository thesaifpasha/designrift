import {
  DRONES,
  type DroneName,
} from "@/components/graphics/scenes/hangar/flight"

import {
  ABILITIES,
  numbersOf,
  type Ability,
  type Loadout,
} from "./game-modern-data"
import { next, nextId, say, wound } from "./game-modern-rules"
import { SHIELD, type Happening, type State } from "./game-modern-state"

/** What a shot hit: a drone, and how far from its middle, from 0 to 1. */
export interface Aim {
  at: { x: number; y: number }
  target?: DroneName
  off?: number
}

/** One shot, if the cannon is ready. An empty one reloads instead. */
export function fire(
  state: State,
  now: number,
  aim: Aim,
  chance: number
): State {
  const { gun } = state
  if (state.phase !== "hold" || now < gun.nextAt || gun.reloadUntil)
    return state
  if (!gun.ammo) return reload(state, now)
  const numbers = numbersOf(state.loadout)
  const foe = aim.target && state.foes[aim.target]
  const fired = {
    ...gun,
    ammo: gun.ammo - 1,
    shots: gun.shots + 1,
    nextAt: now + 1 / numbers.rate,
  }
  const tallies = state.tallies.map((row, index) =>
    index ? row : { ...row, shots: row.shots + 1 }
  )
  const shot: Happening = {
    kind: "shot",
    at: aim.at,
    power: foe?.isHere ? 1 : 0,
  }
  if (!aim.target || !foe?.isHere) {
    const emptied = next(state, now, { gun: fired, tallies }, [shot])
    return fired.ammo ? emptied : reload(emptied, now, [shot])
  }
  const isCritical = (aim.off ?? 1) < numbers.focus
  const amount = numbers.damage * (isCritical ? 1.8 : 1) * (0.9 + 0.2 * chance)
  const { change, happened } = wound(
    { ...state, tallies },
    now,
    aim.target,
    amount,
    0,
    { at: aim.at, isCritical, isOurs: true }
  )
  const hit = next(state, now, { ...change, gun: fired }, [shot, ...happened])
  return fired.ammo ? hit : reload(hit, now, hit.happened)
}

export function reload(
  state: State,
  now: number,
  happened: Happening[] = []
): State {
  const { magazine, reload: seconds } = numbersOf(state.loadout)
  if (state.gun.reloadUntil || state.gun.ammo === magazine) return state
  return next(
    state,
    now,
    { gun: { ...state.gun, reloadUntil: now + seconds } },
    [...happened, { kind: "reload" }]
  )
}

/** Q, E and F: a pulse that marks, a patch for the shield, an arc that shocks. */
export function spend(state: State, now: number, ability: Ability): State {
  const slot = state.abilities[ability]
  if (state.phase !== "hold" || !slot.charges) return state
  const { seconds, label } = ABILITIES[ability]
  const abilities = {
    ...state.abilities,
    [ability]: {
      charges: slot.charges - 1,
      readyAt: slot.readyAt || now + seconds,
    },
  }
  if (ability === "pulse") {
    const foes = { ...state.foes }
    for (const name of DRONES)
      foes[name] = { ...foes[name], markedUntil: now + 6.5 }
    return next(
      state,
      now,
      { abilities, foes, feed: say(state, "You", "marked every drone") },
      [{ kind: "scan" }]
    )
  }
  if (ability === "patch") {
    const you = {
      ...state.you,
      shield: SHIELD,
      health: Math.min(100, state.you.health + 30),
      safeUntil: now + 1.5,
    }
    return next(state, now, {
      abilities,
      you,
      feed: say(state, "You", "patched the suit", "good"),
    })
  }
  let changed: State = { ...state, abilities }
  const happened: Happening[] = [{ kind: "arc" }]
  for (const name of DRONES) {
    if (!changed.foes[name].isHere) continue
    const hurt = wound(changed, now, name, 38, 0, {
      isCritical: false,
      isOurs: true,
    })
    // The shock also takes the shot out of every drone that was charging one.
    const foes = { ...hurt.change.foes! }
    if (foes[name].charge) {
      foes[name] = { ...foes[name], charge: undefined }
      hurt.happened.push({ kind: "stagger", target: name })
    }
    changed = { ...changed, ...hurt.change, foes }
    happened.push(...hurt.happened)
  }
  return next(
    changed,
    now,
    { feed: say(changed, "You", `fired the ${label.toLowerCase()}`) },
    happened
  )
}

/** X, once it is full: every drone in the hall bursts, and the relay recovers. */
export function nova(state: State, now: number): State {
  if (state.phase !== "hold" || state.nova < 100) return state
  let changed: State = {
    ...state,
    nova: 0,
    relay: Math.min(100, state.relay + 15),
  }
  const happened: Happening[] = [
    { kind: "nova" },
    { kind: "relay", power: changed.relay / 100 },
  ]
  for (const name of DRONES) {
    if (!changed.foes[name].isHere) continue
    const hurt = wound(changed, now, name, 999, 0, {
      isCritical: true,
      isOurs: true,
    })
    changed = { ...changed, ...hurt.change, nova: 0 }
    happened.push(...hurt.happened)
  }
  const notice = {
    id: nextId(),
    title: "Overload",
    text: "Hall cleared",
    until: now + 2.4,
  }
  return next(changed, now, { notice }, happened)
}

/** Other parts on the cannon. A smaller magazine loses what doesn't fit. */
export function equip(state: State, now: number, loadout: Loadout): State {
  const { magazine } = numbersOf(loadout)
  return next(state, now, {
    loadout,
    gun: { ...state.gun, ammo: Math.min(state.gun.ammo, magazine) },
  })
}

/** Somebody plays. It stops playing itself until they have been idle for a while. */
export function touch(state: State, now: number): State {
  if (!state.isAuto && now - state.touchedAt < 1) return state
  const notice = state.isAuto
    ? {
        id: nextId(),
        title: "You have control",
        text: "Click or tap to fire",
        until: now + 2,
      }
    : state.notice
  return next(state, now, { isAuto: false, touchedAt: now, notice })
}
