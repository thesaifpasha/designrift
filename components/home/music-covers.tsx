import { cn } from "@/lib/utils"

import type { ALBUMS, AlbumTitle } from "./music-albums"

/*
 * Record sleeves drawn on a 200 by 200 grid, in theme colors only. The titles
 * need the top quarter, so the art stays below it.
 */

/**
 * Its corners grow with --radius: a square theme gets squares where a round one
 * gets circles. Half the short side is the most, or it would become an ellipse.
 */
function Block({
  color,
  ...props
}: { color: string; width: number; height: number } & Omit<
  React.SVGProps<SVGRectElement>,
  "color" | "width" | "height"
>) {
  const most = `${Math.min(props.width, props.height) / 2}px`
  return (
    <rect
      {...props}
      style={{ "--most": most } as React.CSSProperties}
      className={cn("[rx:min(var(--radius),var(--most))]", color)}
    />
  )
}

/** Rows of waves, front to back. */
function Waves() {
  return (
    <>
      <circle cx="142" cy="92" r="30" className="fill-primary-foreground" />
      {[
        ["fill-chart-4", 0],
        ["fill-highlight", 25],
        ["fill-chart-2", 0],
        ["fill-chart-5", 25],
      ].map(([color, shift], row) => (
        <path
          key={row}
          d={`M${-50 + Number(shift)} ${92 + row * 28}${"a25 16 0 0 0 50 0".repeat(6)}V200H-50Z`}
          className={String(color)}
        />
      ))}
    </>
  )
}

/**
 * Strips along the cut of our logo, with real gaps between them. Each is
 * [left, top, width, color] before the whole group is turned.
 */
const STRIPS: [number, number, number, string][] = [
  [-8, 86, 24, "fill-chart-4"],
  [20, 60, 24, "fill-primary"],
  [48, 101, 10, "fill-chart-5"],
  [62, 58, 24, "fill-highlight"],
  [90, 108, 24, "fill-chart-2"],
  [118, 78, 10, "fill-chart-5"],
  [132, 125, 24, "fill-primary"],
  [160, 117, 24, "fill-chart-4"],
  [188, 147, 10, "fill-highlight"],
  [202, 150, 24, "fill-chart-3"],
]

function Slant() {
  return (
    <g transform="rotate(-40 100 130)">
      {STRIPS.map(([x, y, width, color]) => (
        <Block key={x} x={x} y={y} width={width} height={260} color={color} />
      ))}
    </g>
  )
}

/** A clock face at half past. Each part reaches under the next one. */
function Clock() {
  return (
    <>
      <path
        d="M100 62a66 66 0 0 0 0 132v-4h4V66h-4z"
        className="fill-highlight-foreground"
      />
      <path d="M100 62a66 66 0 0 1 66 66v4h-66z" className="fill-chart-4" />
      <path d="M100 128h66a66 66 0 0 1-66 66z" className="fill-primary" />
      <rect x="94" y="82" width="12" height="100" className="fill-chart-5" />
      <circle cx="100" cy="128" r="14" className="fill-chart-5" />
    </>
  )
}

/** An office block after dark. Letters stand for lit windows. */
const WINDOWS = ["..a.b.", "a.c..a", ".ba.a.", "c..ab.", ".a.c.a"]
const LIGHTS: Record<string, string> = {
  a: "fill-primary",
  b: "fill-chart-4",
  c: "fill-highlight",
}

function Windows() {
  return WINDOWS.flatMap((row, y) =>
    [...row].map((light, x) => (
      <Block
        key={`${x}${y}`}
        x={14 + x * 29.5}
        y={64 + y * 29.5}
        width={24.5}
        height={24.5}
        color={LIGHTS[light] ?? "fill-invert-foreground/12"}
      />
    ))
  )
}

/** Quarter circles, turned by hand. Each tile is [ground, shape, turns]. */
const TILES: [string, string, number][] = [
  ["fill-primary", "fill-chart-4", 0],
  ["fill-chart-4", "fill-highlight", 1],
  ["fill-highlight", "fill-chart-4", 3],
  ["fill-chart-2", "fill-primary", 2],
  ["fill-chart-5", "fill-chart-2", 1],
  ["fill-primary", "fill-chart-5", 2],
  ["fill-chart-4", "fill-primary", 0],
  ["fill-highlight", "fill-chart-5", 3],
  ["fill-highlight", "fill-primary", 2],
  ["fill-chart-2", "fill-chart-5", 0],
  ["fill-chart-5", "fill-highlight", 1],
  ["fill-primary", "fill-chart-4", 3],
]

