import { REPO, SITE_URL } from "./site"

/** Kinds of project createCommand() can start. */
export const FRAMEWORKS = {
  next: "Next.js",
  vite: "Vite",
  start: "TanStack Start",
  "react-router": "React Router",
  astro: "Astro",
  laravel: "Laravel",
} as const

/** Libraries shadcn/ui components can be built on. */
export const BASES = {
  "ui-sdk": "UI SDK",
  base: "Base UI",
  radix: "Radix UI",
  aria: "React Aria",
} as const

export type Framework = keyof typeof FRAMEWORKS
export type Base = keyof typeof BASES

/**
 * Adds the theme to a project that already uses shadcn/ui. A preset has a
 * short address of its own.
 */
export function installCommand(query: string, preset?: string): string {
  const file = preset ? `${preset}.json` : `theme.json?${query}`
  // Without --yes the CLI stops to ask, and an agent has no terminal to answer.
  return `npx shadcn@latest add --yes "${SITE_URL}/r/${file}"`
}

/** Creates a new project that starts out with the theme. */
export function createCommand(
  query: string,
  framework: Framework = "next",
  base: Base = "ui-sdk"
): string {
  if (framework === "laravel") {
    // shadcn leaves this one to Laravel, whose starter has shadcn/ui on Radix.
    return `laravel new my-app --react && cd my-app && ${installCommand(query)}`
  }
  // The CLI adds its own base to a URL without one, so always name it.
  const params = `${query}&template=${framework}&base=${base}`
  return `npx shadcn@latest init --name my-app --template ${framework} --preset "${SITE_URL}/init?${params}"`
}

/** The theme as one CSS file, for people who would rather not run a command. */
export const THEME_FILE = "designrift.css"
export const THEME_FILE_IMPORT = `@import "./${THEME_FILE}";`

export const SKILL_COMMAND = `npx skills add ${REPO}`

/** What somebody colors. An app gets a theme to install, the others take the tokens. */
export const USES = {
  app: "App",
  graphics: "Graphics",
  film: "Film",
  game: "Game",
} as const

export type Use = keyof typeof USES
export type Artwork = Exclude<Use, "app">

/** All tokens as JSON, for everything that can't read CSS. */
export const tokensUrl = (query: string) =>
  `${SITE_URL}/api/theme?${query}&format=hex&scales=1`

const GRAPHICS_GUIDE = `${SITE_URL}/docs/graphics.md`

const JOBS: Record<Artwork, string> = {
  graphics:
    "Give every color of the artwork the token with the same job: primary for the main shape, highlight for the one thing that stands out, chart-1 to chart-5 for more shapes, and the steps primary-1 to primary-12 for depth.",
  film: "Color footage by its brightness: in the dark set, primary-1 is the deepest shadow and primary-12 the brightest light. Drawn scenes take primary for the main shape and highlight for the one thing that stands out. Set titles in foreground on background.",
  game: "Give every light in a scene a token instead of a fixed color, such as primary for the main light and highlight for the one that stands out. Draw the HUD with the pairs made for text, such as card-foreground on card, and use destructive for danger.",
}

/** What a person pastes into a coding agent. Without a theme, the agent picks one. */
export function agentPrompt(query?: string, use: Use = "app"): string {
  const guide = `${SITE_URL}/llms.txt`
  if (!query)
    return `Read ${guide} and use designrift to color this project. Pick a color or a preset that suits what it does.\n\nFor an app or a website, install the theme, add a light and dark toggle if there is none, and replace hard-coded colors with theme classes.\n\nFor graphics, film or a game, fetch the design tokens as JSON and follow ${GRAPHICS_GUIDE}.`
  if (use === "app")
    return `Apply this designrift theme to the app:\n\n${installCommand(query)}\n\nThen follow ${guide} to finish the job: add a light and dark toggle if there is none, and replace hard-coded colors with theme classes.`
  return `Color this project with these design tokens from designrift, in light and dark:\n\n${tokensUrl(query)}\n\n${JOBS[use]}\n\nKeep the tokens in one place, so another set recolors everything. ${GRAPHICS_GUIDE} explains how.`
}
