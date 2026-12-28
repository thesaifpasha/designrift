Most themes stop at the resting color. DesignRift also gives you a real color for hover and pressed, and a separate shade for text.

<!-- demo: states -->

## Hover and pressed

By default, shadcn/ui fades a button when you point at it, and nothing changes when you press it. DesignRift adds solid colors for both. They keep the button's hue, and pressed goes further than hover. Text on the button passes AA in all three states.

You don't have to edit shadcn's buttons. Their code still says `hover:bg-primary/80`, but a rule in your stylesheet gives that class a solid color. On Tailwind v3 you [change the classes](/docs/setup) instead. For elements you style yourself, write:

```html
<button
  class="bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active"
>
  Save
</button>
```

`secondary`, `accent` and `highlight` work the same way. Inputs and cards have `hover:border-border-hover`.

## Text in your brand color

A good button color is often too light to read as text. So `text-primary` uses its own shade of your brand color, dark enough on light pages and light enough on dark ones. `bg-primary` stays the button color. `text-success`, `text-warning` and `text-info` work the same way. Behind these classes are variables such as `--primary-text`, but you don't need a class like `text-primary-text`.

## What we check

Every theme is measured in light and dark. These pairs reach at least 4.5:1, which is WCAG AA for normal text:

- `foreground` on the page, cards and popovers.
- `muted-foreground` on the page, cards, popovers, `muted`, `accent` and the sidebar.
- The `-foreground` of `primary`, `secondary`, `accent` and `highlight` on its fill, also hovered and pressed.
- `text-primary` on the page, cards, popovers, `muted` and `accent`.
- `text-destructive` on the page, cards and popovers.
- `text-success`, `text-warning` and `text-info` on the page and cards.
- The `-foreground` of `success`, `warning` and `info` on its fill.

`/api/theme` reports the lowest value as `contrast.minimum`.

## When your color has to change

We use your color as it is whenever we can. The button gets a different shade in three cases:

- **White text just misses AA**, as on `#3b82f6`. If a small step darker fixes it, we take that step. If it would take a big one, as with orange or yellow, the button keeps your color and gets dark text.
- **The button would sink into the page.** A dark brand is lightened in dark mode until its button stands out, and no further. Navy stays navy. A very pale color may get slightly darker in light mode.
- **Your color is black or white.** It flips between modes: black buttons on a light page, nearly white ones on a dark page.

`/api/theme` lists these changes under `adjustments`, with at most one entry per mode.

Add `exact=1` to keep your color in both modes, even where the button is hard to see. Only black and white still flip.

## What this doesn't cover

- **Borders.** They are quiet on purpose. Don't let a border be the only sign that something is a control.
- **Charts.** The five colors differ in lightness, but they aren't text colors. Label your series.
- **White text on `bg-destructive`.** Use `bg-destructive/10 text-destructive`.
- **Your own combinations.** Text on images, faded text such as `text-foreground/80`, and pairs not listed above are yours to check.
- **Everything else in accessibility.** Contrast is one part. Labels, focus order and keyboard use still depend on your app.
