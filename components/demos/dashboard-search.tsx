import { ProductArt } from "@/components/graphics/products"
import { cn } from "@/lib/utils"

import { OrderRow } from "./dashboard-lists"
import {
  PRODUCTS,
  type Product,
  type Shop,
  type ShopOrder,
} from "./dashboard-shop"
import { money } from "./format"
import { Tile } from "./showcase-tiles"

const has = (text: string, query: string) =>
  text.toLowerCase().includes(query.trim().toLowerCase())

export const findOrders = (orders: ShopOrder[], query: string) =>
  orders.filter(({ id, customer, email, lines }) =>
    has(
      [id, customer, email, ...lines.map(({ product }) => product.name)].join(
        " "
      ),
      query
    )
  )

export const findProducts = (query: string): Product[] =>
  PRODUCTS.filter(({ name, category }) => has(`${name} ${category}`, query))

/** Said large, so an empty result doesn't look like an empty page. */
export function NothingFound({
  text,
  children,
}: {
  text: string
  children?: React.ReactNode
}) {
  return (
    <Tile className="flex flex-1 flex-col items-center justify-center gap-4 border-primary-6 bg-primary-3 p-8 text-center text-primary-12">
      <p className="headline text-4xl">{text}</p>
      {children}
    </Tile>
  )
}

/** What the search on the overview finds in the whole shop. */
export function SearchResults({
  query,
  shop,
  onOpenOrder,
  onOpenProduct,
}: {
  query: string
  shop: Shop
  onOpenOrder: (id: string) => void
  onOpenProduct: (name: string) => void
}) {
  const products = findProducts(query)
  const orders = findOrders(shop.orders, query)

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 pt-1 pb-3">
      {products.length + orders.length === 0 && (
        <NothingFound text="No match in this shop" />
      )}
      {products.length > 0 && (
        <section>
          <h2 className="sr-only">Products</h2>
          <ul className="flex flex-wrap gap-3">
            {products.slice(0, 4).map(({ name, price, ground }) => (
              <li
                key={name}
                className="min-w-0 flex-1 basis-[calc(50%-0.75rem)] @xl:basis-0"
              >
                <button
                  type="button"
                  onClick={() => onOpenProduct(name)}
                  className={cn(
                    "block w-full press rounded-xl p-4 text-left text-sm outline-none [--press:0.985] focus-visible:ring-3 focus-visible:ring-ring/50",
                    ground
                  )}
                >
                  <ProductArt name={name} className="mx-auto w-full max-w-40" />
                  <span className="mt-2 block truncate font-medium">
                    {name}
                  </span>
                  <span className="headline text-2xl">{money(price)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {orders.length > 0 && (
        <Tile className="p-2">
          <h2 className="flex justify-between p-2 font-semibold">
            Orders
            <span className="tabular-nums">{orders.length}</span>
          </h2>
          <ul>
            {orders.map((order) => (
              <li key={order.id}>
                <OrderRow wide order={order} onOpen={onOpenOrder} />
              </li>
            ))}
          </ul>
        </Tile>
      )}
    </div>
  )
}
