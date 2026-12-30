import type { Hero } from "./game-fantasy-gear"
import type { Tone } from "./game-fantasy-jewels"

/** What grows in the pass and goes into the kettle. */
export const HERBS = {
  frostbloom: { name: "Frostbloom", tone: "info", cut: "diamond" },
  emberroot: { name: "Emberroot", tone: "warning", cut: "drop" },
  moonmoss: { name: "Moonmoss", tone: "success", cut: "round" },
} as const
export type Herb = keyof typeof HERBS

export type Brew = "health" | "mana" | "oil"

/** What two herbs become, and what that does in the next fight. */
export const BREWS: Record<
  Brew,
  { name: string; herbs: [Herb, Herb]; text: string; tone: Tone }
> = {
  health: {
    name: "Heart's Draught",
    herbs: ["emberroot", "frostbloom"],
    text: "One more flask of health in the next fight.",
    tone: "destructive",
  },
  mana: {
    name: "Moon Draught",
    herbs: ["frostbloom", "moonmoss"],
    text: "One more flask of mana in the next fight.",
    tone: "info",
  },
  oil: {
    name: "Wheel Oil",
    herbs: ["emberroot", "moonmoss"],
    text: "The Wheel of Heaven starts a quarter fuller.",
    tone: "highlight",
  },
}

/** What these two herbs would give, if anything. */
export const brewOf = (herbs: Herb[]) =>
  (Object.keys(BREWS) as Brew[]).find(
    (brew) =>
      herbs.length === 2 &&
      BREWS[brew].herbs.every((herb) => herbs.includes(herb))
  )

/** Cooks two herbs into something for the shelf, if there is enough of both. */
export function brew(hero: Hero, kind: Brew): Hero {
  const [first, second] = BREWS[kind].herbs
  if (hero.herbs[first] < 1 || hero.herbs[second] < 1) return hero
  return {
    ...hero,
    herbs: {
      ...hero.herbs,
      [first]: hero.herbs[first] - 1,
      [second]: hero.herbs[second] - 1,
    },
    shelf: { ...hero.shelf, [kind]: hero.shelf[kind] + 1 },
  }
}