function Tiles() {
  const tiles = TILES.map(([ground, shape, turns], i) => ({
    ground,
    shape,
    turns,
    x: (i % 4) * 50,
    y: 56 + Math.floor(i / 4) * 50,
  }))
  // Everything reaches a little past its tile, so no hairline shows between two.
  return (
    <>
      {tiles.map(({ ground, x, y }, i) => (
        <rect key={i} x={x} y={y} width="51" height="51" className={ground} />
      ))}
      {tiles.map(({ shape, turns, x, y }, i) => (
        <path
          key={i}
          d={`M${x - 0.4} ${y - 0.4}h50.4a50 50 0 0 1-50.4 50.4z`}
          transform={`rotate(${turns * 90} ${x + 25} ${y + 25})`}
          className={shape}
        />
      ))}
    </>
  )
}

/** A square halved again and again. Each is [x, y, width, height, color]. */
const HALVES: [number, number, number, number, string][] = [
  [12, 62, 86, 126, "fill-primary-foreground"],
  [103, 62, 85, 60.5, "fill-chart-4"],
  [103, 127.5, 40, 60.5, "fill-chart-2"],
  [148, 127.5, 40, 27.5, "fill-chart-5"],
  [148, 160, 17.5, 28, "fill-highlight"],
  [170.5, 160, 17.5, 28, "fill-primary-foreground"],
]

function Halves() {
  return HALVES.map(([x, y, width, height, color]) => (
    <Block
      key={`${x} ${y}`}
      x={x}
      y={y}
      width={width}
      height={height}
      color={color}
    />
  ))
}

function Arches() {
  return [
    [132, "fill-chart-5"],
    [110, "fill-chart-2"],
    [88, "fill-primary"],
    [66, "fill-chart-4"],
    [44, "fill-highlight"],
    [22, "fill-chart-5"],
  ].map(([radius, color]) => (
    <circle
      key={radius}
      cx="100"
      cy="200"
      r={radius}
      className={String(color)}
    />
  ))
}

function Stairs() {
  return (
    <>
      {[
        "fill-chart-4",
        "fill-chart-2",
        "fill-chart-1",
        "fill-primary",
        "fill-chart-5",
      ].map((color, i) => (
        <Block
          key={color}
          x={i * 40}
          y={172 - i * 26}
          width={40.5}
          height={180}
          color={color}
        />
      ))}
      <circle cx="60" cy="122" r="22" className="fill-highlight" />
    </>
  )
}

/** The ground of each sleeve, with the text color that passes on it. */
const SLEEVES: Record<
  AlbumTitle,
  [Art: () => React.ReactNode, ground: string]
> = {
  "Low Tide": [Waves, "bg-primary text-primary-foreground"],
  "Forty Degrees": [Slant, "bg-background text-foreground"],
  "Half Past": [Clock, "bg-highlight text-highlight-foreground"],
  "Night Shift": [Windows, "bg-invert text-invert-foreground"],
  "Corner Shop": [Tiles, "bg-secondary text-secondary-foreground"],
  "Long Division": [Halves, "bg-primary text-primary-foreground"],
  "Big Room": [Arches, "bg-accent text-accent-foreground"],
  Stairwell: [Stairs, "bg-card text-card-foreground"],
}

/** A record sleeve. Without its title it shows just the art, cropped closer. */
export function Cover({
  album,
  titled,
  className,
}: {
  album: (typeof ALBUMS)[number]
  titled?: boolean
  className?: string
}) {
  const [Art, ground] = SLEEVES[album.title]
  return (
    <span
      className={cn(
        "@container relative block overflow-hidden text-left",
        ground,
        className
      )}
    >
      <svg
        aria-hidden
        viewBox={titled ? "0 0 200 200" : "25 58 142 142"}
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 size-full transition-transform duration-300 ease-out motion-safe:group-hover/cover:scale-104"
      >
        {/* Too small for a title, so the art moves up and fills the sleeve. */}
        <g
          className={cn(
            titled && "@max-[7rem]:[transform:matrix(1.41,0,0,1.41,-35,-82)]"
          )}
        >
          <Art />
        </g>
      </svg>
      {titled && (
        <span className="relative block p-[7cqw] text-[max(0.8125rem,8.5cqw)] leading-tight font-semibold tracking-tight @max-[7rem]:hidden">
          {album.title}
          <span className="block text-[max(0.6875rem,6cqw)] font-normal tracking-normal">
            {album.artist}
          </span>
        </span>
      )}
      <span className="absolute inset-0 rounded-[inherit] border border-foreground/10" />
    </span>
  )
}
