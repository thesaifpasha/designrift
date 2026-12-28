import { cn } from "@/lib/utils"

/** Two icons in one place. The blur hides that both show for a moment. */
export function SwapIcon({
  swapped,
  from,
  to,
}: {
  swapped: boolean
  from: React.ReactNode
  to: React.ReactNode
}) {
  return (
    <span aria-hidden className="grid place-items-center *:[grid-area:1/1]">
      <span className={cn(layer, swapped && gone)}>{from}</span>
      <span className={cn(layer, !swapped && gone)}>{to}</span>
    </span>
  )
}

const layer =
  "grid transition-[scale,opacity,filter] duration-150 ease-out motion-reduce:scale-100"
const gone = "scale-90 opacity-0 blur-[2px]"
