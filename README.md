<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/logo-dark.svg">
  <img src=".github/logo-light.svg" alt="designrift" height="52">
</picture>

### One color in. A whole world out.

designrift is a coloring engine. It grows one color into a full set of design tokens: colors with a name and a job,
tuned for light and dark. A token doesn't care what it paints. Give the same set to an app, a poster, a film or a game.
Free, with no account and no key.

[Website](https://designrift.vercel.app) · [Editor](https://designrift.vercel.app/editor) · [Docs](https://designrift.vercel.app/docs) · [Presets](https://designrift.vercel.app/editor#presets)

<a href="https://designrift.vercel.app">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/board-dark.png">
    <img src=".github/board-light.png" alt="A shop app in one theme, light on one side of a slanted cut and dark on the other">
  </picture>
</a>

</div>

## Let your agent do it

Install the skill:

```bash
npx skills add thesaifpasha/designrift
```

Then say what you want, in your own words:

```text
Make this app feel like a late-night jazz club.
```

Your agent picks the colors, installs the theme and replaces colors that would ignore it. If you'd rather not install a skill, paste this instead:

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

Or choose by eye in the [editor](https://designrift.vercel.app/editor) and copy the command it gives you.

Only the theme in your global stylesheet changes. If you would rather not have it edited, the theme also comes [as a file](https://designrift.vercel.app/docs#as-a-file) you import with one line.

## Over 150 presets

<a href="https://designrift.vercel.app/editor#presets">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/presets-dark.svg">
    <img src=".github/presets-light.svg" alt="The designrift symbol painted in the colors of every preset">
  </picture>
</a>

From Stripe, Linear and Spotify to Dracula, Nord and Game Boy. The names say whose public style inspired a preset. We are not affiliated with any of them.

## Color is bigger than buttons

<a href="https://designrift.vercel.app/editor#game">
  <img src=".github/games.jpg" alt="A shooter in a moon hangar and a boss fight on a frozen pass, each in four themes">
</a>

Tokens are names, and anything that draws can use them. The editor shows one theme as oil paint, wool, real footage and [two games you can play](https://designrift.vercel.app/editor#game), where every light in the scene follows your color. [The guide](https://designrift.vercel.app/docs/graphics) shows how to do it with your own work.

The editor hands the colors over in the form you need: a theme for [shadcn/ui](https://ui.shadcn.com), a palette file for Aseprite, Krita, GIMP and Inkscape, a LUT for footage, or JSON for everything else.

## What you get

- **Light and dark**, each tuned on its own instead of inverted.
- **Text you can read.** Every pair of text and background meets WCAG AA. The tests check it across the whole range of colors.
- **All the small states:** hover, pressed, focus and selected, plus colors for success, warning, info and errors.
- **Charts that match**, in up to two colors.
- **Every tool:** a theme for shadcn/ui, a palette file, a LUT for video editors, or JSON.
- **Every base of shadcn/ui:** UI SDK, Base UI, Radix and React Aria.
- **Nothing to depend on.** You get plain CSS variables. Delete us and your theme stays.

## Use the API

Everything is a plain URL. Ask for a theme and you get its tokens, its contrast and the commands to install it:

```bash
curl "https://designrift.vercel.app/api/theme?color=635bff&tint=none"
```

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
