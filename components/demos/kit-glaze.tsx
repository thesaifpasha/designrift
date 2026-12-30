"use client"

import { useState } from "react"

import { ProductArt } from "@/components/graphics/products"
import { cn } from "@/lib/utils"

import { FOCUS, Slab } from "./kit-parts"

const GLAZES = [
  "--primary",
  "--highlight",
  "--chart-1",
  "--chart-2",
  "--chart-4",
  "--chart-5",
]

/** The mug is drawn in the main color, so it gets another one here. */
export function GlazeTile() {
  const [glaze, setGlaze] = useState(1)
  return (
    <Slab ground="tint" className="flex grow flex-col">
      <div className="flex justify-between font-medium">
        <h3>Stoneware mug</h3>
        <p className="tabular-nums">Glaze {glaze + 1}</p>
      </div>
      <div
        className="relative my-2 min-h-44 flex-1"
        style={{ "--primary": `var(${GLAZES[glaze]})` } as React.CSSProperties}
      >
        <ProductArt
          name="Stoneware mug"
          className="absolute inset-0 size-full transition-colors"
        />
      </div>
      <div role="group" aria-label="Glaze" className="flex justify-between">
        {GLAZES.map((color, index) => (
          <button
            key={color}
            type="button"
            aria-label={`Glaze ${index + 1}`}
            aria-pressed={index === glaze}
            onClick={() => setGlaze(index)}
            className={cn(
              "size-7 press rounded-full ring-offset-2 ring-offset-primary-3 [--press:0.9] hover:ring-2 hover:ring-primary-7 aria-pressed:ring-2 aria-pressed:ring-primary-12",
              FOCUS
            )}
            style={{ background: `var(${color})` }}
          />
        ))}
      </div>
    </Slab>
  )
}
