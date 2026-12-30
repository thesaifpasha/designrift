"use client"

import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  EllipsisIcon,
  FlipHorizontal2Icon,
  RotateCwIcon,
  ZoomInIcon,
} from "lucide-react"
import { Fragment, useState } from "react"

import { ProductArt, PRODUCT_NAMES } from "@/components/graphics/products"
import {
  NumberField,
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
} from "@/components/reui/number-field"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

import { money } from "./format"
import {
  FOCUS,
  type Ground,
  GROUNDS,
  OUTLINE,
  PRICES,
  PRINT,
  Slab,
  SOLID,
} from "./kit-parts"

const SIZES = [
  { value: "S", scale: "scale-60" },
  { value: "M", scale: "scale-80" },
  { value: "L", scale: "scale-100" },
]

/** Pick a size and the vase grows. */
export function VaseTile() {
  const [size, setSize] = useState("L")
  const [count, setCount] = useState(2)
  const [added, setAdded] = useState(false)
  return (
    <Slab className="flex grow flex-col overflow-hidden p-0">
      <div className="relative min-h-56 flex-1 bg-secondary">
        <ProductArt
          name="Glazed bud vase"
          className={cn(
            "absolute inset-x-0 top-4 -bottom-7 h-[calc(100%+0.75rem)] w-full origin-[50%_87%] transition-transform duration-200 ease-in-out motion-reduce:transition-none",
            SIZES.find(({ value }) => value === size)?.scale
          )}
        />
      </div>
      <div className="grid gap-3 p-4">
        <div className="flex items-end justify-between gap-2">
          <h3 className="font-medium">Glazed bud vase</h3>
          <p className="headline text-4xl leading-none tabular-nums">
            {money(PRICES["Glazed bud vase"])}
          </p>
        </div>
        <div className="flex gap-2">
          <ToggleGroup
            aria-label="Size"
            variant="outline"
            size="sm"
            spacing={0}
            deselectable={false}
            value={[size]}
            onValueChange={([value]) => setSize(value)}
          >
            {SIZES.map(({ value }) => (
              <ToggleGroupItem
                key={value}
                value={value}
                className="aria-pressed:bg-accent aria-pressed:text-accent-foreground"
              >
                {value}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <NumberField
            aria-label="Quantity"
            min={1}
            max={12}
            value={count}
            onValueChange={(value) => {
              setCount(value ?? 1)
              setAdded(false)
            }}
            className="min-w-0 flex-1"
          >
            <NumberFieldGroup>
              <NumberFieldDecrement />
              <NumberFieldInput aria-label="Quantity" className="px-0" />
              <NumberFieldIncrement />
            </NumberFieldGroup>
          </NumberField>
        </div>
        <Button aria-pressed={added} onClick={() => setAdded(!added)}>
          {added && <CheckIcon data-icon="inline-start" />}
          {added
            ? "In your cart"
            : `Add ${count} for ${money(count * PRICES["Glazed bud vase"])}`}
        </Button>
      </div>
    </Slab>
  )
}

const CATEGORIES = [
  { name: "Ceramics", first: 0 },
  { name: "Linen", first: 4 },
  { name: "Lamps", first: 7 },
  { name: "Kitchen", first: 9 },
  { name: "Gifts", first: 12 },
]
const PAGE_GROUNDS: Ground[] = ["highlight", "secondary", "tint", "primary"]
const LAST = PRODUCT_NAMES.length - 1

/** The catalog, one product per page. */
export function CatalogTile() {
  const [page, setPage] = useState(7)
  const name = PRODUCT_NAMES[page]
  const category = CATEGORIES.findLast(({ first }) => first <= page)!
  const middle = Math.min(Math.max(page, 2), LAST - 2)
  const ground = PAGE_GROUNDS[page % PAGE_GROUNDS.length]
  const pages = [0, middle - 1, middle, middle + 1, LAST]
  const crumb = cn("press rounded-sm underline-offset-4 hover:underline", FOCUS)
  return (
    <Slab ground={ground} className="flex grow flex-col">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-xs">
        <button type="button" onClick={() => setPage(0)} className={crumb}>
          Shop
        </button>
        <ChevronRightIcon aria-hidden className="size-3" />
        <button
          type="button"
          onClick={() => setPage(category.first)}
          className={crumb}
        >
          {category.name}
        </button>
        <ChevronRightIcon aria-hidden className="size-3" />
        <span aria-current="page" className="truncate font-semibold">
          {name}
        </span>
      </nav>
      <div className={cn("relative my-3 min-h-48 flex-1", PRINT[ground])}>
        <ProductArt
          key={page}
          name={name}
          className="absolute inset-0 size-full transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none starting:translate-y-2 starting:opacity-0"
        />
      </div>
      <p className="headline text-5xl leading-none tabular-nums">
        {money(PRICES[name])}
      </p>
      <nav aria-label="Pages" className="mt-4 -ml-1 flex justify-between">
        <Button
          size="icon-xs"
          aria-label="Previous page"
          disabled={page === 0}
          onClick={() => setPage(page - 1)}
          className={cn(OUTLINE, "border-transparent dark:border-transparent")}
        >
          <ChevronLeftIcon />
        </Button>
        {pages.map((number, index) => (
          <Fragment key={number}>
            {index > 0 && number - pages[index - 1] > 1 && (
              <span aria-hidden className="self-center text-xs">
                …
              </span>
            )}
            <Button
              size="icon-xs"
              aria-label={`Page ${number + 1}`}
              aria-current={number === page ? "page" : undefined}
              onClick={() => setPage(number)}
              className={cn(
                "tabular-nums",
                number === page
                  ? SOLID
                  : [OUTLINE, "border-transparent dark:border-transparent"]
              )}
            >
              {number + 1}
            </Button>
          </Fragment>
        ))}
        <Button
          size="icon-xs"
          aria-label="Next page"
          disabled={page === LAST}
          onClick={() => setPage(page + 1)}
          className={cn(OUTLINE, "border-transparent dark:border-transparent")}
        >
          <ChevronRightIcon />
        </Button>
      </nav>
    </Slab>
  )
}

const WALLS: { value: Ground; label: string }[] = [
  { value: "secondary", label: "Second color" },
  { value: "highlight", label: "Highlight" },
  { value: "primary", label: "Main color" },
  { value: "invert", label: "Inverted" },
]

/** A small photo editor: tooltips on the tools, a menu for the rest. */
export function PhotoTile() {
  const [wall, setWall] = useState<Ground>("secondary")
  const [turns, setTurns] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [close, setClose] = useState(false)
  const tools = [
    {
      label: "Rotate",
      icon: RotateCwIcon,
      run: () => setTurns(turns + 1),
    },
    {
      label: "Flip",
      icon: FlipHorizontal2Icon,
      on: flipped,
      run: () => setFlipped(!flipped),
    },
    {
      label: "Zoom",
      icon: ZoomInIcon,
      on: close,
      run: () => setClose(!close),
    },
  ]
  return (
    <Slab
      ground={wall}
      className="flex grow flex-col overflow-hidden p-0 transition-colors"
    >
      <div
        className={cn("relative min-h-52 flex-1 overflow-hidden", PRINT[wall])}
      >
        <div
          className="absolute inset-0 transition-transform duration-250 ease-in-out motion-reduce:transition-none"
          style={{
            transform: `scale(${close ? 1.7 : 1}) scaleX(${flipped ? -1 : 1}) rotate(${turns * 90}deg)`,
          }}
        >
          <ProductArt name="Brass reading lamp" className="size-full" />
        </div>
      </div>
      <div className="m-2 flex items-center gap-1 rounded-lg border border-border bg-popover p-1 text-popover-foreground">
        {tools.map(({ label, icon: Icon, on, run }) => (
          <Tooltip key={label}>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={label}
                  aria-pressed={on}
                  onClick={run}
                  className="aria-pressed:bg-accent aria-pressed:text-accent-foreground"
                />
              }
            >
              <Icon />
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        ))}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="More"
                className="ml-auto"
              />
            }
          >
            <EllipsisIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-44">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Wall</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={wall}
                onValueChange={(value) => setWall(value as Ground)}
              >
                {WALLS.map(({ value, label }) => (
                  <DropdownMenuRadioItem key={value} value={value}>
                    <span
                      aria-hidden
                      className={cn("size-3 rounded-sm border", GROUNDS[value])}
                    />
                    {label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => {
                setWall("secondary")
                setTurns(0)
                setFlipped(false)
                setClose(false)
              }}
            >
              Undo all changes
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </Slab>
  )
}
