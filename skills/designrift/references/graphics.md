Anything that draws can wear the theme, because a theme is a set of design tokens: colors with a name and a job. Illustrations, maps, charts, photos, 3D scenes and film then change with it, and switch between light and dark on their own. The technique doesn't matter: the [Video tab](https://designrift.vercel.app/editor#video) of the editor shows one theme as oil paint, pixel art, wool and real footage, and the [Game tab](https://designrift.vercel.app/editor#game) turns it into two games.

## Where the colors come from

On a web page, the tokens are CSS variables. Everything else reads them as JSON. `light` and `dark` hold every token as hex, and `scales` the numbered steps:

```bash
curl "https://designrift.vercel.app/api/theme?color=db0761&format=hex&scales=1"
```

The [editor](https://designrift.vercel.app/editor) also saves them as a palette file for Aseprite, Krita, GIMP and Inkscape, and as a LUT that grades footage in DaVinci Resolve, Premiere Pro or OBS. Both are behind **Use these colors**.

## Which color for what

| In the picture                              | Color                                                                                                                                                                 |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The main shape                              | `primary`                                                                                                                                                             |
| The one thing that should stand out         | `highlight`. Without a second color it equals `primary`, so don't put one on the other                                                                                |
| More shapes                                 | `chart-1` to `chart-5`. They differ in lightness, so they stay apart where they touch. In both modes, `chart-4` is closest to the page and `chart-5` farthest from it |
| Layers with depth, such as hills or shadows | The steps `primary-1` to `primary-12`                                                                                                                                 |
| The ground                                  | `secondary`, `muted`, `primary-2` or `primary-3`. For a loud one, `primary` or `highlight`                                                                            |
| Fine lines and lettering                    | `foreground`, or `primary-12` on a tinted ground                                                                                                                      |

The numbered steps only exist if the theme was installed with `scales=1`.

## SVG

Put the SVG into the page itself, because an `<img>` can't see the variables of the page. Then give each shape a class, or a variable where there is no Tailwind:

```html
<svg viewBox="0 0 120 120">
  <circle cx="60" cy="60" r="50" class="fill-highlight" />
  <path d="M30 80q30-50 60 0z" class="fill-primary" />
  <path d="M30 80h60" stroke-width="4" style="stroke: var(--chart-5)" />
</svg>
```

### Artwork that already has colors

1. List its colors and group them by hue. The strongest hue that is used often becomes `var(--primary)`, the next one `var(--chart-2)`, then `var(--chart-4)`.
2. A lighter shade is the same color mixed with the page: `color-mix(in oklab, var(--primary) 40%, var(--background))`. A darker one is mixed with the text: `color-mix(in oklab, var(--primary) 70%, var(--foreground))`.
3. White becomes `var(--background)` and black becomes `var(--foreground)`. Grays are mixes of the two.
4. Look at it in both modes.

The [Graphics tab](https://designrift.vercel.app/editor#graphics) of the editor does all of this in the browser: drop a photo, an SVG or a Lottie file, copy the result. Leave flags and other brands' logos alone, and photos that have to show the real colors, such as product photos.

### Day and night

Most pictures need nothing extra for dark mode. Depth is the exception. By day, far things are pale. At night, the horizon is the brightest part, so go through the steps the other way: `fill-primary-3 dark:fill-primary-8` for the farthest hill, `fill-primary-12 dark:fill-primary-1` for the nearest. What is only there at night gets `opacity-0 dark:opacity-100`.

## Photos, paintings and prints

Take the picture apart like a print shop: one gray mask for each ink. White lets the color through, black doesn't. The color itself is an ordinary background, so it follows the theme without any JavaScript.

```html
<div class="print">
  <div
    class="plate"
    style="background: var(--primary); mask-image: url(hair.avif)"
  ></div>
  <div
    class="plate"
    style="background: var(--foreground); mask-image: url(lines.avif)"
  ></div>
</div>
```

```css
.print {
  position: relative;
  background: var(--card); /* the paper */
}
.plate {
  position: absolute;
  inset: 0;
  mask-mode: luminance;
  mask-size: cover;
}
```

- **A drawing or an engraving** needs one mask, for the lines. Its brightness, inverted, is that mask.
- **A photo** needs two over a dark ground. The first one rises from black to white until the photo is half bright, and carries `primary`. The second one starts there and carries a pale color.
- **A painting or a poster** needs one for each color that means something. Find the main colors of the picture, give every pixel a share of each, and save each share as a mask. A script does this well.

A photo that turns into its negative at night looks wrong. Use colors that keep their brightness in both modes, such as `color-mix(in oklab, var(--primary), black 80%)` for the shadows.

## Lottie

Leave the file as it is. `lottie-web` draws SVG and writes each color into an attribute, and CSS wins over attributes:

```css
.my-animation [fill="rgb(215,38,61)"] {
  fill: var(--primary);
}
.my-animation [stroke="rgb(215,38,61)"] {
  stroke: var(--primary);
}
```

The colors are in the `fill`, `stroke` and `stop-color` attributes of the running animation. This works with the SVG renderer, which is the default, but not with players that draw on a canvas.

## Canvas, WebGL and film

They can't use variables directly. Read the values once, and again when the theme changes:

```ts
function readColors() {
  const style = getComputedStyle(document.documentElement)
  return {
    shape: style.getPropertyValue("--primary").trim(),
    ground: style.getPropertyValue("--secondary").trim(),
  }
}

let colors = readColors()
new MutationObserver(() => {
  colors = readColors()
  draw()
}).observe(document.documentElement, {
  attributeFilter: ["class", "data-theme"],
})
```

`class` changes with the mode and `data-theme` with the [theme switcher](https://designrift.vercel.app/docs/switching). A library that only takes hex colors needs a theme with `format=hex`.

### Film and 3D

- **Drawn with code:** draw every frame from the colors above, and the film changes while it plays.
- **3D:** the glaze, the paint and the light get their colors from the theme, not the finished picture. Then shadows and reflections stay believable. Mix in linear light.
- **A scene that is too heavy to render live:** light it in a 3D program such as Blender, then render it once for each group of lights, always in white, and save every result as a gray picture. A shader multiplies each picture with a color of the theme and adds them up, just as light does. Both places in the Game tab are made this way.
- **Real footage:** a fragment shader looks at the brightness of each pixel and puts a step of the theme in its place, from `primary-1` for the darkest parts to `primary-12` for the brightest. That is what a colorist does, only live. Without WebGL, record the film once for each theme.
- **A game:** every light in a scene gets a token instead of a fixed color, and so does the HUD. Text goes on the pairs that are made for it, such as `card-foreground` on `card`. Use `destructive` for danger, and add a shape or a word, so nobody has to see the color.
- **Pixel art:** keep the picture as numbers into a palette of 16 colors, and fill the palette from the theme.
