DesignRift turns one color into a complete light and dark theme for shadcn/ui. You get every surface, border, hover and pressed state, chart and status color, and text that passes WCAG AA. It is free, and there is no account and no key.

## With a coding agent

Install the skill in your project:

```bash
npx skills add thesaifpasha/designrift
```

Then ask for what you want, in your own words:

```text
Give this app a warm, golden theme. It's a shop for honey.
```

The agent picks the parameters, installs the theme and replaces colors that would ignore it. If you don't want to install a skill, paste this instead:

```text
Read https://designrift.vercel.app/llms.txt and give this app a theme that suits what it does.
```

## By hand

If your project already uses shadcn/ui, run one command. This one installs the preset named after Linear, a muted indigo on cool grays:

```bash
npx shadcn@latest add --yes "https://designrift.vercel.app/r/linear.json"
```

For your own color, use the longer form. The [editor](/editor) lets you choose by eye and gives you the finished command:

```bash
npx shadcn@latest add --yes "https://designrift.vercel.app/r/theme.json?color=d99a00&tint=full&radius=0.75"
```

Both change the theme in your global stylesheet and leave your components alone.

## As a file

If you don't want your stylesheet edited, keep the theme in a file of its own. Save it next to your global stylesheet, for example in `app`:

```bash
curl "https://designrift.vercel.app/api/theme.css?preset=stripe" -o app/designrift.css
```

Then add this line to the global stylesheet, below the other imports:

```css
@import "./designrift.css";
```

The file overrides the theme you have, in light and dark. Remove the line and your old look is back.

The file wins over every other theme. Before you install one with the command, or add the theme switcher, remove the line.

## A new project

This creates a project with the theme already in it:

```bash
npx shadcn@latest init --name my-app --template next --preset "https://designrift.vercel.app/init?color=d99a00&tint=full&radius=0.75"
```

## The three settings that matter

- **Color** is your brand color. Buttons, links, focus rings and charts come from it.
- **Tint** is how much of that color the backgrounds carry: `none`, `soft`, `rich` or `full`.
- **Radius** is how round the corners are, from `0` to `2` rem.

Everything else is optional. The [API reference](/docs/api) lists all parameters.

## Other projects

DesignRift also works with Tailwind v3, without shadcn/ui and without Tailwind. [Other setups](/docs/setup) shows how.

## After installing

Dark colors apply when `<html>` has the class `dark`, so your app needs a visible toggle that sets it. Then look for colors written directly into your components, such as `bg-blue-500` or `#fff`. They won't follow the theme until you replace them with [tokens](/docs/tokens).
