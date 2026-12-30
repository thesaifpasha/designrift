import defaults from "fumadocs-ui/mdx"
import type { MDXComponents } from "mdx/types"

import { EXTRA_TOKENS, SHADCN_TOKENS } from "@/lib/engine/tokens"

import {
  FilmDemo,
  ScalesDemo,
  StatesDemo,
  StepsDemo,
  SwitcherDemo,
  TintDemo,
} from "./demos"
import { OnlyPrimaryDemo } from "./why-demo"

const TOKENS = new Set<string>([...SHADCN_TOKENS, ...EXTRA_TOKENS])

/** What the texts can use besides Markdown. */
export const mdxComponents: MDXComponents = {
  ...defaults,
  table: (props) => (
    <div className="table-scroll">
      <table {...props} />
    </div>
  ),
  FilmDemo,
  OnlyPrimaryDemo,
  ScalesDemo,
  StatesDemo,
  StepsDemo,
  SwitcherDemo,
  TintDemo,
}

/** On the token page, every token in a table's first column shows its color. */
export const withSwatches: MDXComponents = {
  ...mdxComponents,
  td: ({ children, ...props }) => {
    const name = textOf(children)
    if (!TOKENS.has(name)) return <td {...props}>{children}</td>
    return (
      <td {...props}>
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

function textOf(node: React.ReactNode): string {
  if (typeof node === "string") return node
  if (typeof node !== "object" || !node || !("props" in node)) return ""
  return textOf((node.props as { children?: React.ReactNode }).children)
}
