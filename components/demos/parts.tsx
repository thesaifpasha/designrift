import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

import type { OrderStatus } from "./data"

/** The theme's own hover and pressed fills, on top of the stock buttons. */
export const PRIMARY = "hover:bg-primary-hover active:bg-primary-active"
export const SECONDARY = "hover:bg-secondary-hover active:bg-secondary-active"

const STATUS: Record<OrderStatus, { label: string; className: string }> = {
  paid: {
    label: "Paid",
    className: "bg-info/20 dark:bg-info/45 text-info-foreground",
  },
  packing: {
    label: "Packing",
    className: "bg-warning/25 dark:bg-warning/45 text-warning-foreground",
  },
  shipped: {
    label: "Shipped",
    className: "bg-success/20 dark:bg-success/45 text-success-foreground",
  },
  refunded: { label: "Refunded", className: "bg-muted text-muted-foreground" },
  overdue: {
    label: "Overdue",
    className: "bg-destructive/10 text-destructive",
  },
}

export const STATUSES = Object.entries(STATUS).map(([value, { label }]) => ({
  value: value as OrderStatus,
  label,
}))

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { label, className } = STATUS[status]
  return <Badge className={className}>{label}</Badge>
}

/** A person's initials. The name is next to it, or in `label`. */
export function Initials({
  children,
  label,
  size,
  className,
}: {
  children: string
  label?: string
  size?: "sm" | "default" | "lg"
  className?: string
}) {
  return (
    <Avatar
      size={size}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <AvatarFallback
        className={cn(
          "bg-secondary text-xs font-medium text-secondary-foreground group-data-[size=sm]/avatar:text-[0.625rem]",
          className
        )}
      >
        {children}
      </AvatarFallback>
    </Avatar>
  )
}
