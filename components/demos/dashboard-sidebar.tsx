import {
  ArrowRightIcon,
  ChevronsUpDownIcon,
  LayoutGridIcon,
  PackageIcon,
  TagIcon,
} from "lucide-react"

import { ProductArt } from "@/components/graphics/products"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

import { isLow, isOpen, PRODUCTS, type Shop } from "./dashboard-shop"
import { data } from "./data"
import { Initials } from "./parts"

const NAV = [
  { id: "overview", label: "Overview", icon: LayoutGridIcon },
  { id: "orders", label: "Orders", icon: PackageIcon },
  { id: "products", label: "Products", icon: TagIcon },
] as const
export type View = (typeof NAV)[number]["id"]

const focus =
  "outline-none focus-visible:ring-3 focus-visible:ring-sidebar-ring/50"
const hover =
  "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground active:bg-accent-active active:text-accent-foreground"

/** A bar at the bottom of a phone, icons on a tablet, a sidebar from there on. */
export function DashboardSidebar({
  view,
  onViewChange,
  shop,
  onOpenOrder,
}: {
  view: View
  onViewChange: (view: View) => void
  shop: Shop
  onOpenOrder: (id: string) => void
}) {
  const open = shop.orders.filter(isOpen)
  const low = PRODUCTS.filter((product) => isLow(shop.stock, product)).length
  const counts: Partial<Record<View, { value: number; text: string }>> = {
    orders: { value: open.length, text: "to ship" },
    products: { value: low, text: "low on stock" },
  }
  const next =
    open.findLast(({ status }) => status === "overdue") ?? open.at(-1)
  const person =
    data.team.find(({ name }) => name === shop.person) ?? data.team[0]

  return (
    <aside className="shrink-0 border-t border-sidebar-border bg-sidebar p-1.5 text-sm text-sidebar-foreground @2xl:flex @2xl:w-15 @2xl:flex-col @2xl:border-t-0 @2xl:border-r @2xl:p-2.5 @5xl:w-52 @5xl:p-3">
      <p className="hidden h-9 items-center gap-2.5 font-semibold @2xl:flex">
        <span
          aria-hidden
          className="grid size-9 shrink-0 place-items-center rounded-lg bg-sidebar-primary headline text-xl text-sidebar-primary-foreground"
        >
          F
        </span>
        <span className="sr-only @5xl:not-sr-only">Fernhill</span>
      </p>

      <nav
        aria-label="Shop"
        className="flex gap-1 @2xl:mt-4 @2xl:flex-1 @2xl:flex-col"
      >
        {NAV.map(({ id, label, icon: Icon }) => {
          const count = counts[id]
          return (
            <button
              key={id}
              type="button"
              aria-current={view === id ? "page" : undefined}
              onClick={() => onViewChange(id)}
              className={cn(
                "relative flex h-12 flex-1 press flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-medium @2xl:h-10 @2xl:flex-none @5xl:flex-row @5xl:justify-start @5xl:gap-2.5 @5xl:px-3 @5xl:text-sm",
                focus,
                view === id
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : hover
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span className="@2xl:sr-only @5xl:not-sr-only">{label}</span>
              {count && count.value > 0 && (
                <span className="absolute top-1 left-1/2 ml-3 tabular-nums @2xl:sr-only @5xl:not-sr-only @5xl:ml-auto">
                  {count.value}
                  <span className="sr-only"> {count.text}</span>
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {next && (
        <button
          type="button"
          onClick={() => onOpenOrder(next.id)}
          className={cn(
            "hidden press flex-col rounded-xl bg-secondary p-3 text-left text-secondary-foreground hover:bg-secondary-hover active:bg-secondary-active @5xl:flex",
            focus
          )}
        >
          <span className="flex items-center justify-between font-semibold">
            Ship next
            <ArrowRightIcon className="size-4" />
          </span>
          <ProductArt name={next.product} className="mx-auto my-2 size-28" />
          <span className="truncate font-medium">{next.customer}</span>
          <span className="truncate text-xs">{next.product}</span>
        </button>
      )}

      <DropdownMenu>
        <DropdownMenuTrigger
          className={cn(
            "mt-2 hidden h-11 w-full press items-center gap-2.5 rounded-lg text-left @2xl:flex @5xl:px-2",
            focus,
            hover
          )}
        >
          <Initials className="bg-sidebar-accent text-sidebar-accent-foreground">
            {person.initials}
          </Initials>
          <span className="sr-only min-w-0 flex-1 @5xl:not-sr-only @5xl:flex-1">
            <span className="block truncate leading-tight font-medium">
              {person.name}
            </span>
            <span className="block truncate text-xs">{person.role}</span>
          </span>
          <ChevronsUpDownIcon className="hidden size-4 shrink-0 @5xl:block" />
        </DropdownMenuTrigger>
        <DropdownMenuContent className="min-w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Who signs the orders</DropdownMenuLabel>
            <DropdownMenuRadioGroup
              value={shop.person}
              onValueChange={shop.setPerson}
            >
              {data.team.map(({ name }) => (
                <DropdownMenuRadioItem key={name} value={name}>
                  {name}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </aside>
  )
}
