Every token is a CSS variable, such as `--primary`, and a Tailwind class, such as `bg-primary`. Each has a light and a dark value under the same name, so you rarely need `dark:`.

Four text classes are special: `text-primary`, `text-success`, `text-warning` and `text-info`. They use the readable shade in `--primary-text`, `--success-text` and so on, while `bg-primary` and the others keep the fill color. So write `text-primary`, not `text-primary-text`.

## Surfaces and text

| Token                | Use                                                                                                              |
| -------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `background`         | The page                                                                                                         |
| `foreground`         | Text on the page                                                                                                 |
| `card`               | Cards and panels                                                                                                 |
| `card-foreground`    | Text on cards                                                                                                    |
| `popover`            | Menus, dialogs and tooltips                                                                                      |
| `popover-foreground` | Text on those                                                                                                    |
| `muted`              | Quiet areas, table headers, skeletons                                                                            |
| `muted-foreground`   | Secondary text, captions, placeholders. Safe on `background`, `card`, `popover`, `muted`, `accent` and `sidebar` |
| `invert`             | A block that stands out against the page                                                                         |
| `invert-foreground`  | Text on `invert`                                                                                                 |

## Brand and actions

| Token                  | Use                                                                                                                                          |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `primary`              | Fill of the main button and other key elements                                                                                               |
| `primary-foreground`   | Text on `primary`, also when hovered or pressed                                                                                              |
| `primary-hover`        | Fill under the pointer: `hover:bg-primary-hover`. Same hue as `primary`                                                                      |
| `primary-active`       | Fill while pressed, one step further: `active:bg-primary-active`                                                                             |
| `primary-text`         | Write `text-primary`. A readable shade of the brand color for links and icons, safe on `background`, `card`, `popover`, `muted` and `accent` |
| `secondary`            | Fill of secondary buttons                                                                                                                    |
| `secondary-foreground` | Text on `secondary` in every state                                                                                                           |
| `secondary-hover`      | Fill under the pointer                                                                                                                       |
| `secondary-active`     | Fill while pressed                                                                                                                           |
| `accent`               | Highlighted rows and menu items                                                                                                              |
| `accent-foreground`    | Text on `accent` in every state                                                                                                              |
| `accent-hover`         | A highlighted row under the pointer                                                                                                          |
| `accent-active`        | A row while pressed                                                                                                                          |
| `highlight`            | The second color at full strength, for a hero button, a promo badge or an illustration. Without a second color it equals `primary`           |
| `highlight-foreground` | Text on `highlight` in every state                                                                                                           |
| `highlight-hover`      | Fill under the pointer                                                                                                                       |
| `highlight-active`     | Fill while pressed                                                                                                                           |

## Lines and focus

| Token          | Use                                                                       |
| -------------- | ------------------------------------------------------------------------- |
| `border`       | Borders and dividers                                                      |
| `border-hover` | Border of an input or card under the pointer: `hover:border-border-hover` |
| `input`        | Borders of form fields                                                    |
| `ring`         | Focus rings                                                               |

## Statuses

| Token                | Use                                                                                                                     |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `destructive`        | Errors and dangerous actions: `text-destructive`, or `bg-destructive/10 text-destructive`                               |
| `success`            | Fill of a success badge or banner                                                                                       |
| `success-foreground` | Text on `success` and on `bg-success/10`                                                                                |
| `success-text`       | Write `text-success`. Success text and icons on the page, and on `bg-success/10` for a quiet badge that keeps its color |
| `warning`            | Fill of a warning badge or banner                                                                                       |
| `warning-foreground` | Text on `warning` and on `bg-warning/10`                                                                                |
| `warning-text`       | Write `text-warning`. Warning text and icons on the page, and on `bg-warning/10` for a quiet badge that keeps its color |
| `info`               | Fill of an info badge or banner                                                                                         |
| `info-foreground`    | Text on `info` and on `bg-info/10`                                                                                      |
| `info-text`          | Write `text-info`. Info text and icons on the page, and on `bg-info/10` for a quiet badge that keeps its color          |

## Charts

| Token     | Use                                                      |
| --------- | -------------------------------------------------------- |
| `chart-1` | First series, closest to the brand color                 |
| `chart-2` | Second series. Takes the `secondary` hue if there is one |
| `chart-3` | Third series                                             |
| `chart-4` | Fourth series. Takes the `secondary` hue if there is one |
| `chart-5` | Fifth series                                             |

The five differ in lightness as well as hue, so they stay apart without color vision.

## Sidebar

| Token                        | Use                         |
| ---------------------------- | --------------------------- |
| `sidebar`                    | Sidebar background          |
| `sidebar-foreground`         | Text in the sidebar         |
| `sidebar-primary`            | Fill of its key element     |
| `sidebar-primary-foreground` | Text on that                |
| `sidebar-accent`             | The current or hovered item |
| `sidebar-accent-foreground`  | Text on that item           |
| `sidebar-border`             | Lines in the sidebar        |
| `sidebar-ring`               | Focus rings in the sidebar  |

## Shape

`--radius` is the corner radius in rem. shadcn derives `rounded-sm`, `rounded-md`, `rounded-lg` and `rounded-xl` from it, so use those classes. With radius 0 they are all square. Only `rounded-md` and smaller, meant for buttons, fields and tags, can turn into a pill. `rounded-lg` and up stop at 1 to 1.375rem, so choice cards, chat bubbles and other things with more than one line never do.

## Scales

With `scales=1` you also get the raw 12-step scales: `primary-1` to `primary-12`, `gray-1` to `gray-12`, and `secondary-1` to `secondary-12` if the theme has a second color. Steps 1 and 2 suit backgrounds, 3 to 5 fills and their states, 6 to 8 borders, 9 and 10 solid color, 11 and 12 text. Prefer the named tokens. Only they are checked for contrast.
