An app can ship several themes and let people choose. One command adds the themes and a small picker:

```bash
npx shadcn@latest add --yes "https://designrift.vercel.app/r/switcher.json?themes=stripe,claude,0e7490&radius=0.5"
```

`themes` takes 2 to 8 [presets](/docs/agents#presets) or hex colors. Choose ones that differ in hue, not only in shade. `radius` gives all of them the same corners, so the layout stays calm when the color changes. Here is the idea, applied to this website:

<!-- demo: switcher -->

## Set it up

The command adds the colors of every theme to your global stylesheet and creates `components/theme-switcher.tsx`. The first theme becomes your project's default, so you don't need to install one before. In a Next.js app, change the root layout:

```tsx
import { ThemeScript, ThemeSwitcher } from "@/components/theme-switcher"

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" data-theme="stripe" suppressHydrationWarning>
      <body>
        <ThemeScript />
        {children}
        <ThemeSwitcher />
      </body>
    </html>
  )
}
```

- `data-theme` sets the theme for new visitors. It also marks the active color in the picker.
- `ThemeScript` applies a saved choice before the first paint, so the page never flashes the wrong colors. A theme you have removed since is ignored.
- `suppressHydrationWarning` tells React that this attribute may differ from what the server sent.

`ThemeScript` runs from HTML the server sent. In an app rendered only in the browser, such as a plain Vite app, put this in the `<head>` of `index.html` instead:

```html
<script>
  try {
    const theme = localStorage.getItem("color-theme")
    if (theme) document.documentElement.dataset.theme = theme
  } catch {}
</script>
```

## Use your own control

The picker is a plain component in your project, so change it as you like. Or call the function behind it from a menu or settings page:

```tsx
import { setColorTheme } from "@/components/theme-switcher"

setColorTheme("claude")
```

A theme made from a hex color is named `color-` and the hex, such as `color-0e7490`.

## Light and dark

Theme and mode are separate. The theme is the `data-theme` attribute, dark mode is the class `dark` on `<html>`, and every theme has both modes. A mode toggle you already have keeps working. A section that stays dark on a light page, with its own `dark` class, follows the chosen theme too.

Switching only changes CSS variables. Nothing reloads, and your components don't render again.
