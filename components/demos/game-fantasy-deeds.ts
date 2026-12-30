import { FLIGHT } from "@/components/graphics/scenes/pass/moves"

import { statsOf, type Hero, type Spoils } from "./game-fantasy-gear"
import {
  DRENCH,
  FEARS,
  FLASKS,
  GREAT,
  MOVES,
  PAUSE,
  SCHOOLS,
  SPELLS,
  WARD,
  isOver,
  type Cue,
  type Deed,
  type Fight,
  type Hit,
} from "./game-fantasy-rules"

export interface World {
  fight: Fight
  hero: Hero
  /** What the last won fight brought, until the next one begins. */
  spoils?: Spoils
}

/** A number from 0 to 1 that always comes out the same, and the seed for the next. */
export function chance(fight: Fight) {
  fight.seed = (fight.seed * 1664525 + 1013904223) % 4294967296
  return fight.seed / 4294967296
}

export const cue = (fight: Fight, cue: Omit<Cue, "id">) =>
  fight.cues.push({ id: ++fight.count, ...cue })

export const hit = (fight: Fight, now: number, hit: Omit<Hit, "id" | "at">) =>
  fight.hits.push({ id: ++fight.count, at: now, ...hit })

/** Whether the mage could do this right now. */
export function canDo({ fight, hero }: World, deed: Deed, now: number) {
  if (fight.stage !== "fight" || !isOver(fight.pause, now)) return false
  if (!isOver(fight.rests[deed], now)) return false
  if (deed === "great") return fight.charge >= 100
  if (deed === "health") {
    return fight.flasks.health > 0 && fight.health < statsOf(hero).health
  }
  if (deed === "mana") return fight.flasks.mana > 0 && fight.mana < 1000
  return fight.mana >= SPELLS.find(({ id }) => id === deed)!.mana
}

export function perform(fight: Fight, hero: Hero, deed: Deed, now: number) {
  const { boss } = fight
  const stats = statsOf(hero)
  fight.pause = { from: now, until: now + PAUSE }
  if (deed === "health" || deed === "mana") {
    const { gives, rest } = FLASKS[deed]
    fight.flasks = { ...fight.flasks, [deed]: fight.flasks[deed] - 1 }
    fight[deed] = Math.min(stats[deed], fight[deed] + gives)
    fight.rests[deed] = { from: now, until: now + rest }
    hit(fight, now, {
      amount: gives,
      where: "hero",
      kind: deed === "health" ? "heal" : "mana",
    })
    return
  }
  if (deed === "great") {
    fight.charge = 0
    fight.bolts.push({ lands: now + 0.15, spell: "great", crit: false })
    fight.glow = { from: now, until: now + GREAT.glow }
    boss.stunned = { from: now, until: now + GREAT.stun }
    boss.move = undefined
    boss.next = Math.max(boss.next, now + GREAT.stun + 1)
    fight.note = "The Wheel of Heaven turns."
    cue(fight, { kind: "great", light: SCHOOLS.star.light })
    return
  }
  const spell = SPELLS.find(({ id }) => id === deed)!
  fight.mana -= spell.mana
  if (spell.rest) fight.rests[deed] = { from: now, until: now + spell.rest }
  fight.charge = Math.min(100, fight.charge + spell.charge * stats.wheel)
  if (deed === "ward") {
    fight.ward = { from: now, until: now + WARD.lasts, left: WARD.takes }
    return
  }
  const crit = chance(fight) < 0.2
  fight.bolts.push({ lands: now + FLIGHT, spell: deed, crit })
  cue(fight, {
    kind: "cast",
    light: SCHOOLS[spell.school].light,
    power: crit ? 1 : 0.5,
    target: spell.school === FEARS ? "core" : "skull",
  })
  if (deed === "tide") {
    boss.drenched = { from: now, until: now + DRENCH.lasts }
  }
  if (deed === "twins" && boss.move && MOVES[boss.move.id].breaks) {
    boss.move = undefined
    boss.next = now + 2.6
    fight.charge = Math.min(100, fight.charge + 12)
    fight.breaks++
    fight.note = "Silenced. He staggers."
    cue(fight, { kind: "stagger" })
  }
}

/** The visitor or the stars do something. Nothing happens if it can't be done. */
export function act(world: World, deed: Deed, now: number, byHand = true) {
  const touched = byHand
    ? { ...world.fight, pilot: "you" as const, touched: now }
    : world.fight
  if (!canDo(world, deed, now)) {
    return byHand ? { ...world, fight: touched } : world
  }
  const fight = copy(touched)
  perform(fight, world.hero, deed, now)
  fight.wake = now
  return { ...world, fight }
}

/** A copy that may be changed without touching what React holds. */
export const copy = (fight: Fight): Fight => ({
  ...fight,
  rests: { ...fight.rests },
  bolts: [...fight.bolts],
  boss: { ...fight.boss },
  hits: [...fight.hits],
  cues: [...fight.cues],
})
