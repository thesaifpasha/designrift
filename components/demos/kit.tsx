"use client"

import { useRef } from "react"

import { cn } from "@/lib/utils"

import {
  CheckoutTile,
  DeliveryTile,
  TotalsTile,
  UploadsTile,
} from "./kit-checkout"
import {
  CodeTile,
  PickupTile,
  ProductTile,
  SaleDaysTile,
  SettingsTile,
  SignTile,
} from "./kit-fields"
import { GlazeTile } from "./kit-glaze"
import { HoldTile, LabelTile, OpenTile, PlanTile, StatusTile } from "./kit-loud"
import { AlertsTile, InboxTile } from "./kit-news"
import { PollTile, RatingTile, ReactionsTile, TeamTile } from "./kit-people"
import { CatalogTile, PhotoTile, VaseTile } from "./kit-shop"
import {
  BellTile,
  ButtonsTile,
  FinderTile,
  PackingTile,
  ShortcutsTile,
} from "./kit-tools"
import {
  type Brick,
  Column,
  DriftStyle,
  EdgeBrick,
  useColumns,
  useWallActions,
  WallProvider,
} from "./kit-wall"

const TILES = {
  alerts: AlertsTile,
  bell: BellTile,
  buttons: ButtonsTile,
  catalog: CatalogTile,
  checkout: CheckoutTile,
  code: CodeTile,
  delivery: DeliveryTile,
  finder: FinderTile,
  glaze: GlazeTile,
  hold: HoldTile,
  inbox: InboxTile,
  label: LabelTile,
  open: OpenTile,
  packing: PackingTile,
  photo: PhotoTile,
  pickup: PickupTile,
  plan: PlanTile,
  poll: PollTile,
  product: ProductTile,
  rating: RatingTile,
  reactions: ReactionsTile,
  sale: SaleDaysTile,
  settings: SettingsTile,
  shortcuts: ShortcutsTile,
  sign: SignTile,
  status: StatusTile,
  team: TeamTile,
  totals: TotalsTile,
  uploads: UploadsTile,
  vase: VaseTile,
}
type TileId = keyof typeof TILES

/* These have a picture, which takes the room that is left in a column. */
const STRETCHY: TileId[] = ["catalog", "glaze", "photo", "vase"]

type Stack = { drift: number; top?: Brick; tiles: TileId[]; bottom?: Brick }

/*
 * The wall is laid by hand for each number of columns, so colors and heights
 * alternate. Neighbors never drift alike. On a phone, the strongest come first.
 */
