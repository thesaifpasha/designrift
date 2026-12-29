import { DocsPage, docsMetadata } from "@/components/docs/page"

export const metadata = docsMetadata("api")

export default function Page() {
  return <DocsPage slug="api" />
}
