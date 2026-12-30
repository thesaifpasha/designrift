import {
  chance,
  copy,
  cue,
  hit,
  perform,
  type World,
} from "./game-fantasy-deeds"
import { reward, spoilsOf, statsOf, type Hero } from "./game-fantasy-gear"
import { think } from "./game-fantasy-pilot"
import {
  BOSS,
  DRENCH,
  FEAR,
  FEARS,
  GREAT,
  MOVES,
  ROUTINE,
  SPELLS,
  TEMPO,
  WARD,
  isOver,
  type Fight,
  type MoveId,
} from "./game-fantasy-rules"

const RISE = 2.4
const DOWN = 2.8
/** Seconds to look at the loot before he rises again. */
export const REST = 11
/** Seconds without a key or a click after which the stars take over again. */
export const PATIENCE = 12

export function begin(
  round: number,
  now: number,
  hero: Hero,
  from?: Fight
): Fight {
  const stats = statsOf(hero)
  return {
    round,
    stage: from ? "rise" : "fight",
    since: now,
    wake: now,
    seed: round * 7919,
    health: stats.health,
    mana: stats.mana,
    counted: now,
    charge: (from ? 0 : 55) + Math.min(2, stats.shelf.oil) * 25,
    flasks: {
      health: stats.flasks + stats.shelf.health,
      mana: stats.flasks + stats.shelf.mana,
    },
    rests: {},
    pause: { from: now, until: now },
    bolts: [],
    boss: { health: BOSS.health, phase: 0, step: 0, next: now + 2.2 },
    hits: [],
    cues: from ? [{ id: from.count + 1, kind: "rise" }] : [],
    count: (from?.count ?? 0) + 1,
    pilot: from?.pilot ?? "stars",
    touched: from?.touched ?? -PATIENCE - 1,
    falls: 0,
    breaks: 0,
  }
}

/** A spell arrives. */
function land(
  fight: Fight,
  hero: Hero,
  now: number,
  { spell: id, crit }: Fight["bolts"][number]
) {
  const { boss } = fight
  const spell = SPELLS.find((spell) => spell.id === id)
  const school = spell?.school ?? "star"
  let amount = (spell?.damage ?? GREAT.damage) * (statsOf(hero).power / 100)
  amount *= 0.93 + 0.14 * chance(fight)
  if (crit) amount *= 1.6
  if (!isOver(fight.glow, now) && spell) amount *= 1.2
  if (school === FEARS) amount *= FEAR
  const where = school === FEARS || !spell ? "core" : "skull"
  // The twins strike twice.
  const blows = id === "twins" ? 2 : 1
  for (let blow = 0; blow < blows; blow++) {
    hit(fight, now + blow * 0.12, {
      amount: Math.round(amount / blows),
      where,
      kind: crit || !spell ? "crit" : "hit",
      school,
    })
  }
  cue(fight, { kind: "wound", power: crit || !spell ? 1 : 0.6 })
  const before = boss.health / BOSS.health
  boss.health = Math.max(0, boss.health - Math.round(amount))
  const share = boss.health / BOSS.health
  if (boss.health === 0) return
  if (BOSS.phases.some((mark) => before > mark && share <= mark)) {
    boss.phase++
    boss.move = undefined
    boss.next = now + 2.2
    fight.note = `${BOSS.phaseNames[boss.phase]}. He roars.`
    cue(fight, { kind: "roar" })
  }
}

/** One of his moves arrives. */
function strike(fight: Fight, now: number, id: MoveId) {
  let amount = MOVES[id].damage * (1 + 0.12 * fight.boss.phase)
  amount *= 0.93 + 0.14 * chance(fight)
  if (!isOver(fight.boss.drenched, now)) amount *= DRENCH.softens
  amount = Math.round(amount)
  cue(fight, { kind: "slam", power: id === "sweep" ? 0.35 : 1 })
  if (fight.ward && !isOver(fight.ward, now)) {
    const taken = Math.min(fight.ward.left, amount)
    amount -= taken
    hit(fight, now, { amount: taken, where: "hero", kind: "warded" })
    fight.ward =
      taken < fight.ward.left
        ? { ...fight.ward, left: fight.ward.left - taken }
        : undefined
  }
  if (amount === 0) return
  hit(fight, now, { amount, where: "hero", kind: "hurt" })
  fight.health = Math.max(0, fight.health - amount)
}

