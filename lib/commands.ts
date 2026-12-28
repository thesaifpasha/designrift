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

/** What a person pastes into a coding agent. Without a theme, the agent picks one. */
export function agentPrompt(query?: string): string {
  const guide = `${SITE_URL}/llms.txt`
  return query
    ? `Apply this DesignRift theme to the app:\n\n${installCommand(query)}\n\nThen follow ${guide} to finish the job: add a light and dark toggle if there is none, and replace hard-coded colors with theme classes.`
    : `Read ${guide} and use DesignRift to give this app a theme that suits what it does. Pick a color or a preset, install it, add a light and dark toggle if there is none, and replace hard-coded colors with theme classes.`
}
