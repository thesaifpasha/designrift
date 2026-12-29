import Link from "next/link"
import ReactMarkdown, { type Components, type ExtraProps } from "react-markdown"
import remarkGfm from "remark-gfm"

import { EXTRA_TOKENS, SHADCN_TOKENS } from "@/lib/engine/tokens"

import { Code } from "./code"
import { ScalesDemo, StatesDemo, SwitcherDemo, TintDemo } from "./demos"

type Element = NonNullable<ExtraProps["node"]>

const DEMOS: Record<string, React.ComponentType> = {
  states: StatesDemo,
  scales: ScalesDemo,
  switcher: SwitcherDemo,
  tint: TintDemo,
}

const TOKENS = new Set<string>([...SHADCN_TOKENS, ...EXTRA_TOKENS])

const components: Components = {
  h2: ({ node, children }) => <h2 id={slugify(textOf(node))}>{children}</h2>,
  a: ({ href = "", children }) => (
    <Link prefetch={href.startsWith("/docs/") || undefined} href={href}>
      {children}
    </Link>
  ),
  table: ({ children }) => (
    <div className="table-scroll">
      <table>{children}</table>
    </div>
  ),
  pre: ({ node }) => {
    const code = node?.children[0] as Element
    const [className] = (code.properties.className as string[]) ?? []
    return (
      <Code
        code={textOf(code).trimEnd()}
        lang={className?.replace("language-", "") ?? "text"}
      />
    )
  },
}

/** On the token page, every token in a table's first column shows its color. */
const withSwatches: Components = {
  ...components,
  td: ({ node, children }) => {
    const name = textOf(node)
    if (!TOKENS.has(name)) return <td>{children}</td>
    return (
      <td>
        <span className="flex items-center gap-3">
          <span
            aria-hidden
            style={{ backgroundColor: `var(--${name})` }}
            className="size-7 shrink-0 rounded-md border"
          />
          {children}
        </span>
      </td>
    )
  },
}

/** Renders a docs file. `<!-- demo: name -->` on its own line becomes a live demo. */
export function Markdown({
  source,
  swatches,
}: {
  source: string
  swatches?: boolean
}) {
  // Split with a capture group: odd parts are the names of demos.
  const parts = source.split(/<!-- demo: (\w+) -->/)
  return (
    <div className="typeset">
      {parts.map((part, i) => {
        const Demo = i % 2 ? DEMOS[part] : undefined
        return Demo ? (
          <Demo key={i} />
        ) : (
          <ReactMarkdown
            key={i}
            remarkPlugins={[remarkGfm]}
            components={swatches ? withSwatches : components}
          >
            {part}
          </ReactMarkdown>
        )
      })}
    </div>
  )
}

/** Second-level headings, for the list of contents. */
export function headingsOf(source: string) {
  return [...source.matchAll(/^## (.+)$/gm)].map(([, title]) => ({
    title,
    id: slugify(title),
  }))
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
}

function textOf(
  node: Element | Element["children"][number] | undefined
): string {
  if (!node) return ""
  if (node.type === "text") return node.value
  return node.type === "element" ? node.children.map(textOf).join("") : ""
}
