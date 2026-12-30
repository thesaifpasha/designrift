import { DROPS, itemOf, type Gifts, type Slot } from "./game-fantasy-items"
import { STARS } from "./game-fantasy-talents"
import type { Brew, Herb } from "./game-fantasy-herbs"

export interface Hero {
  name: string
  level: number
  /** Toward the next level. */
  xp: number
  worn: Record<Slot, string | undefined>
  bag: string[]
  /** The stars that are lit. */
  stars: string[]
  kills: number
  herbs: Record<Herb, number>
  /** What was brewed and waits for the next fight. */
  shelf: Record<Brew, number>
}

export const BAG_SIZE = 12
export const LEVEL_XP = 4000
export const HERO: Hero = {
  name: "Isaura",
  level: 24,
  xp: 2600,
  worn: {
    staff: "ninth",
    crown: "vespers",
    robe: "wool",
    ring: "band",
    charm: "feather",
  },
  bag: ["rod", "hazel", "ecliptic", "frostglass", "shepherd", "hood", "moth"],
  stars: ["rukbat", "arkab"],
  kills: 0,
  herbs: { frostbloom: 3, emberroot: 2, moonmoss: 3 },
  shelf: { health: 0, mana: 0, oil: 0 },
}

/** What the mage can do with everything worn and every star lit. */
export function statsOf(hero: Hero) {
  const worn = Object.values(hero.worn).flatMap((id) =>
    id ? [itemOf(id)] : []
  )
  const lit = STARS.filter(({ id }) => hero.stars.includes(id))
  const sum = (key: keyof Gifts | "flasks" | "wheel") =>
    [...worn, ...lit].reduce(
      (total, gift: Gifts & { flasks?: number; wheel?: number }) =>
        total + (gift[key] ?? 0),
      0
    )
  return {
    power: 100 + sum("power"),
    health: 2000 + sum("vigor"),
    mana: 1000,
    /** Mana per second. */
    regen: 11 + sum("focus") / 10,
    flasks: 3 + sum("flasks"),
    wheel: 1 + sum("wheel") / 100,
    shelf: hero.shelf,
  }
}

/** Puts a thing from the bag on, and what was worn there into the bag. */
export function wear(hero: Hero, id: string): Hero {
  const { slot } = itemOf(id)
  const before = hero.worn[slot]
  const bag = hero.bag.flatMap((held) =>
    held === id ? (before ? [before] : []) : [held]
  )
  return { ...hero, bag, worn: { ...hero.worn, [slot]: id } }
}

/** Takes something off, if the bag has room for it. */
export function shed(hero: Hero, slot: Slot): Hero {
  const id = hero.worn[slot]
  if (!id || hero.bag.length >= BAG_SIZE) return hero
  return {
    ...hero,
    bag: [...hero.bag, id],
    worn: { ...hero.worn, [slot]: undefined },
  }
}

export interface Spoils {
  items: string[]
  xp: number
  /** The level that was reached with it, if one was. */
  level?: number
}

/** What a won fight brings. Things the mage owns already are left lying. */
export function spoilsOf(hero: Hero, round: number, falls: number): Spoils {
  const owned = [...hero.bag, ...Object.values(hero.worn)]
  const room = BAG_SIZE - hero.bag.length
  const items = DROPS[(round - 1) % DROPS.length]
    .filter((id) => !owned.includes(id))
    .slice(0, room)
  const xp = Math.max(600, 1500 - falls * 300)
  return {
    items,
    xp,
    level: hero.xp + xp >= LEVEL_XP ? hero.level + 1 : undefined,
  }
}

export function reward(hero: Hero, { items, xp, level }: Spoils): Hero {
  return {
    ...hero,
    bag: [...hero.bag, ...items],
    xp: (hero.xp + xp) % LEVEL_XP,
    level: level ?? hero.level,
    kills: hero.kills + 1,
    // He tears up the ground, and things grow where he fell.
    herbs: {
      frostbloom: hero.herbs.frostbloom + 1,
      emberroot: hero.herbs.emberroot + 1,
      moonmoss: hero.herbs.moonmoss + 1,
    },
  }
}
