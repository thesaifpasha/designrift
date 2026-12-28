"use client"

import { ArrowRightIcon, CheckIcon, ChevronDownIcon, XIcon } from "lucide-react"
import { useId } from "react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Switch } from "@/components/ui/switch"
import type { Adjustment, ContrastReport } from "@/lib/engine/theme"
import { unfolding } from "@/lib/feel"

import { useEditor } from "./editor-provider"
import { disclosure, disclosureIcon } from "./section"

/** WCAG AA for body text. */
const AA = 4.5

export function ContrastSection() {
  const { facts } = useEditor()
  const { pairs, minimum, passesAA } = facts.contrast
  const failing = pairs.filter(({ light, dark }) => Math.min(light, dark) < AA)
  const Icon = passesAA ? CheckIcon : XIcon

  return (
    <div className="border-t">
      <Collapsible>
        <CollapsibleTrigger className={disclosure}>
          <Icon
            aria-hidden
            className={
              passesAA
                ? "size-4 shrink-0 text-success"
                : "size-4 shrink-0 text-destructive"
            }
          />
          <span className="mr-auto tabular-nums">
            <span className="font-medium">
              {passesAA
                ? `All ${pairs.length} text pairs pass.`
                : `${failing.length} of ${pairs.length} text pairs fail.`}
            </span>{" "}
            <span className="block text-xs text-muted-foreground">
              Lowest {ratio(minimum)}:1
            </span>
          </span>
          <ChevronDownIcon className={disclosureIcon} />
        </CollapsibleTrigger>
        <CollapsibleContent className={unfolding}>
          <div className="px-5 pb-5">
            <PairTable pairs={pairs} />
          </div>
        </CollapsibleContent>
      </Collapsible>
      <Adjustments />
    </div>
  )
}

function PairTable({ pairs }: { pairs: ContrastReport["pairs"] }) {
  return (
    <table className="w-full text-xs">
      <caption className="sr-only">
        Contrast of every text color on its background
      </caption>
      <thead className="text-muted-foreground">
        <tr>
          <th scope="col" className="pb-2 text-left font-normal">
            Text on background
          </th>
          <th scope="col" className="pb-2 pl-2 text-right font-normal">
            Light
          </th>
          <th scope="col" className="pb-2 pl-2 text-right font-normal">
            Dark
          </th>
        </tr>
      </thead>
      <tbody>
        {pairs.map(({ text, background, light, dark }) => (
          <tr key={`${text} ${background}`} className="border-t">
            <th scope="row" className="py-1.5 text-left font-normal">
              <span className="flex items-center gap-2.5">
                <span
                  aria-hidden
                  style={{
                    color: `var(--${text})`,
                    backgroundColor: `var(--${background})`,
                  }}
                  className="grid size-7 shrink-0 place-items-center rounded-sm border font-semibold"
                >
                  Aa
                </span>
                <span className="min-w-0">
                  {text}
                  <span className="block text-muted-foreground">
                    on {background}
                  </span>
                </span>
              </span>
            </th>
            <td className="pl-2 text-right tabular-nums">{ratio(light)}</td>
            <td className="pl-2 text-right tabular-nums">{ratio(dark)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Says where the color had to give way, and lets people insist on it. */
function Adjustments() {
  const { spec, facts, change } = useEditor()
  const id = useId()
  if (!spec.exact && facts.adjustments.length === 0) return null

  return (
    <div className="space-y-3 px-5 pb-5 text-xs">
      {groupByReason(facts.adjustments).map(({ reason, changes }) => (
        <div key={reason} className="space-y-1.5">
          {changes.map(({ mode, from, to }) => (
            <p key={mode} className="flex items-center gap-1.5">
              <span className="mr-auto first-letter:uppercase">
                {mode} mode
              </span>
              <Swatch color={from} />
              <span className="font-mono">{from}</span>
              <ArrowRightIcon
                aria-label="became"
                className="size-3 text-muted-foreground"
              />
              <Swatch color={to} />
              <span className="font-mono">{to}</span>
            </p>
          ))}
          <p className="text-pretty text-muted-foreground">{reason}</p>
        </div>
      ))}
      {spec.exact && facts.adjustments.length === 0 && (
        <p className="text-pretty text-muted-foreground">
          Your color is used as it is, in light and dark. Text on it turns dark
          where white would be hard to read. On a page of a similar shade,
          buttons can be hard to spot.
        </p>
      )}
      {(spec.exact || facts.exactHelps) && (
        <div className="flex items-center justify-between gap-4 pt-1">
          <label htmlFor={id} className="text-sm">
            Keep my exact color
          </label>
          <Switch
            id={id}
            className="transition-colors"
            checked={!!spec.exact}
            onCheckedChange={(exact) => change({ exact: exact || undefined })}
          />
        </div>
      )}
    </div>
  )
}

function Swatch({ color }: { color: string }) {
  return (
    <span
      aria-hidden
      style={{ backgroundColor: color }}
      className="size-3 rounded-full border"
    />
  )
}

function groupByReason(adjustments: Adjustment[]) {
  const reasons = [...new Set(adjustments.map(({ reason }) => reason))]
  return reasons.map((reason) => ({
    reason,
    changes: adjustments.filter((entry) => entry.reason === reason),
  }))
}

/** Rounds down, so 4.49 never reads as a pass. */
function ratio(value: number): string {
  return (Math.floor(value * 10) / 10).toFixed(1)
}
