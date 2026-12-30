import { DocsLayout } from "fumadocs-ui/layouts/docs"
import { Gamepad2Icon, SlidersHorizontalIcon } from "lucide-react"

import { DocsLogo } from "@/components/docs/chrome"
import { DocsProvider } from "@/components/docs/provider"
import { DocsThemeCard } from "@/components/docs/theme-card"
import { GitHubIcon } from "@/components/site/github-icon"
import { WarmUp } from "@/components/site/warm-up"
import { REPO } from "@/lib/site"
import { source } from "@/lib/source"

export default function Layout({ children }: LayoutProps<"/docs">) {
  return (
    <DocsProvider>
      <DocsLayout
        tree={source.getPageTree()}
        links={[
          { text: "Editor", url: "/editor", icon: <SlidersHorizontalIcon /> },
          { text: "Games", url: "/editor#game", icon: <Gamepad2Icon /> },
          {
            text: "GitHub",
            url: `https://github.com/${REPO}`,
            icon: <GitHubIcon />,
            external: true,
          },
        ]}
        slots={{ navTitle: DocsLogo, themeSwitch: false }}
        sidebar={{
          // The pages too, not just the frame they share.
          prefetch: true,
          footer: <DocsThemeCard />,
        }}
      >
        {children}
      </DocsLayout>
      <WarmUp />
    </DocsProvider>
  )
}
