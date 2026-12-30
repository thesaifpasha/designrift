import type { LucideIcon } from "lucide-react"
import {
  BellIcon,
  CreditCardIcon,
  PaletteIcon,
  PlugIcon,
  ShieldIcon,
  StoreIcon,
  UsersIcon,
} from "lucide-react"

export type SectionId =
  | "shop"
  | "team"
  | "billing"
  | "notifications"
  | "appearance"
  | "security"
  | "connections"

export const SECTIONS: { id: SectionId; label: string; icon: LucideIcon }[] = [
  { id: "shop", label: "Shop", icon: StoreIcon },
  { id: "team", label: "Team", icon: UsersIcon },
  { id: "billing", label: "Plan and billing", icon: CreditCardIcon },
  { id: "notifications", label: "Notifications", icon: BellIcon },
  { id: "appearance", label: "Appearance", icon: PaletteIcon },
  { id: "security", label: "Security", icon: ShieldIcon },
  { id: "connections", label: "Connections", icon: PlugIcon },
]

/** What the search finds. `spot` is the panel it jumps to. */
export const FINDABLE: {
  section: SectionId
  spot: string
  label: string
  words: string[]
}[] = [
  { section: "shop", spot: "sign", label: "Shop name", words: ["title"] },
  { section: "shop", spot: "sign", label: "Logo", words: ["brand", "mark"] },
  {
    section: "shop",
    spot: "details",
    label: "Address",
    words: ["street", "city", "ZIP", "location"],
  },
  {
    section: "shop",
    spot: "details",
    label: "Currency",
    words: ["dollar", "euro", "pound", "money"],
  },
  { section: "shop", spot: "details", label: "Support email", words: ["mail"] },
  {
    section: "shop",
    spot: "hours",
    label: "Opening hours",
    words: ["time", "days", "closed"],
  },
  { section: "shop", spot: "danger", label: "Delete shop", words: ["close"] },
  { section: "team", spot: "seats", label: "Seats", words: ["people"] },
  { section: "team", spot: "invite", label: "Invite someone", words: ["add"] },
  {
    section: "team",
    spot: "people",
    label: "Roles",
    words: ["access", "permission", "remove", "members"],
  },
  {
    section: "billing",
    spot: "plan",
    label: "Current plan",
    words: ["price", "yearly", "monthly"],
  },
  { section: "billing", spot: "card", label: "Payment card", words: ["pay"] },
  {
    section: "billing",
    spot: "compare",
    label: "Compare plans",
    words: ["upgrade", "studio", "warehouse"],
  },
  { section: "billing", spot: "usage", label: "Usage", words: ["storage"] },
  {
    section: "billing",
    spot: "invoices",
    label: "Invoices",
    words: ["receipts", "download"],
  },
  {
    section: "notifications",
    spot: "matrix",
    label: "Events and channels",
    words: ["email", "push", "text", "orders", "stock"],
  },
  {
    section: "notifications",
    spot: "quiet",
    label: "Quiet hours",
    words: ["night", "silence", "mute"],
  },
  {
    section: "appearance",
    spot: "mode",
    label: "Light and dark",
    words: ["mode", "system", "theme"],
  },
  {
    section: "appearance",
    spot: "layout",
    label: "Shop front layout",
    words: ["grid", "shelf"],
  },
  {
    section: "appearance",
    spot: "corners",
    label: "Corners",
    words: ["round", "square", "radius"],
  },
  {
    section: "appearance",
    spot: "density",
    label: "Density",
    words: ["spacing", "tight"],
  },
  {
    section: "security",
    spot: "two-step",
    label: "Two-step sign-in",
    words: ["code", "2FA", "password"],
  },
  {
    section: "security",
    spot: "sessions",
    label: "Signed-in devices",
    words: ["sessions", "sign out"],
  },
  { section: "security", spot: "activity", label: "Activity", words: ["log"] },
  {
    section: "connections",
    spot: "services",
    label: "Services",
    words: ["Instagram", "courier", "payments", "accounting", "reviews"],
  },
  {
    section: "connections",
    spot: "keys",
    label: "API keys",
    words: ["developer", "token", "secret"],
  },
]
