"use client"

import { Abilities, Vitals, Weapon } from "./game-modern-deck"
import { Marks } from "./game-modern-marks"
import { Caption, Plate } from "./game-modern-parts"
import type { State } from "./game-modern-state"
import { Feed, Radar, Squad } from "./game-modern-side"
import { Sights } from "./game-modern-sights"
import { Top } from "./game-modern-top"

/**
 * The rim of the glass: two long arcs with marks at the sides, as on the visor
 * of a helmet. Lines only, so they may lie right on the scene.
 */
function Visor() {
  const arc = "M3.2 16 Q0.6 50 3.2 84"
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden
      className="absolute inset-0 size-full fill-none @max-2xl/stage:hidden"
    >
      {[false, true].map((isRight) => (
        <g
          key={String(isRight)}
          transform={isRight ? "translate(100) scale(-1 1)" : undefined}
        >
          <path
            d={arc}
            vectorEffect="non-scaling-stroke"
            strokeWidth="3"
            className="stroke-background opacity-30"
          />
          <path
            d={arc}
            vectorEffect="non-scaling-stroke"
            strokeWidth="1"
            className="stroke-foreground opacity-60"
          />
          {[30, 40, 50, 60, 70].map((y) => (
            <path
              key={y}
              d={`M${2.05 - Math.abs(y - 50) * 0.028} ${y}h${y === 50 ? 1.1 : 0.55}`}
              vectorEffect="non-scaling-stroke"
              strokeWidth="1"
              className={
                y === 50 ? "stroke-primary" : "stroke-foreground opacity-60"
              }
            />
          ))}
        </g>
      ))}
    </svg>
  )
}

/**
 * Everything on the glass of the helmet. The edges are dense and the middle stays
 * free. Both sides lean in a little, as glass that bends around a face would.
 * Only the buttons take clicks, so a click anywhere else is a shot.
 */
export function Hud({ state }: { state: State }) {
  return (
    <div
      // A click on a button of the HUD leaves the keys with the game.
      onMouseDown={(event) => {
        event.preventDefault()
        event.currentTarget.closest("section")?.focus()
      }}
      className="pointer-events-none absolute inset-0 text-foreground select-none"
    >
      <Visor />
      <Marks state={state} />
      <Sights state={state} />
      <div className="absolute inset-x-0 top-[var(--hero-inset,0px)] bottom-[var(--hud-bottom,0px)]">
        <Top state={state} />
        <div className="absolute top-3 left-3 origin-top-left [transform:perspective(50rem)_rotateY(10deg)] @max-2xl/stage:top-14 @max-2xl/stage:left-2 @7xl/stage:scale-115">
          <Squad state={state} />
        </div>
        <div className="absolute top-3 right-3 flex origin-right [transform:perspective(50rem)_rotateY(-10deg)] flex-col items-end gap-1.5 @max-2xl/stage:top-14 @max-2xl/stage:right-2">
          <div className="@max-2xl/stage:hidden">
            <Radar state={state} />
          </div>
          <Feed lines={state.feed} />
        </div>
        <div className="absolute bottom-3 left-3 flex origin-left [transform:perspective(50rem)_rotateY(8deg)] items-end gap-2 @max-2xl/stage:bottom-2 @max-2xl/stage:left-2 @max-2xl/stage:flex-col-reverse @max-2xl/stage:items-start">
          <Vitals state={state} />
          <Abilities state={state} />
        </div>
        <div className="absolute right-3 bottom-3 origin-bottom-right [transform:perspective(50rem)_rotateY(-8deg)] @max-2xl/stage:right-2 @max-2xl/stage:bottom-2 @7xl/stage:scale-120">
          <Weapon state={state} />
        </div>
        {state.isAuto && (
          <Plate
            glass
            cut="both"
            size={8}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-1 whitespace-nowrap @max-2xl/stage:bottom-40"
          >
            <Caption className="text-foreground">
              <span className="motion-reduce:hidden">Plays itself. </span>
              <span className="pointer-coarse:hidden">Click</span>
              <span className="not-pointer-coarse:hidden">Tap</span> to play
            </Caption>
          </Plate>
        )}
      </div>
    </div>
  )
}
