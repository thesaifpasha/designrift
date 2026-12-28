The `add` command needs shadcn/ui on Tailwind v4 and edits the global stylesheet. Here are the other ways. Replace the parameters in each URL with your own.

## The theme file

A theme can also stay in a file of its own. Your stylesheet gets one new line, and removing that line brings the old look back. Save the file next to the global stylesheet, for example in `app`:

```bash
curl "https://designrift.vercel.app/api/theme.css?color=3b82f6&tint=soft&radius=0.5" -o app/designrift.css
```

Then import it in the global stylesheet, below the other imports:

```css
@import "./designrift.css";
```

It overrides the colors and corners the project already has, in light and dark, so there is nothing to delete.

The file wins over every other theme. Before you install one with the command, or add the theme switcher, remove the line.

## Tailwind v4 without shadcn/ui

Use the theme file. It also gives every token a Tailwind class. Then add this to the global stylesheet, below the imports:

```css
@custom-variant dark (&:is(.dark *));

body {
  @apply bg-background text-foreground;
}
```

## Tailwind v3 with shadcn/ui

Don't use the `add` command. Use the theme file with `format=hsl`, which is what v3 expects:

```bash
curl "https://designrift.vercel.app/api/theme.css?color=3b82f6&tint=soft&radius=0.5&format=hsl" -o app/designrift.css
```

Import it at the very top of the global stylesheet. CSS ignores an import that comes after other rules, and here those start with `@tailwind base`:

```css
@import "./designrift.css";

@tailwind base;
```

Then teach `tailwind.config` the new names. shadcn's own are already there:

```js
const hsl = (name) => `hsl(var(--${name}))`
const pick = (names, value) => Object.fromEntries(names.map((name) => [name, value(name)]))
const pair = (fill, name) => ({ DEFAULT: hsl(fill), foreground: hsl(`${name}-foreground`) })
const statuses = ["success", "warning", "info"]

// In theme.extend:
colors: {
  ...pick(["primary-hover", "primary-active", "secondary-hover", "secondary-active"], hsl),
  ...pick(["accent-hover", "accent-active", "border-hover"], hsl),
  ...pick(["highlight-hover", "highlight-active"], hsl),
  ...pick([...statuses, "highlight", "invert"], (name) => pair(name, name)),
},
textColor: pick(["primary", ...statuses], (name) => pair(`${name}-text`, name)),
```

With v3, the file has no rule for shadcn's own buttons. In `button.tsx`, change `hover:bg-primary/90` to `hover:bg-primary-hover` and `active:bg-primary-active`. Change `hover:bg-secondary/80` to `hover:bg-secondary-hover` and `active:bg-secondary-active`.

## No Tailwind

Get the theme file with `format=hex` and delete everything below its `.dark.dark` block, because the rest is for Tailwind. Import what is left and read the variables directly:

```css
button {
  color: var(--primary-foreground);
  background: var(--primary);
}
button:hover {
  background: var(--primary-hover);
}
```

For text in the brand color use `var(--primary-text)`.

## Laravel

Laravel creates the project itself, with shadcn/ui on Radix. Then install the theme as usual:

```bash
laravel new my-app --react
cd my-app
npx shadcn@latest add --yes "https://designrift.vercel.app/r/theme.json?color=3b82f6&tint=soft&radius=0.5"
```
