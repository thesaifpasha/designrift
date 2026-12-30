"use client"

import { Aim } from "./game-modern-aim"
import { Board } from "./game-modern-board"
import { Loadout } from "./game-modern-loadout"
import { Maps } from "./game-modern-maps"
import { Operator } from "./game-modern-operator"
import { Season } from "./game-modern-season"
import { ModernStage } from "./game-modern-stage"

/** A shooter in the hangar of a moon base, and six pieces of its interface below. */
export function ModernGame({ stage }: { stage: React.Ref<HTMLElement> }) {
  return (
    <div className="h-full">
      <ModernStage ref={stage} className="h-[calc(100%-4rem)] min-h-104" />
      <div className="grid gap-3 p-3 @3xl:grid-cols-2 @6xl:grid-cols-3 @3xl:[&>*]:min-h-72">
        <div className="@container @3xl:col-span-2">
          <Loadout />
        </div>
        <Operator />
        <div className="@container">
          <Aim />
        </div>
        <div className="@container @3xl:col-span-2">
          <Board />
        </div>
        <div className="@6xl:col-span-2">
          <Season />
        </div>
        <Maps />
      </div>
    </div>
  )
}
