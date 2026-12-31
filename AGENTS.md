# designrift

designrift is a coloring engine. It grows one color into design tokens, which are colors with a name and a job, in light and dark, for apps, graphics, film and games. Coding agents are the main users: they fetch a URL and get a theme back. The site has no accounts, no database and no AI. A theme is a pure function of the parameters in its URL.

## Commands

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm test       # Vitest
pnpm lint
pnpm typecheck
pnpm format     # Prettier
```

Run lint, typecheck and tests before you finish. For one test file: `pnpm exec vitest run lib/api.test.ts`.

## Where things are

| Path | What it holds |
| --- | --- |
| `lib/engine` | The color math. `spec.ts` parameters, `theme.ts` tokens and contrast, `radix.ts` the Radix port, `presets.ts` the ready-made themes, `format.ts` CSS and registry output, `palette.ts` files for drawing programs and video editors |
| `lib/api.ts` | Limits, parameter checks and caching shared by all public endpoints |
| `lib/commands.ts` | The shadcn commands we show. Spell them only here |
| `lib/theme-store.ts` | Repaints the site when a visitor changes the theme |
| `lib/mode.ts` | Light and dark mode of the site |
| `app/api`, `app/r`, `app/init` | The public endpoints |
| `app/og` | Share images. `hangar.ts` lights the moon hangar on the server, with the plates and lights of the game. The homepage and `/about` have a finished picture instead, `app/opengraph-image.jpg` and `public/og/about.jpg` |
| `app/(site)` | The website |
| `lib/seo` | What search engines read. `metadata.ts` titles and link previews, `schema.ts` the structured data, `dates.ts` the day the words of a page last changed, for the sitemap. Change that date together with the words: `updated` in the frontmatter, or `dates.ts` for the other pages |
| `lib/schemes.ts` | The open color schemes that have a page of their own at `/themes`. Never add a company there: a page about a brand would look like it came from them |
| `app/docs`, `components/docs` | The docs, built with [Fumadocs](https://www.fumadocs.dev). `lib/source.ts` loads the texts, `source.config.ts` sets up Markdown and code colors |
| `components/demos` | The screens in the editor and on the homepage, listed in `index.ts`: the tabs, and the apps behind the tab Apps. They all show Fernhill, a made-up shop, and share `data.json` |
| `components/demos/game*` | The two games of the editor. `game-engine.ts` keeps the clock and the state outside of React, so both halves of a comparison show the same moment. `game-stage.tsx` puts a scene behind the HUD. Each game has its own rules, its own shapes in `-parts.tsx` and one file for each piece of its interface. `game-more.tsx` is the bar that says there is more below |
| `components/graphics` | Pictures in theme colors. `film/reels.ts` lists the films, one folder for each technique, and a film draws any moment of itself from a time and a palette. `plates.tsx` prints artworks through CSS masks. `scenes` holds the places of the games: Blender rendered each of them once for every group of lights, in gray, and a shader gives every light a color of the theme. `film/girl.json` was traced from a 3D figure, and nobody edits it by hand. `lib/artwork.ts` and `lib/recolor.ts` put files of visitors into a theme |
| `.github/readme` | The translations of the README and its pictures. When the README changes, change them too. A test compares the commands |
| `scripts/scenes` | How the places of the games were built in Blender. The site doesn't need it |
| `skills/designrift` | The agent skill and the sources of `/docs/setup`, `/docs/api`, `/docs/tokens` and `/docs/graphics`. `/llms.txt` indexes the guides. `scripts/generate-llms.ts` assembles `/llms-full.txt` from the Markdown mirrors, legal pages, skill and presets |
| `content` | Docs and legal pages as Markdown. Each file in `content/docs` is a page, and `meta.json` puts them in order |

## Rules for code

- Never edit `components/ui` or `components/reui` by hand. The shadcn CLI installs them. Compose or wrap them instead.
- `lib/engine` is pure: no React, no network, no clock. The same parameters must always give the same theme, because the CDN keeps answers.
- Keep the engine out of the first page load. Server components may import it. Client code loads it with `import("@/lib/engine/runtime")`.
- A new public endpoint goes through `publicGet()`, refuses unknown parameters and answers errors with what to fix.
- `lib/engine/radix.ts` is checked against output from the original. Don't tune colors there. Do it in `theme.ts`.
- Every text pair in `TEXT_PAIRS` must reach 4.5:1 in both modes. If a test fails, fix the color, not the test.
- When you add or change a parameter, token or endpoint, update `skills/designrift` in the same change. A test compares them.
- Server components by default. Small typed components, no `any`, no dead code. Comment only what isn't obvious.

## Rules for speed

- Every page is ready before somebody asks for it (`cacheComponents`). What depends on the request, such as `searchParams`, goes into a small component inside `<Suspense>`, so the rest of the page can stay ready.
- While a page loads, never change `<html>` or `<body>` and never add a stylesheet. Each time, the browser styles every element again. The scripts in `components/site/theme-runtime.tsx` do it before the first paint.
- Don't measure while mounting (`offsetWidth`, `getBoundingClientRect`, `scrollY`). It makes the browser lay out the whole page on the spot. Use an observer, or measure once the element is on screen.
- On the homepage, everything below the board loads and sleeps through `components/home/below-fold.tsx`. What needs no code of its own goes into `WakeWhenNear` directly.
- Graphics and film load once somebody comes near or is about to choose them, and they move only while they are on screen.
- Pages stay mounted while others are open. Effects run again on every visit, so they have to clean up after themselves.
- Judge speed by a production build with a slowed-down CPU and network, never by `pnpm dev`.

## Rules for design

The page is the palette: one click changes every color on it. Something that keeps its color is a bug.

- Use theme classes only. No hex values, `white`, `black` or Tailwind palette colors. The exception is a swatch that shows one specific color.
- Put text only on the pairs in `lib/engine/tokens.ts`.
- Solid fills and 1px borders. No gradients, glows, blurs or added shadows. Exceptions: the floating header and theme bar are `Glass`, the closing section has one moving gradient, because the logo has one, the sale tile on the overview may shine, and the main buttons of the homepage and the editor are keys with real depth, `keycap` in `globals.css`. There is only one of those on a page. The games are the one place with materials of their own: forged metal with bevels and glows in the fantasy world, cut plates of glass in the modern one. The docs look the way Fumadocs ships them, in the colors of the theme, with our own sidebar: each page names its icon, and `DocsThemeCard` shows the color the page wears.
- Everything slanted is the cut of the logo: 40 degrees from the vertical, falling to the right, with a thin gap (`cut-left` and `cut-right` in `app/globals.css`). Never let two slanted shapes share an edge. Each edge is smoothed on its own, so light specks shine through.
- In the games, a plate under text covers at least 85 percent of the scene, and its text comes from the checked pairs like everywhere else. Take shapes from `-parts.tsx` of that world and never mix the two. Nothing important is told by color alone: rarity, schools of magic and danger also have a shape, a number or a word.
- A theme is shown as the logo in its colors, with `ThemeMark`.
- Pictures are drawn, in theme colors only. Without a second color, `highlight` equals `primary`, so never put a shape in one of them on a ground in the other without something between them.
- Corners use `rounded-sm` to `rounded-2xl`, so radius 0 is truly square. `rounded-full` is for dots, avatars and switches.
- Only things with a single line, such as buttons, fields and tags, may turn into a pill. They use `rounded-md`. Choice cards, bubbles and panels use `rounded-lg` and up, which stop early.
- Large headlines use the `headline` class (Clash Grotesk) with `text-hero`, `text-poster` or `text-shout`. Everything else is Geist and stays calm.
- Everything clickable has a hover, a pressed and a focus-visible state. The `press` class gives the pressed one.
- Motion takes 150 to 250 ms and explains something. Animate transform, opacity and clip-path only, with `ease-out` to enter or leave and `ease-in-out` to travel. A new click always wins at once. With reduced motion, things change without moving.
- Changing the theme is instant. Never use a view transition for it: the browser freezes the page to photograph it, and clicks get lost.
- `data-mode="light"` or `data-mode="dark"` shows part of a page in that mode.

Look at your work in light and dark, at 1440 and 390 pixels wide, and in at least `clay` (tinted), `ibm` (square), `figma` (black and round) and `clickhouse` (neon).

## Rules for text

American English, short and concrete sentences. The name is always written `designrift`, also at the start of a sentence. Say "tokens" for the idea, "colors" on buttons, and "theme" only for what an app installs. No hype words, exclamation marks, em dashes or emoji. Claim only what the code does. There is no npm package.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
