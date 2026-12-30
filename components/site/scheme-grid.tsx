import Link from "next/link"

import { ThemeMark } from "@/components/theme-mark"
import { SCHEMES, findScheme } from "@/lib/schemes"
import { createSwatch } from "@/lib/swatch"

/** All open color schemes, each on its own page color, with a link to its page. */
export function SchemeGrid({ except }: { except?: string }) {
  const schemes = SCHEMES.filter(({ slug }) => slug !== except).map(
    ({ slug }) => findScheme(slug)!
  )
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {schemes.map(({ slug, name, description, spec }) => (
        <li key={slug}>
          <Link
            href={`/themes/${slug}`}
            style={createSwatch(name, spec).style}
            className="flex h-full press items-start gap-4 rounded-xl border border-(--swatch-line) bg-(--swatch) p-5 text-(--swatch-text) outline-none [--press:0.99] hover:border-(--swatch-1) focus-visible:ring-3 focus-visible:ring-ring"
          >
            <ThemeMark
              colors={["var(--swatch-1)", "var(--swatch-2)", "var(--swatch-3)"]}
              className="size-10 shrink-0"
            />
            <span>
              <span className="block font-semibold">{name}</span>
              <span className="mt-1 block text-sm text-pretty">
                {description}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
