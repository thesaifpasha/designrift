import { SiteFooter } from "@/components/site/footer"
import { SiteHeader } from "@/components/site/header"
import { WarmUp } from "@/components/site/warm-up"

export default function SiteLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <WarmUp />
    </div>
  )
}
