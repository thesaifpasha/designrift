import type { Tone } from "./game-fantasy-jewels"

/** How precious a thing is. The number of stones says it without any color. */
export const RARITIES: { name: string; tone: Tone }[] = [
  { name: "Common", tone: "metal" },
  { name: "Fine", tone: "success" },
  { name: "Rare", tone: "info" },
  { name: "Epic", tone: "highlight" },
  { name: "Mythic", tone: "primary" },
]

export const SLOTS = {
  staff: "Staff",
  crown: "Crown",
  robe: "Robe",
  ring: "Ring",
  charm: "Charm",
}
export type Slot = keyof typeof SLOTS

/** What a thing or a star adds to the mage. */
export interface Gifts {
  /** Percent more damage. */
  power?: number
  /** More health. */
  vigor?: number
  /** More mana every ten seconds. */
  focus?: number
}
export const GIFTS: { key: keyof Gifts; name: string; unit: string }[] = [
  { key: "power", name: "Spell power", unit: "%" },
  { key: "vigor", name: "Health", unit: "" },
  { key: "focus", name: "Mana per 10 s", unit: "" },
]

export interface Item extends Gifts {
  id: string
  name: string
  slot: Slot
  rarity: number
  text: string
}

const item = (
  id: string,
  name: string,
  slot: Slot,
  rarity: number,
  gifts: Gifts,
  text: string
): Item => ({ id, name, slot, rarity, text, ...gifts })

export const ITEMS: Item[] = [
  item("rod", "Ashwood Rod", "staff", 0, { power: 4 }, "Cut on the way up."),
  item(
    "ninth",
    "Staff of the Ninth Hour",
    "staff",
    2,
    { power: 12, focus: 10 },
    "It hums when the evening star rises."
  ),
  item(
    "orrery",
    "Orrery Staff",
    "staff",
    3,
    { power: 18, focus: 20 },
    "Seven brass planets turn around its head."
  ),
  item(
    "tusk",
    "Tusk of the Winter King",
    "staff",
    4,
    { power: 26, vigor: 200 },
    "Still cold. It will not thaw."
  ),
  item("hazel", "Hazel Wand", "staff", 1, { power: 7 }, "Finds water too."),
  item("hood", "Pilgrim's Hood", "crown", 0, { vigor: 80 }, "Keeps the ears."),
  item(
    "vespers",
    "Circlet of Vespers",
    "crown",
    1,
    { power: 3, focus: 15 },
    "Worn by those who read the sky at dusk."
  ),
  item(
    "pleiades",
    "Diadem of the Pleiades",
    "crown",
    3,
    { power: 10, focus: 25 },
    "Seven stones. The seventh is hard to see."
  ),
  item(
    "hyades",
    "Veil of the Hyades",
    "crown",
    2,
    { vigor: 150, focus: 12 },
    "Rain follows whoever wears it."
  ),
  item(
    "shepherd",
    "Shepherd's Cloak",
    "robe",
    1,
    { vigor: 200 },
    "Smells of sheep, and of home."
  ),
  item(
    "wool",
    "Wayfarer's Wool",
    "robe",
    0,
    { vigor: 120 },
    "Mended more often than washed."
  ),
  item(
    "hoarfrost",
    "Mantle of Hoarfrost",
    "robe",
    2,
    { vigor: 320, focus: 5 },
    "Frost grows on it and does no harm."
  ),
  item(
    "midnight",
    "Vestment of Midnight",
    "robe",
    3,
    { vigor: 400, power: 8 },
    "Dyed twelve times, once for each sign."
  ),
  item(
    "band",
    "Copper Band",
    "ring",
    0,
    { power: 2 },
    "Turns the finger green."
  ),
  item(
    "ecliptic",
    "Ring of the Ecliptic",
    "ring",
    2,
    { power: 9 },
    "The sun never leaves this path."
  ),
  item(
    "aldebaran",
    "Signet of Aldebaran",
    "ring",
    3,
    { power: 14, vigor: 100 },
    "The eye of the bull, set in red gold."
  ),
  item(
    "frostglass",
    "Frostglass Loop",
    "ring",
    1,
    { power: 4, focus: 8 },
    "Clear as the first ice on a pond."
  ),
  item("moth", "Moth Lantern", "charm", 0, { focus: 6 }, "They come anyway."),
  item(
    "cord",
    "Bellringer's Cord",
    "charm",
    1,
    { vigor: 120 },
    "From the bell that no longer hangs in the gate."
  ),
  item(
    "feather",
    "Lark's Feather",
    "charm",
    1,
    { focus: 12 },
    "For those who rise before the sun."
  ),
  item(
    "comet",
    "Comet Shard",
    "charm",
    2,
    { power: 7, focus: 10 },
    "It fell near the pass in a cold year."
  ),
  item(
    "rib",
    "Rib of Hollowtusk",
    "charm",
    4,
    { vigor: 500, power: 10 },
    "A blue light still lives in the marrow."
  ),
]

export const itemOf = (id: string) => ITEMS.find((item) => item.id === id)!

/** What he drops, fight after fight. The best things come late. */
export const DROPS = [
  ["comet", "hoarfrost", "hyades"],
  ["aldebaran", "midnight", "cord"],
  ["orrery", "pleiades"],
  ["rib", "tusk"],
]
