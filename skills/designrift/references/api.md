All endpoints answer `GET` requests, need no key and allow requests from any website. Quote URLs in a shell, because they contain `&`.

## Endpoints

| URL                | What you get                                                                   |
| ------------------ | ------------------------------------------------------------------------------ |
| `/api/theme`       | The theme as JSON, with contrast, adjustments and install commands             |
| `/api/theme.css`   | The theme as a file, `designrift.css`, that a stylesheet can import            |
| `/api/presets`     | The presets, which are ready-made themes with a name. A search or a short list |
| `/r/theme.json`    | A shadcn registry item for `npx shadcn add`                                    |
| `/r/<preset>.json` | The same for a preset, such as `/r/linear.json`                                |
| `/r/registry.json` | The shadcn registry index                                                      |
| `/r/switcher.json` | A theme switcher with several themes                                           |
| `/init`            | A project setup for `npx shadcn init`                                          |

The base URL is `https://designrift.vercel.app`.

## Theme parameters

These work on `/api/theme`, `/api/theme.css`, `/r/theme.json`, `/r/<preset>.json` and `/init`. Pass `color` or `preset`. Everything else is optional.

| Parameter     | Values                         | Default | What it does                                                                                         |
| ------------- | ------------------------------ | ------- | ---------------------------------------------------------------------------------------------------- |
| `color`       | a color                        | none    | Brand color: buttons, links, focus rings and charts                                                  |
| `preset`      | a name                         | none    | Starts from a ready-made theme, on any of these URLs. Other parameters override it                   |
| `tint`        | `none`, `soft`, `rich`, `full` | `soft`  | How much color backgrounds, cards and borders carry                                                  |
| `radius`      | `0` to `2`                     | `0.625` | Corner radius in rem                                                                                 |
| `canvas`      | a color                        | `color` | Where backgrounds and grays take their hue from                                                      |
| `secondary`   | a color                        | gray    | Hue of secondary buttons and of `chart-2` and `chart-4`                                              |
| `destructive` | a color                        | red     | Hue of errors and dangerous actions                                                                  |
| `success`     | a color                        | green   | Hue of the success status                                                                            |
| `warning`     | a color                        | amber   | Hue of the warning status                                                                            |
| `info`        | a color                        | blue    | Hue of the info status                                                                               |
| `exact`       | `1`                            | off     | Never changes `color`, in either mode, even where it is hard to see. Only black and white still flip |
| `format`      | `oklch`, `hex`, `hsl`          | `oklch` | How values are written. `hsl` gives bare channels for Tailwind v3                                    |
| `scales`      | `1`                            | off     | Adds the 12-step scales, such as `primary-1` to `primary-12`                                         |

Write colors as hex without the `#`, such as `d4a017`. Any other CSS color works when it is URL-encoded, such as `oklch(0.6%200.2%2030)`.

## GET /api/theme

```bash
curl "https://designrift.vercel.app/api/theme?color=3b82f6&format=hex"
```

```json
{
  "name": "designrift-3b82f6",
  "spec": { "color": "#3b82f6", "tint": "soft", "radius": 0.625 },
  "install": "npx shadcn@latest add ...",
  "create": "npx shadcn@latest init ...",
  "css": "https://designrift.vercel.app/api/theme.css?color=3b82f6",
  "editor": "https://designrift.vercel.app/editor?color=3b82f6",
  "contrast": { "minimum": 4.52, "passesAA": true },
  "adjustments": [
    {
      "mode": "light",
      "from": "#3b82f6",
      "to": "#2b72e5",
      "reason": "Darkened so white text on it passes WCAG AA."
    }
  ],
  "light": { "background": "#fbfcff", "primary": "#2b72e5" },
  "dark": { "background": "#0b0d11", "primary": "#2b72e5" }
}
```

The example is shortened. `light` and `dark` hold every token. `adjustments` has at most one entry per mode, `from` the brand color `to` the button color. It is empty when the color was used as given.

## GET /api/theme.css

```bash
curl "https://designrift.vercel.app/api/theme.css?preset=stripe&radius=0"
```

Save it as `designrift.css` next to the global stylesheet and import it there. The file holds the light and dark colors, and for Tailwind v4 a class for every token and the rules for hovered and pressed buttons and selected text. With `format=hsl` it holds only the colors.

Its selectors are doubled, `:root:root` and `.dark.dark`, so it overrides the theme a project already has.

## GET /api/presets

```bash
curl "https://designrift.vercel.app/api/presets?q=coffee"
```

| Parameter | Values    | What it does                                           |
| --------- | --------- | ------------------------------------------------------ |
| `q`       | words     | Matches names, tags and descriptions, best match first |
| `near`    | a color   | Sorts by distance to this color. Wins over `q`         |
| `limit`   | 1 or more | The most results to return. 10 for a search            |

A search returns `slug`, `name`, `description`, `tags`, `spec` and `install` for each preset. Without `q` or `near` you get all of them, with only `slug` and `description`. `q` compares words and doesn't know meaning. When nothing matches, `count` is 0 and `hint` says what to do.

## GET /r/theme.json

```bash
npx shadcn@latest add --yes "https://designrift.vercel.app/r/theme.json?color=d4a017&tint=full"
npx shadcn@latest add --yes "https://designrift.vercel.app/r/linear.json"
```

## GET /r/switcher.json

```bash
npx shadcn@latest add --yes "https://designrift.vercel.app/r/switcher.json?themes=stripe,claude,0e7490&radius=0.5"
```

| Parameter | Values                                            | What it does                                                       |
| --------- | ------------------------------------------------- | ------------------------------------------------------------------ |
| `themes`  | 2 to 8 presets or hex colors, separated by commas | The themes to include. The first one becomes the project's default |
| `radius`  | `0` to `2`                                        | Gives all of them the same corners. Without it, each keeps its own |

## GET /init

```bash
npx shadcn@latest init --name my-app --template next --preset "https://designrift.vercel.app/init?color=d4a017"
```

It also passes shadcn's own settings through: `base`, `style`, `template`, `baseColor`, `theme`, `iconLibrary`, `font`, `fontHeading`, `chartColor`, `menuColor`, `menuAccent`, `rtl` and `pointer`. The theme's colors win over `baseColor`, `theme` and `chartColor`.

## Errors and limits

| Status | Meaning                                                                                            |
| ------ | -------------------------------------------------------------------------------------------------- |
| 400    | A parameter is missing, unknown or invalid. `error` says what to fix and what the endpoint accepts |
| 404    | There is no preset with that name                                                                  |
| 429    | More than 60 requests in a minute from one IP address. Wait for `Retry-After` seconds              |
| 502    | shadcn's own server did not answer. Only on `/init`                                                |

```json
{
  "error": "\"tint\" must be one of none, soft, rich, full.",
  "docs": "https://designrift.vercel.app/llms.txt"
}
```

The same URL always returns the same theme, so answers are cached. Browsers keep them for an hour.
