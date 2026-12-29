import { parseSpec, specToParams, type ThemeSpec } from "@/lib/engine/spec"
import { checkContrast, createTheme, type Theme } from "@/lib/engine/theme"
import {
  EXTRA_TOKENS,
  SHADCN_TOKENS,
  type TokenName,
} from "@/lib/engine/tokens"

import type { Look, Scene } from "./agent-stage-live"
import { Stage } from "./below-fold"

interface Answer {
  sentence: string
  /** The same wish as it reads after "Make it feel like". */
  wish: string
  query: string
  reply: string
  mode: "light" | "dark"
}

/**
 * Real answers. A language model got nothing but /llms.txt and the sentence,
 * and returned these parameters and this reply. Don't edit them.
 */
const ANSWERS: Answer[] = [
  {
    sentence: "Make it feel like a late-night jazz club.",
    wish: "a late-night jazz club",
    query:
      "color=d19a3d&canvas=5a2a3c&secondary=8f2f45&tint=rich&radius=0.375&info=6f8fa6",
    reply:
      "Your app now opens dark, with brass buttons, smoky wine-colored backgrounds, and burgundy accents, like a late-night club.",
    mode: "dark",
  },
  {
    sentence: "Make it feel like a Swiss train timetable.",
    wish: "a Swiss train timetable",
    query: "color=eb0000&tint=none&radius=0&secondary=2d327d&info=2d327d",
    reply:
      "Your app now has signal-red buttons, timetable-blue accents, plain white or black pages, and perfectly square corners.",
    mode: "light",
  },
  {
    sentence: "Make it feel like a candy shop in Tokyo.",
    wish: "a candy shop in Tokyo",
    query: "color=ff5fa2&secondary=3cc8b4&tint=full&radius=1.25",
    reply:
      "Your app now has strawberry-pink pages, melon-soda mint accents, and round, gummy corners in light and dark.",
    mode: "light",
  },
  {
    sentence: "Make it feel like an old botanical book.",
    wish: "an old botanical book",
    query:
      "color=4a6238&canvas=c2a36b&secondary=a8483a&tint=rich&radius=0.125&success=5f7f3f&warning=b9852f&info=5f7f8c&destructive=9e3527",
    reply:
      "Your app now has aged-paper pages, fern-green buttons, pressed-rose accents, and nearly square corners, like an old botanical book.",
    mode: "light",
  },
  {
    sentence: "Make it feel like a rave at 4am.",
    wish: "a rave at 4am",
    query:
      "color=c6ff00&secondary=ff1fa8&canvas=5b2bd9&tint=rich&radius=0.25&info=22d3ee",
    reply:
      "Your app now opens dark, with laser-lime buttons, hot-pink highlights, and hazy violet backgrounds, like 4am.",
    mode: "dark",
  },
  {
    sentence: "Make it feel like a sunrise over the desert.",
    wish: "a sunrise over the desert",
    query:
      "color=e8743b&canvas=e6b088&secondary=b5648a&tint=rich&radius=0.875&info=6f87a8",
    reply:
      "Your app now has glowing sunrise-orange buttons, warm sand pages, and touches of dawn pink.",
    mode: "light",
  },
  {
    sentence: "Like Spotify, but printed on warm paper.",
    wish: "Spotify, but on warm paper",
    query: "preset=spotify&canvas=c2a070&tint=rich&radius=0.5",
    reply:
      "I kept Spotify's green for the buttons and set everything on warm, cream-colored paper with slightly softened corners.",
    mode: "light",
  },
]

/** The app before anyone asked for anything: black, white and gray. */
const BEFORE: ThemeSpec = { color: "#171717", tint: "none", radius: 0.625 }

/** One app and one conversation that changes its theme. All themes are computed here, on the server. */
export function AgentStage() {
  return (
    <Stage
      before={wear(createTheme(BEFORE), "light")}
      scenes={ANSWERS.map(toScene)}
    />
  )
}

function toScene({ sentence, wish, query, reply, mode }: Answer): Scene {
  const { spec } = parseSpec(new URLSearchParams(query))
  if (!spec) throw new Error(`Not a theme: ${query}`)
  const theme = createTheme(spec)
  return {
    sentence,
    wish,
    query,
    reply,
    spec,
    siteQuery: specToParams(spec).toString(),
    look: wear(theme, mode),
    colors: {
      Color: spec.color,
      Page: theme[mode].tokens.background,
      ...(spec.secondary && { Accent: spec.secondary }),
    },
    contrast: checkContrast(theme).minimum,
  }
}

/** Every token for both modes. The nearest data-mode decides which one shows. */
function wear({ spec, light, dark }: Theme, mode: Look["mode"]): Look {
  const { tokens } = mode === "dark" ? dark : light
  const value = (token: TokenName) =>
    `light-dark(${light.tokens[token]}, ${dark.tokens[token]})`
  const style = Object.fromEntries([
    ["--radius", `${spec.radius}rem`],
    ...[...SHADCN_TOKENS, ...EXTRA_TOKENS].map((token) => [
      `--${token}`,
      value(token),
    ]),
  ])
  return {
    style,
    mode,
    stripes: [tokens.primary, tokens["chart-2"], tokens["chart-5"]],
  }
}
