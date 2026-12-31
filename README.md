<div align="center">

<a href="https://www.designrift.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/logo-dark.svg">
    <img src=".github/logo-light.svg" alt="designrift" height="52">
  </picture>
</a>

# The coloring engine for AI agents

Give your agent one brand color. One URL returns 54 semantic design tokens in light and dark, with text contrast checked against WCAG AA. Use JSON for graphics, film and games, or CSS for apps. [Quick start for agents](https://www.designrift.dev/index.md).

**[Website](https://www.designrift.dev) · [Editor](https://www.designrift.dev/editor) · [Play the games](https://www.designrift.dev/editor#game) · [Docs](https://www.designrift.dev/docs)**

English · [Español](.github/readme/README.es.md) · [Português](.github/readme/README.pt-BR.md) · [Français](.github/readme/README.fr.md) · [Deutsch](.github/readme/README.de.md) · [日本語](.github/readme/README.ja.md) · [简体中文](.github/readme/README.zh-CN.md) · [हिन्दी](.github/readme/README.hi.md)

<a href="https://www.designrift.dev/editor#game">
  <img src=".github/readme/games.webp" alt="A shooter in a moon hangar and a boss fight on a frozen pass change their colors, and below them one color with its steps">
</a>

<sub>Nobody repainted anything. Every light in these two games is a design token, and only the color at the bottom changes. You can play both.</sub>

</div>

## If you can see it, you can color it

`#db0761` says how something looks. `primary` says what it does. An app asks for `primary`, and so can a brush, a thread of wool or a lamp on the moon. That is why one set of tokens works everywhere.

<a href="https://www.designrift.dev/#graphics">
  <img src=".github/readme/films.webp" alt="Oil paint, pixel art, pottery, a woodblock print, a jellyfish, knitting, a galloping horse, marbled paper and an anime girl, all in the same colors">
</a>

Nine techniques, one set of tokens, and all of them change color while they play. [The guide](https://www.designrift.dev/docs/graphics) shows how to do it with your own work.

## Take the colors home

Pick a color in the [editor](https://www.designrift.dev/editor), press **Use these colors** and say what you are coloring:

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
Read https://www.designrift.dev/llms.txt and make this app feel like a late-night jazz club.
```

## Or do it yourself

In a project that uses shadcn/ui, install a preset by its name:

```bash
npx shadcn@latest add --yes "https://www.designrift.dev/r/dracula.json"
```

Or start from your own color:

```bash
npx shadcn@latest add --yes "https://www.designrift.dev/r/theme.json?color=d99a00&tint=full"
```

For everything else, fetch the tokens:

```bash
curl "https://www.designrift.dev/api/theme?color=d99a00&format=hex&scales=1"
```

Only the colors in your global stylesheet change. If you would rather not have it edited, the theme also comes [as a file](https://www.designrift.dev/docs#as-a-file) you import with one line.

## Over 150 presets

<a href="https://www.designrift.dev/editor#presets">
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
- **No runtime package.** Use the colors directly as CSS variables or JSON values.

The [docs](https://www.designrift.dev/docs) cover every parameter and token, contrast, and switching themes while an app runs.

## License and credits

The code is licensed under the [MIT License](LICENSE). Keep Saif Pasha’s copyright notice and the license text in copies or substantial portions of the code. Themes you create are yours.

Made by [Saif Pasha](https://saifpasha.com). Found a bug or missing a preset? Open an [issue](https://github.com/thesaifpasha/designrift/issues).

See [AGENTS.md](AGENTS.md) for contribution guidelines.

- [Radix Colors](https://www.radix-ui.com/colors) by WorkOS: the scales, and the custom palette generator our engine is ported from
- [shadcn/ui](https://ui.shadcn.com): the components, the token names and the registry format

[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) has the full notices.
