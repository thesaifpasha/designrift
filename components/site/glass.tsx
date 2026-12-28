"use client"

import { useEffect, useId, useRef, useState } from "react"

import { cn } from "@/lib/utils"

/** How far in from the edge the pane bends what lies behind it, in pixels. */
const RIM = 20
/** How strongly. Red bends least and blue most, as in a real lens. */
const BEND = { red: 56, green: 62, blue: 68 }

/**
 * A pane of thick glass, as a layer behind the content of its parent. It blurs
 * what scrolls past and, where the browser can, bends it along the rim. Other
 * browsers get plain frosted glass.
 */
export function Glass({ className }: { className?: string }) {
  const pane = useRef<HTMLDivElement>(null)
  const id = useId().replace(/[^\w-]/g, "")
  const [size, setSize] = useState<{
    width: number
    height: number
    radius: number
  }>()

  useEffect(() => {
    // Only Chromium applies SVG filters to a backdrop. Others claim to and
    // then show no blur at all, so this can't be feature-tested.
    if (!pane.current || !("userAgentData" in navigator)) return
    const observer = new ResizeObserver(([{ target }]) => {
      const { offsetWidth: width, offsetHeight: height } =
        target as HTMLDivElement
      const radius = parseFloat(getComputedStyle(target).borderTopLeftRadius)
      setSize({ width, height, radius })
    })
    observer.observe(pane.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={pane}
      aria-hidden
      style={size && { backdropFilter: `url(#${id}) blur(3px) saturate(1.6)` }}
      className={cn(
        "pointer-events-none absolute inset-0 rounded-2xl glass",
        className
      )}
    >
      {size && (
        <svg className="absolute size-0">
          <filter
            id={id}
            x="0"
            y="0"
            width={size.width}
            height={size.height}
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              href={drawLens(size)}
              x="0"
              y="0"
              width={size.width}
              height={size.height}
              result="lens"
            />
            {Object.entries(BEND).map(([color, scale]) => (
              <Channel key={color} color={color} scale={scale} />
            ))}
            <feBlend in="red" in2="green" mode="screen" result="warm" />
            <feBlend in="warm" in2="blue" mode="screen" />
          </filter>
        </svg>
      )}
    </div>
  )
}

/** One color of the backdrop, bent by its own amount. */
function Channel({ color, scale }: { color: string; scale: number }) {
  const keep = ["red", "green", "blue"].map((name) =>
    name === color ? "1" : "0"
  )
  return (
    <>
      <feDisplacementMap
        in="SourceGraphic"
        in2="lens"
        scale={scale}
        xChannelSelector="R"
        yChannelSelector="G"
      />
      <feColorMatrix
        values={`${keep[0]} 0 0 0 0  0 ${keep[1]} 0 0 0  0 0 ${keep[2]} 0 0  0 0 0 1 0`}
        result={color}
      />
    </>
  )
}

/**
 * The lens as an image: red says how far to shift sideways, green up or down,
 * and half strength means not at all. Only the rim differs from that.
 */
function drawLens({
  width,
  height,
  radius,
}: {
  width: number
  height: number
  radius: number
}): string {
  const inner = Math.max(0, radius - RIM / 2)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
<linearGradient id="x"><stop stop-color="#f00"/><stop offset="1"/></linearGradient>
<linearGradient id="y" x2="0" y2="1"><stop stop-color="#0f0"/><stop offset="1"/></linearGradient>
<rect width="100%" height="100%"/>
<rect width="100%" height="100%" fill="url(#x)"/>
<rect width="100%" height="100%" fill="url(#y)" style="mix-blend-mode:screen"/>
<rect x="${RIM / 2}" y="${RIM / 2}" width="${width - RIM}" height="${height - RIM}" rx="${inner}" fill="#808000" style="filter:blur(${RIM / 3}px)"/>
</svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
