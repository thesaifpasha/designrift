---
name: designrift
description: Creates and installs a complete light and dark color theme for shadcn/ui from one color. Use this skill whenever someone wants to choose, change or improve the colors, theme, palette, branding, dark mode, corner radius or overall look of a web app that uses shadcn/ui or Tailwind CSS, or could use them. Also use it for a new app that needs a look, for requests like "make it feel warmer", "match our brand color" or "it looks generic", for letting users switch between color themes, and for putting illustrations, photos, animations, film, 3D scenes or games into the colors of an app.
---

# designrift

designrift is a deterministic coloring engine for AI agents. One brand color gives you 54 semantic design tokens in two modes, light and dark. Every listed text pair meets WCAG AA contrast. No account or key is required.

Start with the [homepage in Markdown](https://www.designrift.dev/index.md). For a new project, choose the format it already uses: shadcn/ui, CSS variables or JSON for graphics, film and games.

Append `.md` to the editor, About, docs and theme page URLs. Read [editor exports](https://www.designrift.dev/editor.md), [the API reference](https://www.designrift.dev/docs/api.md) or [the theme directory](https://www.designrift.dev/themes.md). Individual schemes include token values and install commands, for example [Dracula](https://www.designrift.dev/themes/dracula.md).

Use [the agent index](https://www.designrift.dev/llms.txt) to choose a guide or [the complete text](https://www.designrift.dev/llms-full.txt) for offline use. To fetch a page with a Markdown mirror directly, send `Accept: text/markdown` to its HTML URL.

Your part is taste: work out the feel, choose the parameters, install the theme, then make sure the app uses it.

designrift does color and corners. When someone says "it looks generic", that is only part of the answer. Also choose a heading font that fits (shadcn's `font-heading` class reads `--font-heading`) and give the app one distinctive element, such as an unusual hero, an illustration or a pattern, colored with the theme's tokens: see [Graphics](references/graphics.md).

## 1. Choose the theme

Read what the user said and what the app does. Turn that into:

- `color`: the brand color, as hex without `#`. If they have one, use theirs.
- `tint`: how much color the backgrounds, cards and borders carry.
  - `none`: white and black pages, neutral gray. Strict and technical.
  - `soft` (default): a trace of color. Safe for dashboards and most products.
  - `rich`: clearly tinted pages. Warm, crafted, with a point of view.
  - `full`: the page itself is colored. Bold, playful, memorable.
- `radius`: corner radius in rem, 0 to 2, default `0.625`. 0 is stern, 0.25 classic, 1 friendly. From about 1.4 buttons and fields become pills, while cards, bubbles and panels stop at a calm corner.

Add these when one color isn't enough:

- `canvas`: another color for backgrounds and grays, when the brand color makes a poor page (give brown a cream canvas) or the page needs its own mood.
- `secondary`: a second hue for secondary buttons and some charts, when the brand has two colors or the mood needs a counterpoint, such as candle gold in a wine cellar. Secondary buttons get a quiet shade of it. At full strength it is `highlight`: `bg-highlight text-highlight-foreground`.
- `success`, `warning`, `info`, `destructive`: set one when its default green, amber, blue or red fights the mood, such as `info=5f7f95` for a dusty blue.

| Request                                      | Parameters                                            | Why                                                      |
| -------------------------------------------- | ----------------------------------------------------- | -------------------------------------------------------- |
| "Make it look like Linear"                   | `preset=linear`                                       | People name a look they know. Check the presets first.   |
| "Golden and rich, for a honey shop"          | `color=d99a00&tint=full&radius=0.75`                  | The page itself turns golden, not just the buttons.      |
| "Our brand is #635bff, keep it professional" | `color=635bff&tint=none&radius=0.375`                 | Neutral pages let a vivid brand color do the work.       |
| "A calm meditation app"                      | `color=3f7d6a&tint=rich&radius=1`                     | Muted green, tinted pages and soft corners slow it down. |
| "Site for a law firm"                        | `color=1e3a5f&canvas=6f86a3&radius=0.25`              | Navy with cool gray pages and nearly square corners.     |
| "A candlelit wine cellar"                    | `color=7a1f2b&secondary=c79a4b&tint=rich&info=5f7f95` | Burgundy with candle gold, and a blue that keeps quiet.  |
| "Coffee roaster, cozy"                       | `color=7a4a2a&canvas=b8925a&tint=rich`                | Brown buttons on milky pages instead of gray ones.       |
| "Developer tool, minimal"                    | `color=18181b&tint=none&radius=0.5`                   | Black on white, white on black in dark mode.             |

There are also over 150 presets: ready-made themes named after looks people know, such as `stripe`, `nike` and `dracula`. `preset=<name>` works on every theme URL, and any other parameter overrides that part of the preset.

```bash
curl "https://www.designrift.dev/api/presets?q=coffee"
curl "https://www.designrift.dev/api/presets?near=5b5bd6&limit=3"
```

`q` matches words, not meaning. If it finds nothing, search by color with `near`, list them all with `/api/presets`, or choose your own color.

Ask at most one question, and only about a brand color that exists and that you can't find. Look in the logo, the current CSS and the website first. Otherwise decide, and say what you chose in one sentence.

## 2. Fetch it

```bash
curl "https://www.designrift.dev/api/theme?color=3b82f6&tint=soft&radius=0.5"
```

Always quote the URL, because it contains `&`. In the response:

- `contrast`: `minimum` is the lowest text contrast in the theme. `passesAA` is true from 4.5.
- `adjustments`: where the button could not use the brand color as given. At most one entry per mode, `from` the brand color `to` the button color, with the `reason`. Tell the user about them.
- `install`, `create`, `css`, `editor`: commands and links for this theme. Give the user the `editor` link, so they can adjust it by eye.
- `light` and `dark`: every token with its value.

What to expect from your color:

- White text on `#3b82f6` fails AA, so the button comes back slightly darker.
- Light colors such as orange and yellow stay as they are and get dark text on the button. That is intended.
- A dark brand is lightened in dark mode until its button stands out. Navy stays navy.
- With `exact=1` the button is your color in both modes, even where it is hard to see. Use it when the brand color must not change. Only black and white still flip between modes.

## 3. Install it

In a project with `components.json`, which means shadcn/ui is set up:

```bash
npx shadcn@latest add --yes "https://www.designrift.dev/r/theme.json?color=3b82f6&tint=soft&radius=0.5"
```

For a preset as it is, there is a short form:

```bash
npx shadcn@latest add --yes "https://www.designrift.dev/r/linear.json"
```

Either command edits one file, the global stylesheet named in `components.json`. It replaces the color variables and `--radius` and adds the new ones. `--yes` skips a question that would wait for a person. Commit first if the user may want the old colors back. If they don't want their stylesheet edited, import the theme as a file instead: see [Setup](references/setup.md).

For a new project, in the folder that should contain it:

```bash
npx shadcn@latest init --name my-app --template next --preset "https://www.designrift.dev/init?color=3b82f6&tint=soft&radius=0.5"
```

Templates: `next`, `vite`, `start`, `react-router`, `astro`. Bases: `--base ui-sdk`, `radix`, `aria` or `base`. Without `--base` you get Base UI. Here `--preset` is shadcn's own word for a project setup. One of our presets goes inside the URL: `/init?preset=stripe`.

Tailwind v3, Tailwind without shadcn/ui, no Tailwind, or Laravel: see [Setup](references/setup.md).

For graphics, film or a game there is nothing to install. Fetch the tokens as JSON instead, with `format=hex` and `scales=1`, and give each part of the picture the token with the same job: see [Graphics](references/graphics.md).

```bash
curl "https://www.designrift.dev/api/theme?color=3b82f6&format=hex&scales=1"
```

## 4. Finish the job

A theme only shows where the app uses it.

1. **Dark mode.** Dark colors apply when `<html>` has the class `dark`. The app needs a visible toggle. shadcn's Next.js template has `next-themes` with only a hidden `d` key, which doesn't count, so add a button. Without `next-themes` in a Next.js app, install it, use `attribute="class"` and put `suppressHydrationWarning` on `<html>`.
2. **First impression.** If the mood asks for a mode ("candlelit", "midnight"), open in it with `defaultTheme="dark"` and keep the toggle. If the user wants dark and nothing else, put `class="dark"` on `<html>` and remove `next-themes`, its `d` key and any toggle. To keep one section dark on a light page, give it `class="dark bg-background text-foreground"`.
3. **Hard-coded colors.** Replace palette classes, hex values, `bg-white` and `text-black` with tokens: `bg-blue-500` becomes `bg-primary`, `bg-white` becomes `bg-background` or `bg-card`, `text-gray-500` becomes `text-muted-foreground`, `border-gray-200` becomes `border-border`. Remove `dark:` colors the tokens make unnecessary. Leave logos, photos and other brands' colors alone.
4. **Text in the brand color.** Write `text-primary`. The theme points that class at `--primary-text`, a readable shade, while `bg-primary` stays the button color. `text-success`, `text-warning` and `text-info` work the same way. You don't need `text-primary-text`.
5. **Quiet text.** Never fade text with `/80` or `opacity-80`, because it can drop below AA. Use `text-muted-foreground` on the page and full `text-primary-foreground` on `bg-primary`.
6. **States.** Leave shadcn's `button.tsx` alone. It still says `hover:bg-primary/80`, but a rule in the stylesheet gives that class a solid hover and pressed color. On elements you style yourself, write `bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active`. For rows and menu items, write `hover:bg-accent hover:text-accent-foreground active:bg-accent-active`.
7. **Statuses.** Badges: `bg-success text-success-foreground`, or `bg-success/10 text-success` for a quieter one that keeps its color. Same for `warning` and `info`. Errors: `bg-destructive/10 text-destructive`. Don't put white text on `bg-destructive`.
8. **Big colored areas.** `primary` is tuned for buttons and can glare across a whole hero in dark mode. There, use `dark:bg-accent dark:text-accent-foreground`, and `bg-highlight` for the button on it.
9. **Pictures.** Illustrations, icons with colors of their own and Lottie animations keep their old look until they use the tokens too. [Graphics](references/graphics.md) shows how. Leave product photos and other brands' logos alone.
10. **Look at it.** Open the main screens in light and in dark. Check buttons, forms, charts, empty states and anything that still has an old color.

## Let users switch themes

`themes` takes 2 to 8 presets and hex colors. Pick themes that differ in hue, not only in shade, and pass `radius` so the corners don't change with the color:

```bash
npx shadcn@latest add --yes "https://www.designrift.dev/r/switcher.json?themes=stripe,claude,0e7490&radius=0.5"
```

`themes` and `radius` are the only parameters here. You don't need to install a theme first. The command adds the colors of every theme, makes the first one the project's default, creates `components/theme-switcher.tsx` and prints an editor link per theme. Then:

- Put `data-theme="stripe"` (your first theme) and `suppressHydrationWarning` on `<html>`. It also marks the active swatch before anyone clicks.
- Render `<ThemeScript />` at the top of `<body>`, so a saved choice applies before the first paint.
- Place `<ThemeSwitcher />` anywhere, or call `setColorTheme("claude")` from your own control. A hex color is named `color-0e7490`.

Light and dark work in every theme, so keep the mode toggle.

## Limits and errors

- 60 requests a minute per IP address, then status 429 with a `Retry-After` header in seconds.
- Unknown parameters are refused. Errors are JSON, and `error` says what to fix.
- The same URL always gives the same theme. Nothing is stored, so keep the URL.

Every endpoint and parameter: [API](references/api.md). Every variable and its use: [Tokens](references/tokens.md). Illustrations, photos, animations, 3D and film: [Graphics](references/graphics.md).
