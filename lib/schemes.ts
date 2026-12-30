import { findPreset, type Preset } from "./engine/presets"

/**
 * Presets that follow an open color scheme for code editors. Each has a page of
 * its own at /themes, because people look for these by name and nobody owns them
 * as a brand. What we say about the originals was checked on the linked pages.
 */
export interface Scheme {
  slug: string
  /** Who made the original, and where it lives. */
  by: string
  home: string
  /** Where it comes from and what it is known for. */
  story: string
  /** What our version does with it. */
  here: string
}

export const SCHEMES: Scheme[] = [
  {
    slug: "dracula",
    by: "Zeno Rocha and contributors",
    home: "https://draculatheme.com",
    story:
      "Dracula is a dark color scheme for code editors and terminals, known for purple, pink and green on a midnight blue gray. It has been ported to hundreds of apps.",
    here: "Purple does the main work, pink is the second color, and the famous green, orange, red and cyan became success, warning, danger and info.",
  },
  {
    slug: "catppuccin",
    by: "the Catppuccin community",
    home: "https://catppuccin.com",
    story:
      "Catppuccin is a pastel color scheme made by its community. It comes in four flavors, from the light Latte to the dark Mocha, and it avoids both harsh contrast and dull gray.",
    here: "Mauve does the main work and pink is the second color. Soft corners keep it cozy, and the pastels get darker shades wherever text has to stay readable on a light page.",
  },
  {
    slug: "nord",
    by: "Sven Greb",
    home: "https://www.nordtheme.com",
    story:
      "Nord is an arctic color scheme of 16 colors in four groups: Polar Night, Snow Storm, Frost and Aurora. It is quiet, cool and easy to look at for hours.",
    here: "The deep blue of Frost does the main work, its pale blue is the second color, and Aurora provides red, yellow and green for messages.",
  },
  {
    slug: "tokyo-night",
    by: "enkia",
    home: "https://github.com/enkia/tokyo-night-vscode-theme",
    story:
      "Tokyo Night is a dark theme that celebrates the lights of downtown Tokyo at night. It started in Visual Studio Code and has spread to most terminals and editors since.",
    here: "Neon blue does the main work, violet is the second color, and the dark blue of the night sky tints every surface.",
  },
  {
    slug: "gruvbox",
    by: "Pavel Pertsev",
    home: "https://github.com/morhetz/gruvbox",
    story:
      "Gruvbox is a retro groove color scheme that began in Vim. Its warm, earthy colors look like an old print, and it comes in light and dark.",
    here: "Burnt orange does the main work, mustard is the second color, and the whole page takes the tone of faded paper.",
  },
  {
    slug: "solarized",
    by: "Ethan Schoonover",
    home: "https://ethanschoonover.com/solarized/",
    story:
      "Solarized is a scheme of sixteen colors, eight tones and eight accents, designed for machines and people. Its accents stay the same on a light and on a dark background.",
    here: "Blue does the main work and cyan is the second color. The light page has the warm cream that made Solarized famous.",
  },
  {
    slug: "one-dark",
    by: "the Atom team",
    home: "https://github.com/atom/one-dark-syntax",
    story:
      "One Dark was the look of the Atom editor. Atom is gone, but its balanced blue, violet and green on slate live on in almost every other editor.",
    here: "The clear blue does the main work and violet is the second color, on the cool slate that everybody remembers.",
  },
  {
    slug: "rose-pine",
    by: "the Rosé Pine team",
    home: "https://rosepinetheme.com",
    story:
      "Rosé Pine describes itself as all natural pine, faux fur and a bit of soho vibes. It is a muted, elegant scheme in three variants: main, moon and dawn.",
    here: "Iris does the main work, rose is the second color, and gold, love and foam became warning, danger and success.",
  },
  {
    slug: "everforest",
    by: "Sainnhe Park",
    home: "https://github.com/sainnhe/everforest",
    story:
      "Everforest is a green color scheme made to be comfortable for the eyes. It is warm and soft, and it comes in light and dark.",
    here: "Moss green does the main work and aqua is the second color. Even the grays have a hint of the forest.",
  },
  {
    slug: "kanagawa",
    by: "rebelot",
    home: "https://github.com/rebelot/kanagawa.nvim",
    story:
      "Kanagawa is a dark scheme for Neovim, inspired by the colors of Katsushika Hokusai’s famous wave off Kanagawa.",
    here: "Crystal blue does the main work and violet is the second color, on dark ink. Open the films in our editor and you can see the wave itself in these colors.",
  },
  {
    slug: "monokai",
    by: "Wimer Hazenberg",
    home: "https://monokai.pro",
    story:
      "Monokai is one of the best known color schemes for code: loud pink, lime, orange and cyan on warm charcoal. Its author continues it today as Monokai Pro.",
    here: "Pink does the main work and lime is the second color. On a light page both get deeper, so you can still read them.",
  },
  {
    slug: "synthwave-84",
    by: "Robb Owen",
    home: "https://github.com/robb0wen/synthwave-vscode",
    story:
      "SynthWave ’84 is a neon theme for Visual Studio Code, inspired by the music and the album covers of modern synthwave.",
    here: "Neon pink does the main work and cyan is the second color, and purple night fills the whole page.",
  },
]

export type SchemePreset = Scheme & Preset

/** An open color scheme with its preset. Also when somebody types it in capitals. */
export function findScheme(name: string): SchemePreset | undefined {
  const slug = name.toLowerCase()
  const scheme = SCHEMES.find((entry) => entry.slug === slug)
  const preset = scheme && findPreset(slug)
  return preset && { ...preset, ...scheme }
}
