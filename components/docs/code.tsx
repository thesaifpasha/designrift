import {
  createCssVariablesTheme,
  createHighlighterCore,
  type HighlighterCore,
} from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"

import { CopyButton } from "@/components/copy-button"
import { cn } from "@/lib/utils"

let highlighter: Promise<HighlighterCore> | undefined

/** Colors come from --code-* in typeset.css, so code wears the theme too. */
function getHighlighter() {
  highlighter ??= createHighlighterCore({
    themes: [
      createCssVariablesTheme({ name: "tokens", variablePrefix: "--code-" }),
    ],
    langs: [
      import("shiki/langs/shellscript.mjs"),
      import("shiki/langs/json.mjs"),
      import("shiki/langs/css.mjs"),
      import("shiki/langs/html.mjs"),
      import("shiki/langs/tsx.mjs"),
    ],
    engine: createJavaScriptRegexEngine({ forgiving: true }),
  })
  return highlighter
}

export async function Code({ code, lang }: { code: string; lang: string }) {
  const { tokens } = (await getHighlighter()).codeToTokens(code, {
    lang,
    theme: "tokens",
  })

  return (
    <div className="code flex items-start rounded-lg border bg-card text-card-foreground">
      <pre
        tabIndex={0}
        aria-label="Code"
        role="region"
        className={cn(
          "min-w-0 flex-1 overflow-x-auto rounded-lg py-3.5 pl-4 font-mono text-[0.8125rem] leading-6 outline-none focus-visible:ring-2 focus-visible:ring-ring",
          lang === "text" && "whitespace-pre-wrap"
        )}
      >
        <code>
          {tokens.map((line, i) => (
            <span key={i}>
              {line.map(({ content, color }, j) => (
                <span key={j} style={{ color }}>
                  {content}
                </span>
              ))}
              {i < tokens.length - 1 && "\n"}
            </span>
          ))}
        </code>
      </pre>
      <CopyButton value={code} className="m-2" />
    </div>
  )
}
