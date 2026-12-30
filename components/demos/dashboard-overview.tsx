import {
  CategoryTile,
  ChannelTile,
  CustomerTile,
  HeatTile,
} from "./dashboard-charts"
import { BestSellers, RecentOrders } from "./dashboard-lists"
import { GoalTile, RevenueTile, TodayTile } from "./dashboard-revenue"
import type { Figures, ShopOrder } from "./dashboard-shop"

export function Overview({
  figures,
  orders,
  onOpenOrder,
  onOpenOrders,
  onOpenProduct,
}: {
  figures: Figures
  orders: ShopOrder[]
  onOpenOrder: (id: string) => void
  onOpenOrders: () => void
  onOpenProduct: (name: string) => void
}) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <h2 className="sr-only">Overview</h2>
      <div className="grid min-h-full gap-3 px-3 pt-1 pb-3 @md:grid-cols-2 @2xl:grid-flow-dense @2xl:grid-cols-12 @2xl:grid-rows-[minmax(17.5rem,1.6fr)_minmax(13rem,1fr)_auto_minmax(13rem,1fr)] @min-[75rem]:grid-rows-[minmax(18rem,1.3fr)_minmax(14rem,1fr)_minmax(13rem,1fr)]">
        <RevenueTile
          days={figures.days}
          className="min-h-76 @md:col-span-2 @2xl:col-span-8 @2xl:min-h-0 @min-[75rem]:col-span-6"
        />
        <div className="grid gap-3 @md:col-span-2 @md:grid-cols-2 @2xl:col-span-4 @2xl:grid-cols-1 @min-[75rem]:col-span-3">
          <TodayTile days={figures.days} added={figures.added} />
          <GoalTile days={figures.days} />
        </div>
        <CategoryTile
          weekly={figures.weekly}
          className="min-h-68 @md:col-span-2 @2xl:col-span-6 @2xl:min-h-0 @4xl:col-span-7 @min-[75rem]:col-span-5"
        />
        <BestSellers
          sellers={figures.sellers}
          onOpen={onOpenProduct}
          className="@md:col-span-2 @2xl:col-span-6 @4xl:col-span-5 @min-[75rem]:col-span-3"
        />
        <ChannelTile
          channels={figures.channels}
          className="@md:col-span-2 @2xl:col-span-12 @min-[75rem]:col-span-8"
        />
        <HeatTile
          added={figures.added}
          className="min-h-56 @2xl:col-span-4 @2xl:min-h-0"
        />
        <CustomerTile
          weekly={figures.weekly}
          className="min-h-56 @2xl:col-span-3 @2xl:min-h-0"
        />
        <RecentOrders
          orders={orders.slice(0, 5)}
          onOpen={onOpenOrder}
          onOpenAll={onOpenOrders}
          className="@md:col-span-2 @2xl:col-span-5 @min-[75rem]:col-span-4"
        />
      </div>
    </div>
  )
}
