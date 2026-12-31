<div align="center">

<a href="https://designrift.vercel.app">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/logo-dark.svg">
    <img src=".github/logo-light.svg" alt="designrift" height="52">
  </picture>
</a>

# One color in. A whole world out.

designrift turns one color into a full set of design tokens: colors with a name and a job. Light and dark are worked out separately, and text is measured and adjusted until people can read it. Use the set in an app, a poster, a film or a game.

**[Website](https://designrift.vercel.app) · [Editor](https://designrift.vercel.app/editor) · [Play the games](https://designrift.vercel.app/editor#game) · [Docs](https://designrift.vercel.app/docs)**

English · [Español](.github/readme/README.es.md) · [Português](.github/readme/README.pt-BR.md) · [Français](.github/readme/README.fr.md) · [Deutsch](.github/readme/README.de.md) · [日本語](.github/readme/README.ja.md) · [简体中文](.github/readme/README.zh-CN.md) · [हिन्दी](.github/readme/README.hi.md)

<a href="https://designrift.vercel.app/editor#game">
  <img src=".github/readme/games.webp" alt="A shooter in a moon hangar and a boss fight on a frozen pass change their colors, and below them one color with its steps">
</a>

<sub>Nobody repainted anything. Every light in these two games is a design token, and only the color at the bottom changes. You can play both.</sub>

</div>

## If you can see it, you can color it

`#db0761` says how something looks. `primary` says what it does. An app asks for `primary`, and so can a brush, a thread of wool or a lamp on the moon. That is why one set of tokens works everywhere.

<a href="https://designrift.vercel.app/#graphics">
  <img src=".github/readme/films.webp" alt="Oil paint, pixel art, pottery, a woodblock print, a jellyfish, knitting, a galloping horse, marbled paper and an anime girl, all in the same colors">
</a>

Nine techniques, one set of tokens, and all of them change color while they play. [The guide](https://designrift.vercel.app/docs/graphics) shows how to do it with your own work.

## Take the colors home

Pick a color in the [editor](https://designrift.vercel.app/editor), press **Use these colors** and say what you are coloring:

| You make          | You get                                                                               |
| ----------------- | ------------------------------------------------------------------------------------- |
| An app or website | A complete light and dark theme for [shadcn/ui](https://ui.shadcn.com), or a CSS file |
| Graphics          | A palette file for Aseprite, Krita, GIMP and Inkscape                                 |
| Film              | A LUT that grades footage in DaVinci Resolve, Premiere Pro or OBS                     |
| A game            | A palette file, and every token as JSON for your engine and your shaders              |

It is free. There is no account and no key.

## Let your agent do it

Install the skill:

```bash
npx skills add thesaifpasha/designrift
```

Then say what you want, in your own words:

```text
Make this app feel like a late-night jazz club.
```

Your agent picks the colors, installs them and replaces what would ignore them. If you'd rather not install a skill, paste this instead:

```text
Read https://designrift.vercel.app/llms.txt and make this app feel like a late-night jazz club.
```

## Or do it yourself

In a project that uses shadcn/ui, install a preset by its name:

```bash
npx shadcn@latest add --yes "https://designrift.vercel.app/r/dracula.json"
```

Or start from your own color:

```bash
npx shadcn@latest add --yes "https://designrift.vercel.app/r/theme.json?color=d99a00&tint=full"
```

For everything else, fetch the tokens:

```bash
curl "https://designrift.vercel.app/api/theme?color=d99a00&format=hex&scales=1"
```

Only the colors in your global stylesheet change. If you would rather not have it edited, the theme also comes [as a file](https://designrift.vercel.app/docs#as-a-file) you import with one line.

## Over 150 presets

<a href="https://designrift.vercel.app/editor#presets">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/presets-dark.svg">
    <img src=".github/presets-light.svg" alt="The designrift symbol painted in the colors of every preset">
  </picture>
</a>

From Stripe, Linear and Spotify to Dracula, Nord and Game Boy. The names say whose public style inspired a preset. We are not affiliated with any of them.

## What makes it an engine

- **Every color has a job.** Surfaces, borders, text, charts, success, warning and danger, and a real color for hovered, pressed and focused.
- **Light and dark are two sets.** Each is tuned on its own instead of inverted.
- **You can read it.** Every pair of text and background meets WCAG AA. The tests check it across the whole range of colors.
- **It is math, not chance.** The same address always gives the same colors, with no AI in between.
- **Nothing to depend on.** You get plain values. Delete us and your colors stay.

The [docs](https://designrift.vercel.app/docs) cover every parameter and token, contrast, and switching themes while an app runs.

## Run it yourself

You need Node.js 24 and pnpm.

```bash
git clone https://github.com/thesaifpasha/designrift.git
cd designrift
pnpm install
pnpm dev
```

The site runs at http://localhost:3000. No environment variables are needed.

The first start downloads Clash Grotesk, the font of the headlines, from [Fontshare](https://www.fontshare.com/fonts/clash-grotesk). It is free to use, but its license keeps the file out of public repositories. Without it, headlines use Geist.

`pnpm test`, `pnpm lint` and `pnpm typecheck` check your changes.

## How it is organized

| Path                                     | What it holds                                                          |
| ---------------------------------------- | ---------------------------------------------------------------------- |
| `lib/engine`                             | The color math and the presets                                         |
| `lib/api.ts`                             | Limits, parameter checks and caching for the public endpoints          |
| `app/api`, `app/r`, `app/init`, `app/og` | The API, the shadcn registry, setups for new projects and share images |
| `app/(site)`                             | The website                                                            |
| `app/docs`                               | The docs, built with [Fumadocs](https://www.fumadocs.dev)              |
| `components/demos`                       | The demo screens of the editor and the homepage                        |
| `components/graphics`                    | Drawings, artworks, film and the places of the games, in theme colors  |
| `skills/designrift`                      | The agent skill, also the source of `/llms.txt`                        |
| `content`                                | Docs and legal pages                                                   |

[AGENTS.md](AGENTS.md) has the rules for contributing, for people and agents alike.

## Host it yourself

It runs anywhere Next.js runs. If your address isn't designrift.vercel.app, set `NEXT_PUBLIC_SITE_URL` to it before building, because the generated commands and links contain it.

<details>
<summary>Add one rate limit for all server instances on Vercel</summary>

Each server instance allows 60 requests a minute per IP address and counts them in its own memory. For one limit across all instances, add a rule to the Vercel Firewall. This is optional:

```bash
vercel firewall rules add "Limit public API" \
  --condition '{"type":"path","op":"pre","value":"/api/"}' \
  --or \
  --condition '{"type":"path","op":"pre","value":"/r/"}' \
  --or \
  --condition '{"type":"path","op":"eq","value":"/init"}' \
  --or \
  --condition '{"type":"path","op":"eq","value":"/og"}' \
  --action rate_limit \
  --rate-limit-window 60 \
  --rate-limit-requests 60 \
  --rate-limit-keys ip \
  --yes

vercel firewall publish
```

Rules are drafts until you publish them. Run `vercel firewall diff` first to see what will change. The [Vercel documentation](https://vercel.com/docs/cli/firewall) explains every option.

</details>

## License and credits

Use it, change it, sell it, do whatever you like. The only condition is that copies of the code keep the notice with the name of Saif Pasha. That is the [MIT license](LICENSE). Themes you make with it are yours, and nobody has to be mentioned for them.

Made by [Saif Pasha](https://saifpasha.com). Found a bug or missing a preset? Open an [issue](https://github.com/thesaifpasha/designrift/issues).

- [Radix Colors](https://www.radix-ui.com/colors) by WorkOS: the scales, and the custom palette generator our engine is ported from
- [shadcn/ui](https://ui.shadcn.com): the components, the token names and the registry format

[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) has the full notices.
