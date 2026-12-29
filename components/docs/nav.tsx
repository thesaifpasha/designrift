"use client"

import { ChevronDownIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

export interface NavItem {
  href: string
  title: string
}

/** A plain list beside the page, or a menu above it on small screens. */
export function DocsNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname()
  const current = items.find(({ href }) => href === pathname)

  const links = (
    <ul className="space-y-0.5">
      {items.map(({ href, title }) => (
        <li key={href}>
          <Link
            href={href}
            // The text too, not just the frame all docs pages share.
            prefetch
            aria-current={href === pathname ? "page" : undefined}
            className="block rounded-md px-3 py-2 text-sm text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring active:bg-accent-active aria-[current=page]:bg-accent aria-[current=page]:font-medium aria-[current=page]:text-accent-foreground"
          >
            {title}
          </Link>
        </li>
      ))}
    </ul>
  )

  return (
    <nav aria-label="Docs">
      <div className="sticky top-24 -ml-3 max-lg:hidden">{links}</div>
      {/* The key closes the menu after going to another page. */}
      <details
        key={pathname}
        className="group rounded-lg border bg-card lg:hidden"
      >
        <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg px-4 py-3 text-sm font-medium outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring active:bg-accent-active [&::-webkit-details-marker]:hidden">
          {current?.title ?? "Docs"}
          <ChevronDownIcon
            aria-hidden
            className="size-4 group-open:rotate-180 motion-safe:transition-transform"
          />
        </summary>
        <div className="border-t p-2">{links}</div>
      </details>
    </nav>
  )
}
