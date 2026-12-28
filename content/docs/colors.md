There is no AI and no randomness in DesignRift. A theme is calculated from your parameters, step by step, and the code is open.

## It starts with Radix

The heart of it is the [custom palette generator by Radix](https://www.radix-ui.com/colors/custom), which we ported from its open source code. It takes your color and blends the closest of the hand-tuned Radix scales into a new one with 12 steps. Each step has a job.

<!-- demo: scales -->

| Steps     | Made for                                    |
| --------- | ------------------------------------------- |
| 1 and 2   | Backgrounds                                 |
| 3 to 5    | Fills: at rest, hovered, pressed            |
| 6 to 8    | Borders, from quiet to strong               |
| 9 and 10  | Solid color, such as buttons, and its hover |
| 11 and 12 | Text                                        |

One scale comes from your brand color and one is gray. A `secondary` color adds a third. Most of the theme's tokens are picked from these steps.

## Tint colors the page

Plain gray looks lifeless next to a warm brand color. Tint decides how much color goes into the page, cards, borders and grays. Try it on this website:

<!-- demo: tint -->

The hue comes from your brand color, or from `canvas` if you set one. A muted color tints less than a vivid one, and pure gray doesn't tint at all. Radix tunes its scales for nearly neutral pages, so on a tinted page we raise the color in fills and borders to match. Otherwise a golden page would get dusty gray buttons.

## Dark mode is its own theme

Dark colors aren't light colors turned around. They come from their own Radix scales, on a dark page with the same hue. Whatever floats higher is lighter: a card is lighter than the page, and a menu is lighter than a card.

The brand color stays the same in both modes when it can. A black brand color turns nearly white in the dark. A deep navy or burgundy is lightened only until its button stands out, so it still looks like your brand.

## Then we check the contrast

Radix scales are good, but no scale can promise that text is readable on every page color. So we measure each pair of text and background and move the text lighter or darker until it reaches WCAG AA. [States and contrast](/docs/contrast) lists the pairs and the limits.

## Status and chart colors

Success, warning and info start from Radix green, amber and blue. In a quiet palette they are toned down, so a badge doesn't shout in a calm app. Destructive starts from Radix red.

Charts use five steps with clearly different lightness and slightly different hues. They look like one family and stay apart without color vision.

## Credit

The scale generator is the work of the [Radix](https://www.radix-ui.com) team at WorkOS, used under the MIT license. Tints, surfaces, states, statuses, charts and the contrast rule are ours. The code is in [lib/engine](https://github.com/thesaifpasha/designrift/tree/master/lib/engine).
