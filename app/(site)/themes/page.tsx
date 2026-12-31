import { ArrowRightIcon } from "lucide-react"
import Link from "next/link"

import { SchemeGrid } from "@/components/site/scheme-grid"
import { JsonLd } from "@/components/site/json-ld"
import { Button } from "@/components/ui/button"
import { PRESETS } from "@/lib/engine/presets"
import { SCHEMES } from "@/lib/schemes"
import { pageMetadata } from "@/lib/seo/metadata"
import { pageSchema } from "@/lib/seo/schema"

const page = {
  title: "Dracula, Nord, Gruvbox and More for shadcn/ui",
  description: `${SCHEMES.length} color schemes from code editors as complete shadcn/ui themes in light and dark. Each one installs with a single command.`,
  path: "/themes",
  markdown: "/themes.md",
}

export const metadata = pageMetadata(page)

export default function ThemesPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-5 pt-12 pb-20 sm:px-8 lg:pt-20">
      <JsonLd
        data={pageSchema({ ...page, name: page.title, type: "CollectionPage" })}
      />
      <h1 className="max-w-[16ch] headline text-poster">
        Your editor&rsquo;s colors, for your app
      </h1>
      <p className="mt-6 max-w-2xl text-lg text-pretty text-muted-foreground sm:text-xl">
        {SCHEMES.length} color schemes that developers know from their code
        editors, as complete themes for shadcn/ui. Each one has a light and a
        dark side, readable text and one command to install it.
      </p>
      <div className="mt-12 sm:mt-16">
        <SchemeGrid />
      </div>
      <p className="mt-12 flex flex-wrap items-center gap-x-4 gap-y-3 text-muted-foreground">
        Looking for something else? There are {PRESETS.length} presets in total.
        <Button variant="secondary" render={<Link href="/editor#presets" />}>
          See all presets
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
      </p>
    </div>
  )
}
