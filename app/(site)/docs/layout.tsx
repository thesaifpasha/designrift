import { DocsNav } from "@/components/docs/nav"
import { PAGES, pageHref } from "@/components/docs/pages"

const ITEMS = PAGES.map((page) => ({ href: pageHref(page), title: page.title }))

export default function DocsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="mx-auto grid w-full max-w-7xl gap-8 px-5 pt-6 pb-20 sm:px-8 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16 lg:pt-12">
      <DocsNav items={ITEMS} />
      {children}
    </div>
  )
}
