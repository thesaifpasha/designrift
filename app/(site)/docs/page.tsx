import { DocsPage, docsMetadata } from "@/components/docs/page"
import { PAGES } from "@/components/docs/pages"

const [START] = PAGES

export const metadata = docsMetadata(START)

export default function Page() {
  return <DocsPage page={START} />
}