const WALLS: Record<1 | 2 | 3 | 4 | 5, Stack[]> = {
  1: [
    {
      drift: 0,
      // prettier-ignore
      tiles: [
        "open", "plan", "vase", "status", "sale", "rating", "label", "catalog",
        "buttons", "pickup", "checkout", "bell", "finder", "glaze", "alerts",
        "packing", "sign", "team", "poll", "inbox", "totals", "hold",
        "reactions", "uploads", "photo", "product", "code", "settings",
        "delivery", "shortcuts",
      ],
    },
  ],
  2: [
    {
      drift: 0,
      top: { product: "Wool throw", ground: "secondary", height: 44 },
      // prettier-ignore
      tiles: [
        "open", "finder", "vase", "alerts", "bell", "reactions", "sign",
        "settings", "code", "status", "team", "hold", "uploads", "packing",
        "shortcuts",
      ],
      bottom: { product: "Stoneware mug", ground: "highlight", height: 72 },
    },
    {
      drift: 200,
      top: { product: "Paper globe lamp", ground: "tint", height: 116 },
      // prettier-ignore
      tiles: [
        "plan", "checkout", "rating", "pickup", "totals", "glaze", "sale",
        "buttons", "label", "inbox", "catalog", "delivery", "poll", "photo",
        "product",
      ],
      bottom: { product: "Paper globe lamp", ground: "invert", height: 96 },
    },
  ],
  3: [
    {
      drift: 180,
      top: { product: "Wool throw", ground: "secondary", height: 44 },
      // prettier-ignore
      tiles: [
        "open", "finder", "vase", "alerts", "bell", "reactions", "sign",
        "settings", "shortcuts", "label", "code",
      ],
      bottom: { product: "Stoneware mug", ground: "highlight", height: 72 },
    },
    {
      drift: 0,
      top: { product: "Paper globe lamp", ground: "tint", height: 132 },
      // prettier-ignore
      tiles: [
        "checkout", "rating", "pickup", "totals", "glaze", "hold", "inbox",
        "catalog", "delivery", "poll",
      ],
      bottom: { product: "Paper globe lamp", ground: "invert", height: 96 },
    },
    {
      drift: 220,
      top: { product: "Glazed bud vase", ground: "primary", height: 76 },
      // prettier-ignore
      tiles: [
        "plan", "buttons", "sale", "team", "status", "uploads", "packing",
        "photo", "product",
      ],
      bottom: { product: "Enamel stockpot", ground: "tint", height: 60 },
    },
  ],
  4: [
    {
      drift: 220,
      top: { product: "Wool throw", ground: "secondary", height: 44 },
      // prettier-ignore
      tiles: [
        "open", "finder", "vase", "alerts", "bell", "reactions", "label",
        "settings",
      ],
      bottom: { product: "Stoneware mug", ground: "highlight", height: 72 },
    },
    {
      drift: 0,
      top: { product: "Paper globe lamp", ground: "tint", height: 132 },
      // prettier-ignore
      tiles: [
        "checkout", "rating", "pickup", "totals", "glaze", "product",
      ],
      bottom: { product: "Paper globe lamp", ground: "invert", height: 96 },
    },
    {
      drift: 220,
      top: { product: "Glazed bud vase", ground: "primary", height: 76 },
      // prettier-ignore
      tiles: [
        "plan", "buttons", "sale", "uploads", "shortcuts", "code", "packing",
        "photo",
      ],
      bottom: { product: "Enamel stockpot", ground: "primary", height: 60 },
    },
    {
      drift: 120,
      top: { product: "Ribbed pasta bowl", ground: "invert", height: 108 },
      // prettier-ignore
      tiles: [
        "team", "catalog", "status", "inbox", "sign", "poll", "hold",
        "delivery",
      ],
      bottom: { product: "Oak chopping board", ground: "tint", height: 84 },
    },
  ],
  5: [
    {
      drift: 160,
      top: { product: "Wool throw", ground: "secondary", height: 44 },
      tiles: ["open", "finder", "vase", "alerts", "bell", "reactions"],
      bottom: { product: "Stoneware mug", ground: "highlight", height: 72 },
    },
    {
      drift: 0,
      top: { product: "Paper globe lamp", ground: "tint", height: 132 },
      tiles: ["checkout", "rating", "pickup", "totals", "glaze", "label"],
      bottom: { product: "Paper globe lamp", ground: "invert", height: 96 },
    },
    {
      drift: 200,
      top: { product: "Glazed bud vase", ground: "primary", height: 76 },
      tiles: ["plan", "buttons", "sale", "uploads", "shortcuts", "packing"],
      bottom: { product: "Enamel stockpot", ground: "primary", height: 60 },
    },
    {
      drift: 60,
      top: { product: "Ribbed pasta bowl", ground: "invert", height: 108 },
      tiles: ["team", "catalog", "status", "inbox", "sign", "hold"],
      bottom: { product: "Oak chopping board", ground: "tint", height: 84 },
    },
    {
      drift: 140,
      top: {
        product: "Beeswax candles, pair",
        ground: "highlight",
        height: 60,
      },
      tiles: ["code", "photo", "product", "poll", "delivery", "settings"],
      bottom: { product: "Linen duvet cover", ground: "primary", height: 72 },
    },
  ],
}

/** A wall of working pieces. Its columns drift apart while you scroll. */
export function KitDemo() {
  const scroller = useRef<HTMLDivElement>(null)
  const columns = useColumns(scroller)
  const wall = useWallActions(scroller)

  return (
    <div className="@container h-full w-full overflow-hidden bg-background text-foreground">
      <DriftStyle />
      <WallProvider value={wall}>
        <div
          ref={scroller}
          onKeyDown={(event) => {
            const target = event.target as HTMLElement
            if (event.ctrlKey || event.metaKey || event.altKey) return
            if (target.closest("input, textarea, [popover]")) return
            const act = {
              "/": () => wall.jump("finder"),
              t: wall.top,
              b: wall.bottom,
            }[event.key]
            if (!act) return
            event.preventDefault()
            act()
          }}
          className="h-full overflow-y-auto"
        >
          <h2 className="sr-only">Components on a wall</h2>
          <div
            className={cn(
              "grid min-h-full auto-cols-fr grid-flow-col gap-3 overflow-clip px-3 @6xl:px-4",
              columns === 1 && "py-3"
            )}
          >
            {columns &&
              WALLS[columns].map(({ drift, top, tiles, bottom }) => (
                <Column key={tiles[0]} drift={drift}>
                  {top && <EdgeBrick brick={top} edge="top" />}
                  {tiles.map((id) => {
                    const TileContent = TILES[id]
                    return (
                      <div
                        key={id}
                        data-tile={id}
                        tabIndex={-1}
                        className={cn(
                          "@container flex flex-col rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring",
                          STRETCHY.includes(id) && "grow"
                        )}
                      >
                        <TileContent />
                      </div>
                    )
                  })}
                  {bottom && <EdgeBrick brick={bottom} edge="bottom" />}
                </Column>
              ))}
          </div>
        </div>
      </WallProvider>
    </div>
  )
}