function bossTurn(fight: Fight, now: number) {
  const { boss } = fight
  if (!isOver(boss.stunned, now)) return
  if (boss.move && now >= boss.move.until) {
    strike(fight, now, boss.move.id)
    boss.move = undefined
    boss.next = now + TEMPO[boss.phase]
    return
  }
  if (boss.move || now < boss.next) return
  let id = ROUTINE[boss.step++ % ROUTINE.length]
  if (id === "breath" && boss.phase === 0) id = "sweep"
  const { winds, name } = MOVES[id]
  if (winds === 0) {
    strike(fight, now, id)
    boss.next = now + TEMPO[boss.phase]
    return
  }
  boss.move = { id, from: now, until: now + winds }
  fight.note = `He winds up ${name}.`
  cue(fight, { kind: "windup" })
}

/** The next moment at which something happens by itself. */
function wakeOf(fight: Fight, now: number) {
  const { boss } = fight
  const moments = [
    now + 0.5,
    fight.pause.until,
    fight.ward?.until,
    fight.glow?.until,
    boss.move?.until,
    boss.stunned?.until,
    boss.drenched?.until,
    boss.move ? undefined : boss.next,
    ...fight.bolts.map(({ lands }) => lands),
    ...Object.values(fight.rests).map((rest) => rest.until),
  ]
  return Math.min(
    ...(moments.filter((at) => at !== undefined && at > now) as number[])
  )
}

/** What time does. Gives the same world back while nothing is due. */
export function advance(world: World, now: number): World {
  if (now < world.fight.wake) return world
  const fight = copy(world.fight)
  const { hero } = world
  const stats = statsOf(hero)
  fight.mana = Math.min(
    stats.mana,
    fight.mana + stats.regen * (now - fight.counted)
  )
  fight.counted = now
  fight.hits = fight.hits.filter(({ at }) => now - at < 1.6)
  fight.cues = fight.cues.slice(-6)
  if (fight.pilot === "you" && now - fight.touched > PATIENCE) {
    fight.pilot = "stars"
  }
  const age = now - fight.since
  if (fight.stage === "won") {
    if (age < REST) return { ...world, fight: { ...fight, wake: now + 0.5 } }
    // What stood on the shelf goes into the fight.
    const fresh = { ...hero, shelf: { health: 0, mana: 0, oil: 0 } }
    return { hero: fresh, fight: begin(fight.round + 1, now, hero, fight) }
  }
  if (fight.stage === "rise" || fight.stage === "down") {
    if (age >= (fight.stage === "rise" ? RISE : DOWN)) {
      if (fight.stage === "down") {
        fight.health = Math.round(stats.health * 0.6)
        fight.ward = { from: now, until: now + 6, left: WARD.takes }
        fight.note = "Up again. The stars hold a hand over you."
      }
      fight.stage = "fight"
      fight.since = now
      fight.boss.next = now + 2
    }
    return { ...world, fight: { ...fight, wake: now + 0.2 } }
  }

  const due = fight.bolts.filter(({ lands }) => lands <= now)
  fight.bolts = fight.bolts.filter(({ lands }) => lands > now)
  for (const bolt of due) land(fight, hero, now, bolt)
  if (fight.boss.health === 0) {
    const spoils = spoilsOf(hero, fight.round, fight.falls)
    cue(fight, { kind: "fall" })
    Object.assign(fight, { stage: "won", since: now, wake: now + 0.5 })
    fight.boss.move = undefined
    fight.note = "He falls to dust."
    return { fight, hero: reward(hero, spoils), spoils }
  }
  bossTurn(fight, now)
  if (fight.health === 0) {
    Object.assign(fight, { stage: "down", since: now, falls: fight.falls + 1 })
    fight.boss.move = undefined
    fight.note = "Down. The stars catch you."
    return { ...world, fight: { ...fight, wake: now + 0.2 } }
  }
  if (fight.pilot === "stars") {
    const deed = think({ ...world, fight }, now)
    if (deed) perform(fight, hero, deed, now)
  }
  fight.wake = wakeOf(fight, now)
  return { ...world, fight }
}
