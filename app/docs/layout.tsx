import { DocsLayout } from "fumadocs-ui/layouts/docs"

import { DocsLogo, DocsModeToggle } from "@/components/docs/chrome"
import { DocsProvider } from "@/components/docs/provider"
import { WarmUp } from "@/components/site/warm-up"
import { REPO } from "@/lib/site"
import { source } from "@/lib/source"

export default function Layout({ children }: LayoutProps<"/docs">) {
  return (
    <DocsProvider>
      <DocsLayout
        tree={source.getPageTree()}
        githubUrl={`https://github.com/${REPO}`}
        links={[{ text: "Editor", url: "/editor" }]}
        slots={{ navTitle: DocsLogo, themeSwitch: DocsModeToggle }}
        // The pages too, not just the frame they share.
        sidebar={{ prefetch: true }}
      >
        {children}
      </DocsLayout>
      <WarmUp />
    </DocsProvider>
  )
}
