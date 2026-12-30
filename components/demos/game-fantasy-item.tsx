import { cn } from "@/lib/utils"

import { GIFTS, RARITIES, SLOTS, type Item } from "./game-fantasy-items"
import { Icon } from "./game-fantasy-icons"
import { Caption, Gems, Medallion, Title } from "./game-fantasy-parts"

/** A thing as a medal in the color of how precious it is. */
export function ItemMedal({
  item,
  className,
}: {
  item: Item
  className?: string
}) {
  return (
    <Medallion tone={RARITIES[item.rarity].tone} className={className}>
      <Icon name={item.slot} />
    </Medallion>
  )
}

/** Its name, what it is, and as many stones as it is precious. */
export function ItemName({
  item,
  className,
}: {
  item: Item
  className?: string
}) {
  const { name, tone } = RARITIES[item.rarity]
  return (
    <span className={cn("block min-w-0", className)}>
      <Title as="span" className="block truncate text-base">
        {item.name}
      </Title>
      <span className="mt-1 flex items-center gap-1.5">
        <Gems count={item.rarity + 1} of={RARITIES.length} tone={tone} />
        <Caption>
          {name} {SLOTS[item.slot]}
        </Caption>
      </span>
    </span>
  )
}

/** What it gives, and how that compares with what is worn in its place. */
export function ItemGifts({ item, worn }: { item: Item; worn?: Item }) {
  return (
    <dl className="grid grid-cols-[1fr_auto_auto] gap-x-3 gap-y-1 text-xs">
      {GIFTS.filter(({ key }) => item[key] || worn?.[key]).map(
        ({ key, name, unit }) => {
          const value = item[key] ?? 0
          const change = worn && worn !== item ? value - (worn[key] ?? 0) : 0
          return (
            <div key={key} className="col-span-3 grid grid-cols-subgrid">
              <dt className="text-muted-foreground">{name}</dt>
              <dd className="text-right font-mono tabular-nums">
                +{value}
                {unit}
              </dd>
              <dd
                className={cn(
                  "min-w-9 text-right font-mono tabular-nums",
                  change > 0 && "text-success-text",
                  change < 0 && "text-destructive"
                )}
              >
                {change > 0 ? `▲ ${change}` : change < 0 ? `▼ ${-change}` : ""}
              </dd>
            </div>
          )
        }
      )}
    </dl>
  )
}
