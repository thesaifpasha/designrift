"use client"

import { useRef } from "react"

import { cn } from "@/lib/utils"

const WIDTH = 800
const HEIGHT = 520

/**
 * From the horizon to your feet. By day the scale runs from its light end to the
 * dark one, the way air makes far things pale. At night the horizon still glows.
 */
const RIDGES = [
  {
    base: 300,
    swell: 46,
    wave: 74,
    seed: 1.1,
    color: "fill-primary-3 dark:fill-primary-8",
  },
  {
    base: 322,
    swell: 40,
    wave: 96,
    seed: 4.2,
    color: "fill-primary-4 dark:fill-primary-7",
  },
  {
    base: 348,
    swell: 34,
    wave: 120,
    seed: 2.6,
    color: "fill-primary-5 dark:fill-primary-6",
  },
  {
    base: 384,
    swell: 36,
    wave: 150,
    seed: 5.4,
    color: "fill-primary-7 dark:fill-primary-5",
  },
  {
    base: 414,
    swell: 34,
    wave: 170,
    seed: 0.4,
    color: "fill-primary-9 dark:fill-primary-4",
  },
  {
    base: 456,
    swell: 30,
    wave: 210,
    seed: 3.3,
    color: "fill-primary-11 dark:fill-primary-3",
  },
  {
    base: 500,
    swell: 26,
    wave: 240,
    seed: 6.1,
    color: "fill-primary-12 dark:fill-primary-1",
  },
]

type Ridge = (typeof RIDGES)[number]

const heightAt = ({ base, swell, wave, seed }: Ridge, x: number) =>
  Math.round(
    base -
      swell *
        (0.62 * Math.sin(x / wave + seed) +
          0.28 * Math.sin((x / wave) * 2.3 + seed * 2) +
          0.1 * Math.sin((x / wave) * 5.1 + seed * 3))
  )

/** A soft line through points on the ridge, closed below the picture. */
function outline(ridge: Ridge) {
  const step = 32
  let path = `M-40 ${HEIGHT + 40}V${heightAt(ridge, -40)}`
  for (let x = -40; x < WIDTH + 40; x += step) {
    const y = heightAt(ridge, x)
    const next = heightAt(ridge, x + step)
    path += `Q${x} ${y} ${x + step / 2} ${Math.round((y + next) / 2)}`
  }
  return `${path}V${HEIGHT + 40}Z`
}

/** [ridge, x, height]. Trees stand on their ridge, in its color. */
const TREES = [
  [3, 96, 26],
  [3, 116, 34],
  [3, 134, 24],
  [3, 640, 30],
  [3, 660, 40],
  [3, 684, 28],
  [4, 30, 44],
  [4, 58, 60],
  [4, 88, 46],
  [4, 520, 40],
  [4, 712, 58],
  [4, 744, 44],
  [5, 250, 58],
  [5, 286, 78],
  [5, 322, 60],
  [5, 596, 66],
  [5, 768, 84],
  [6, 40, 96],
  [6, 92, 124],
  [6, 148, 90],
]

function tree([ridge, x, height]: number[]) {
  const y = heightAt(RIDGES[ridge], x) + 6
  const half = Math.round(height * 0.26)
  const middle = y - Math.round(height * 0.42)
  return `M${x} ${y - height}l${half} ${Math.round(height * 0.62)}h${-half * 2}zM${x} ${middle - half}l${half * 1.3} ${y - middle + half}h${-half * 2.6}z`
}

const STARS = [
  [70, 60, 2],
  [148, 122, 1.5],
  [212, 44, 1.5],
  [262, 170, 2],
  [330, 84, 1.5],
  [402, 38, 2],
  [452, 148, 1.5],
  [688, 52, 1.5],
  [742, 128, 2],
  [610, 30, 1.5],
  [36, 190, 1.5],
  [774, 212, 1.5],
]

const HOUSE = { x: 432, y: heightAt(RIDGES[4], 432) }

/**
 * A valley made of one color scale. The mode of the page decides whether it is
 * day or night. It leans a little towards the pointer.
 */
export function Hills({ className }: { className?: string }) {
  const picture = useRef<SVGSVGElement>(null)
  const lean = (x: number) =>
    picture.current?.style.setProperty("--lean", String(x))

  return (
    <svg
      ref={picture}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
      onPointerMove={({ clientX, currentTarget }) => {
        const { left, width } = currentTarget.getBoundingClientRect()
        lean((clientX - left) / width - 0.5)
      }}
      onPointerLeave={() => lean(0)}
      className={cn("size-full bg-primary-2 dark:bg-primary-2", className)}
    >
      <Layer depth={0.12}>
        <g className="fill-primary-11 opacity-0 dark:opacity-100">
          {STARS.map(([x, y, r]) => (
            <circle key={x} cx={x} cy={y} r={r} />
          ))}
        </g>
        <circle cx="552" cy="168" r="78" className="fill-highlight" />
        {/* At night the same disc is a moon, with a few craters. */}
        <g className="fill-highlight-active opacity-0 dark:opacity-100">
          <circle cx="528" cy="146" r="13" />
          <circle cx="572" cy="188" r="19" />
          <circle cx="584" cy="134" r="8" />
        </g>
        <path
          d="M196 132q11-12 22 0 11-12 22 0M250 104q8-9 16 0 8-9 16 0M166 168q7-8 14 0 7-8 14 0"
          strokeWidth="3.5"
          strokeLinecap="round"
          className="fill-none stroke-primary-11 dark:opacity-0"
        />
      </Layer>
      {RIDGES.map((ridge, index) => (
        <Layer key={ridge.seed} depth={0.2 + index * 0.32}>
          <g className={ridge.color}>
            <path d={outline(ridge)} />
            <path
              d={TREES.filter(([on]) => on === index)
                .map(tree)
                .join("")}
            />
          </g>
          {index === 4 && <House />}
        </Layer>
      ))}
    </svg>
  )
}

function Layer({
  depth,
  children,
}: {
  depth: number
  children: React.ReactNode
}) {
  return (
    <g
      style={{
        transform: `translateX(calc(var(--lean, 0) * ${-depth * 14}px))`,
      }}
      className="transition-transform duration-500 ease-out motion-reduce:transform-none!"
    >
      {children}
    </g>
  )
}

/** The window is lit at night. */
function House() {
  const { x, y } = HOUSE
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M16-52h9v20h-9z"
        className="fill-primary-12 dark:fill-primary-3"
      />
      <path
        d="M-26-26h52V8h-52z"
        className="fill-primary-2 dark:fill-primary-6"
      />
      <path
        d="M-34-24 0-54l34 30z"
        className="fill-primary-12 dark:fill-primary-3"
      />
      <path d="M-14-16h12v12h-12z" className="fill-highlight" />
      <path d="M6-16h12V8H6z" className="fill-primary-12 dark:fill-primary-3" />
    </g>
  )
}
