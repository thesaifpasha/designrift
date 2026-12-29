import type { Metadata } from "next"
import Link from "next/link"

import { Rift } from "@/components/rift"
import { Button } from "@/components/ui/button"

import SiteLayout from "./(site)/layout"

export const metadata: Metadata = { title: "Page not found" }

export default function NotFound() {
  return (
    <SiteLayout>
      <div className="mx-auto flex h-full w-full max-w-7xl flex-col justify-center gap-10 px-5 py-12 sm:px-8">
        <Rift
          label="The number 404, half in light mode and half in dark mode"
          className="h-[clamp(12rem,42vw,32rem)] rounded-xl border"
        >
          <p className="grid h-full place-items-center headline text-[clamp(8rem,34vw,26rem)] leading-none text-primary tabular-nums">
            404
          </p>
        </Rift>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="headline text-3xl">
              There is no page here, in either mode
            </h1>
            <p className="mt-2 max-w-[55ch] text-muted-foreground">
              The link may be old or mistyped. You can still drag the line.
            </p>
          </div>
          <div className="flex gap-2">
            <Button render={<Link href="/" />}>Go home</Button>
            <Button variant="secondary" render={<Link href="/docs" />}>
              Read the docs
            </Button>
          </div>
        </div>
      </div>
    </SiteLayout>
  )
}
