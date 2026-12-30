import { canDo, type World } from "./game-fantasy-deeds"
import { statsOf } from "./game-fantasy-gear"
import { MOVES, isOver, type Deed } from "./game-fantasy-rules"

/** Seconds between two deeds while nobody plays. Calm enough to read along. */
const PACE = 1.5

/**
 * What the stars do when the visitor only watches: a sensible fight at a calm
 * pace that shows every part of the interface once in a while.
 */
export function think(world: World, now: number): Deed | undefined {
  const { fight, hero } = world
  if (now - fight.pause.from < PACE) return
  const can = (deed: Deed) => canDo(world, deed, now)
  const { move } = fight.boss
  if (move) {
    const seen = now - move.from > 0.9
    // Every third slam gets through, so the ward and the flasks have their turn.
    const lets = fight.boss.step % 3 === 0
    if (MOVES[move.id].breaks && !lets && seen && can("twins")) return "twins"
    if (seen && isOver(fight.ward, now) && can("ward")) return "ward"
  }
  if (fight.health < statsOf(hero).health * 0.45 && can("health"))
    return "health"
  if (fight.mana < 160 && can("mana")) return "mana"
  if (can("great")) return "great"
  return (["flare", "tide", "arrow"] as const).find(can)
}
