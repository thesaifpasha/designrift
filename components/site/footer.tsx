import Link from "next/link"

import { Logo } from "@/components/logo"
import { REPO } from "@/lib/site"

import { AsciiWordmark } from "./ascii-wordmark"

const GROUPS = [
  {
    title: "Make a theme",
    links: [
      { href: "/editor", label: "Editor" },
      { href: "/editor#presets", label: "Presets" },
      { href: "/themes", label: "Editor color schemes" },
      { href: "/docs", label: "Quick start" },
    ],
  },
  {
    title: "For agents",
    links: [
      { href: "/docs/agents", label: "Agent guide" },
      { href: "/docs/api", label: "API reference" },
      { href: "/llms.txt", label: "llms.txt" },
    ],
  },
  {
    title: "Project",
    links: [
      { href: "/docs/why", label: "Why designrift" },
      { href: "/story", label: "The story" },
      { href: `https://github.com/${REPO}`, label: "GitHub" },
      { href: "/terms", label: "Terms" },
      { href: "/policy", label: "Privacy" },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer id="footer" className="overflow-hidden border-t">
      <div className="mx-auto grid w-full max-w-7xl gap-x-16 gap-y-12 px-5 pt-16 pb-14 sm:px-8 lg:grid-cols-[1fr_auto]">
        <div className="space-y-5">
          <Logo className="h-7" />
          <p className="max-w-sm text-pretty text-muted-foreground">
            Free and MIT licensed. Built on Radix Colors and shadcn/ui by{" "}
            <a
              href="https://saifpasha.com"
              className="text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-current"
            >
              Saif Pasha
            </a>
            .
          </p>
        </div>
        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-x-10 gap-y-10 sm:grid-cols-3 sm:gap-x-16"
        >
          {GROUPS.map(({ title, links }) => (
            <div key={title}>
              <h2 className="text-sm font-medium">{title}</h2>
              <ul className="mt-3 -ml-2 text-muted-foreground">
                {links.map(({ href, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      // Only pages, not files or other sites.
                      prefetch={/^\/[\w/#]*$/.test(href)}
                      className="inline-block press rounded-md px-2 py-1.5 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <AsciiWordmark className="block h-[24vw] max-h-[26rem] w-full touch-pan-y" />
    </footer>
  )
}
