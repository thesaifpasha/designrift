import {
  ARRIVAL,
  type DroneName,
} from "@/components/graphics/scenes/hangar/flight"

import { FOES, SQUAD } from "./game-modern-data"
import { freshFoe, nextId, say } from "./game-modern-rules"
import { SHIELD, type Outcome, type State } from "./game-modern-state"

const between = ([least, most]: [number, number], chance: number) =>
  least + (most - least) * chance

/** A shot of a drone arrives, at the relay or at us. Nothing here ends the game. */
function land(
  state: State,
  now: number,
  name: DroneName,
  atRelay: boolean
): Outcome {
  const { kind, bite, drain } = FOES[name]
  if (atRelay) {
    const left = state.relay - drain
    if (left > 0)
      return {
        change: {
          relay: left,
          feed: say(state, kind, `hit the relay, ${left}% left`, "bad"),
        },
        happened: [{ kind: "relay", power: left / 100 }],
      }
    return {
      change: {
        relay: 40,
        feed: say(state, "Base", "relay rebooted", "bad"),
        notice: {
          id: nextId(),
          title: "Relay rebooted",
          text: "Signal lost for a moment",
          until: now + 2.6,
        },
      },
      happened: [{ kind: "relay", power: 0.4 }],
    }
  }
  if (now < state.you.safeUntil) return { change: {}, happened: [] }
  const shield = Math.max(0, state.you.shield - bite)
  const health = state.you.health - Math.max(0, bite - state.you.shield)
  const danger = { id: nextId(), from: name }
  if (health > 0)
    return {
      change: { you: { ...state.you, shield, health, hurtAt: now }, danger },
      happened: [{ kind: "hurt" }],
    }
  // Down, but never out: the suit seals, and Vita gets us back on our feet.
  return {
    change: {
      you: { shield: SHIELD, health: 60, hurtAt: now, safeUntil: now + 3 },
      danger,
      squad: state.squad.map((mate, index) =>
        index ? mate : { ...mate, says: "I have you. Up.", saysUntil: now + 3 }
      ),
      notice: {
        id: nextId(),
        title: "Suit sealed",
        text: "Vita pulled you back up",
        until: now + 2.6,
      },
      feed: say(state, "Vita", "revived you", "good"),
    },
    happened: [{ kind: "hurt" }, { kind: "scan" }],
  }
}

/** One drone does what is due: arrive, strike, fire, dodge or begin to charge. */
export function act(
  state: State,
  now: number,
  name: DroneName,
  chance: () => number
): Outcome | undefined {
  const foe = state.foes[name]
  const { kind, pace, shy, charge, greed } = FOES[name]
  const put = (changed: typeof foe) => ({ ...state.foes, [name]: changed })
  if (!foe.isHere) {
    if (now < foe.nextAt || foe.nextAt > state.endsAt - 4) return
    const fresh = freshFoe(
      name,
      state.wave,
      now + ARRIVAL + 0.3 + chance() * 1.2,
      foe.serial + 1
    )
    return {
      change: { foes: put(fresh) },
      happened: [{ kind: "spawn", target: name }],
    }
  }
  if (foe.bolt && now >= foe.bolt.lands) {
    const landed = land(state, now, name, foe.bolt.atRelay)
    return {
      ...landed,
      change: { ...landed.change, foes: put({ ...foe, bolt: undefined }) },
    }
  }
  if (foe.charge && now >= foe.charge.until) {
    const bolt = { lands: now + 0.45, atRelay: foe.charge.atRelay }
    return {
      change: {
        foes: put({
          ...foe,
          charge: undefined,
          bolt,
          nextAt: now + between(pace, chance()),
        }),
      },
      happened: [{ kind: "bolt", target: name, power: bolt.atRelay ? 1 : 0 }],
    }
  }
  if (foe.charge || now < foe.nextAt) return
  if (chance() < shy || foe.markedUntil > now) {
    return {
      change: {
        foes: put({ ...foe, nextAt: now + between(pace, chance()) * 0.6 }),
      },
      happened: [{ kind: "dodge", target: name, power: chance() }],
    }
  }
  const atRelay = chance() < greed
  const mate = Math.floor(chance() * SQUAD.length)
  return {
    change: {
      foes: put({
        ...foe,
        charge: { until: now + charge, atRelay, taken: 0 },
        nextAt: now + charge + 1,
      }),
      squad: state.squad.map((row, index) =>
        index === mate
          ? {
              ...row,
              says: atRelay ? `${kind} on the relay` : `${kind} charging`,
              saysUntil: now + 2.4,
            }
          : row
      ),
    },
    happened: [{ kind: "charge", target: name, power: charge }],
  }
}
