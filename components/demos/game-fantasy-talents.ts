import type { Hero } from "./game-fantasy-gear"
import type { Gifts } from "./game-fantasy-items"

/** A star of the Archer. It can be lit once the one it hangs on is. */
export interface TalentStar extends Gifts {
  id: string
  name: string
  text: string
  /** Where it stands in the sky, from 0 to 100 both ways. */
  x: number
  y: number
  /** The star before it. The first one has none. */
  after?: string
  /** More flasks of each kind, and percent faster charging of the great spell. */
  flasks?: number
  wheel?: number
}

export const STARS: TalentStar[] = [
  {
    id: "rukbat",
    name: "Rukbat",
    text: "The knee of the Archer.",
    x: 14,
    y: 82,
    vigor: 150,
  },
  {
    id: "arkab",
    name: "Arkab",
    text: "A steady stance.",
    x: 30,
    y: 66,
    after: "rukbat",
    focus: 10,
  },
  {
    id: "ascella",
    name: "Ascella",
    text: "The armpit, where the bow rests.",
    x: 47,
    y: 72,
    after: "arkab",
    power: 5,
  },
  {
    id: "nunki",
    name: "Nunki",
    text: "The hand that draws.",
    x: 60,
    y: 50,
    after: "ascella",
    power: 6,
  },
  {
    id: "kaus",
    name: "Kaus Media",
    text: "The middle of the bow.",
    x: 78,
    y: 58,
    after: "nunki",
    wheel: 25,
  },
  {
    id: "alnasl",
    name: "Alnasl",
    text: "The point of the arrow.",
    x: 92,
    y: 42,
    after: "kaus",
    power: 10,
  },
  {
    id: "borealis",
    name: "Kaus Borealis",
    text: "The upper limb. One more flask of each kind.",
    x: 72,
    y: 30,
    after: "nunki",
    flasks: 1,
  },
  {
    id: "albaldah",
    name: "Albaldah",
    text: "The head, crowned.",
    x: 50,
    y: 22,
    after: "borealis",
    vigor: 250,
  },
  {
    id: "polis",
    name: "Polis",
    text: "The foal that follows.",
    x: 30,
    y: 34,
    after: "albaldah",
    focus: 20,
  },
]

/** A point for every level since the stars first answered. */
export const pointsOf = (hero: Hero) => hero.level - 20 - hero.stars.length

export const canLight = (hero: Hero, star: TalentStar) =>
  !hero.stars.includes(star.id) &&
  pointsOf(hero) > 0 &&
  (!star.after || hero.stars.includes(star.after))

/** A star can go dark again as long as no lit one hangs on it. */
export const canDim = (hero: Hero, star: TalentStar) =>
  hero.stars.includes(star.id) &&
  !STARS.some(
    (other) => other.after === star.id && hero.stars.includes(other.id)
  )

export function toggleStar(hero: Hero, star: TalentStar): Hero {
  if (canLight(hero, star)) return { ...hero, stars: [...hero.stars, star.id] }
  if (canDim(hero, star)) {
    return { ...hero, stars: hero.stars.filter((id) => id !== star.id) }
  }
  return hero
}
