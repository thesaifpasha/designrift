import { cn } from "@/lib/utils"

/*
 * What Fernhill sells, drawn on a 120 by 120 grid in theme colors only. Every
 * piece stands on y = 104, so several of them can share a shelf.
 */

const line = "fill-none [stroke-linecap:round] [stroke-linejoin:round]"

/** Dipped in glaze, with a handle in the darkest color. */
function Mug() {
  return (
    <>
      <path
        d="M80 54h5a13 13 0 0 1 0 26h-5"
        strokeWidth="9"
        className={cn(line, "stroke-chart-5")}
      />
      <path
        d="M24 42h58v44a18 18 0 0 1-18 18H42a18 18 0 0 1-18-18z"
        className="fill-primary"
      />
      <path
        d="M24 76c7 8 12-3 20 2s10 7 18 0 13 2 20-3v11a18 18 0 0 1-18 18H42a18 18 0 0 1-18-18z"
        className="fill-chart-4"
      />
      <rect
        x="20"
        y="37"
        width="66"
        height="9"
        rx="4.5"
        className="fill-chart-5"
      />
    </>
  )
}

function Bowl() {
  return (
    <>
      <path d="M44 94h32l5 10H39z" className="fill-chart-5" />
      <path
        d="M10 56h100c0 24-17 42-36 42H46c-19 0-36-18-36-42z"
        className="fill-highlight"
      />
      <path
        d="M27 60c2 17 9 29 20 37M43 60c1 15 5 28 10 37M60 60v37M77 60c-1 15-5 28-10 37M93 60c-2 17-9 29-20 37"
        strokeWidth="2.5"
        className={cn(line, "stroke-highlight-foreground/30")}
      />
      <rect
        x="5"
        y="50"
        width="110"
        height="10"
        rx="5"
        className="fill-chart-4"
      />
    </>
  )
}

const SPECKS = [
  [38, 32],
  [52, 22],
  [76, 26],
  [94, 46],
  [96, 66],
  [82, 88],
  [58, 96],
  [34, 86],
  [21, 62],
  [24, 44],
  [54, 48],
  [70, 60],
  [50, 68],
  [66, 42],
  [74, 74],
]

function Platter() {
  return (
    <>
      <circle cx="60" cy="58" r="46" className="fill-chart-4" />
      <circle cx="60" cy="58" r="31" className="fill-primary-3" />
      {SPECKS.map(([x, y], index) => (
        <circle
          key={index}
          cx={x}
          cy={y}
          r={index % 3 ? 1.8 : 2.8}
          className="fill-chart-5"
        />
      ))}
    </>
  )
}

function Vase() {
  return (
    <>
      <path
        d="M60 50c-3-16 4-28 18-36M59 42c-3-9-9-14-18-16"
        strokeWidth="3"
        className={cn(line, "stroke-chart-2")}
      />
      <path
        d="M64 32c9-4 17-1 20 7-9 4-17 1-20-7zM55 35c-9 3-15 0-18-6 8-3 15-1 18 6z"
        className="fill-chart-2"
      />
      <circle cx="80" cy="12" r="9" className="fill-highlight" />
      <circle cx="39" cy="24" r="6.5" className="fill-highlight" />
      <path
        d="M51 52h18v7c0 9 20 13 20 28 0 11-8 17-18 17H49c-10 0-18-6-18-17 0-15 20-19 20-28z"
        className="fill-primary"
      />
      <path
        d="M39 84c1-7 8-11 13-15"
        strokeWidth="4"
        className={cn(line, "stroke-primary-foreground/45")}
      />
      <rect
        x="46"
        y="47"
        width="28"
        height="8"
        rx="4"
        className="fill-chart-5"
      />
    </>
  )
}

/** Three folded covers, tied with a ribbon. */
function Duvet() {
  return (
    <>
      <path
        d="M59 36c-5-15-22-13-20-4 1 5 12 5 20 4zM59 36c5-15 22-13 20-4-1 5-12 5-20 4z"
        className="fill-primary"
      />
      <rect
        x="14"
        y="80"
        width="92"
        height="24"
        rx="10"
        className="fill-chart-2"
      />
      <rect
        x="18"
        y="58"
        width="84"
        height="24"
        rx="10"
        className="fill-chart-4"
      />
      <rect
        x="22"
        y="36"
        width="76"
        height="24"
        rx="10"
        className="fill-highlight"
      />
      <path
        d="M72 92h26M70 70h24M70 48h20"
        strokeWidth="2.5"
        className={cn(line, "stroke-background/60")}
      />
      <path d="M53 36h12v68H53z" className="fill-primary" />
    </>
  )
}

const FAN = [
  [-27, "fill-chart-5"],
  [-9, "fill-chart-2"],
  [9, "fill-chart-4"],
  [27, "fill-highlight"],
] as const

function Napkins() {
  return (
    <>
      {FAN.map(([turn, color]) => (
        <g key={turn} transform={`rotate(${turn} 60 108)`}>
          <rect x="39" y="22" width="42" height="76" rx="3" className={color} />
          <path
            d="M44 27h32v66H44z"
            strokeWidth="1.5"
            strokeDasharray="3 4"
            className="fill-none stroke-background/60"
          />
        </g>
      ))}
      <rect
        x="38"
        y="86"
        width="44"
        height="18"
        rx="9"
        className="fill-primary"
      />
    </>
  )
}

function Towel() {
  return (
    <>
      <path d="M29 22h62v82H29z" className="fill-highlight" />
      <path
        d="M29 34h62M29 46h62M29 58h62M29 70h62M41.4 22v56M53.8 22v56M66.2 22v56M78.6 22v56"
        strokeWidth="2.5"
        className="stroke-highlight-foreground/20"
      />
      <path d="M29 78h62v9H29zM29 92h62v5H29z" className="fill-primary" />
      <rect
        x="11"
        y="16"
        width="98"
        height="10"
        rx="5"
        className="fill-chart-5"
      />
    </>
  )
}

function GlobeLamp() {
  return (
    <>
      <path d="M60 0v26" strokeWidth="2" className="stroke-foreground" />
      <rect
        x="49"
        y="23"
        width="22"
        height="8"
        rx="2"
        className="fill-chart-5"
      />
      <circle cx="60" cy="66" r="38" className="fill-highlight" />
      <path
        d="M33 40q27 9 54 0M23 57q37 11 74 0M23 75q37 11 74 0M33 92q27 9 54 0"
        strokeWidth="1.75"
        className={cn(line, "stroke-highlight-foreground/35")}
      />
    </>
  )
}

function ReadingLamp() {
  return (
    <>
      <path d="M57 54 70 104h50V44L99 30z" className="fill-highlight/30" />
      <path
        d="M34 100V54l34-26"
        strokeWidth="6"
        className={cn(line, "stroke-chart-5")}
      />
      <path d="M57.2 54A24 24 0 0 1 98.8 30z" className="fill-primary" />
      <path d="M66 49.2A14 14 0 0 0 90 35.4z" className="fill-highlight" />
      <circle cx="34" cy="54" r="6" className="fill-chart-4" />
      <rect
        x="12"
        y="97"
        width="44"
        height="7"
        rx="3.5"
        className="fill-chart-5"
      />
    </>
  )
}

function Stockpot() {
  return (
    <>
      <rect
        x="6"
        y="58"
        width="108"
        height="10"
        rx="5"
        className="fill-chart-5"
      />
      <path
        d="M20 48h80v42a14 14 0 0 1-14 14H34a14 14 0 0 1-14-14z"
        className="fill-primary"
      />
      <path d="M24 42a36 19 0 0 1 72 0z" className="fill-chart-4" />
      <rect
        x="15"
        y="41"
        width="90"
        height="9"
        rx="4.5"
        className="fill-chart-5"
      />
      <rect
        x="51"
        y="15"
        width="18"
        height="9"
        rx="4.5"
        className="fill-primary"
      />
      <path
        d="M32 62v24"
        strokeWidth="5"
        className={cn(line, "stroke-primary-foreground/50")}
      />
    </>
  )
}

function Board() {
  return (
    <>
      <path
        fillRule="evenodd"
        d="M42 10h26a14 14 0 0 1 14 14v66a14 14 0 0 1-14 14H42a14 14 0 0 1-14-14V24a14 14 0 0 1 14-14zm13 7a7 7 0 1 0 0 14 7 7 0 0 0 0-14z"
        className="fill-chart-4"
      />
      <path
        d="M39 42c4 18-3 34 1 50M54 40c5 20-3 38 1 56M70 42c-4 18 4 26 0 40"
        strokeWidth="2.5"
        className={cn(line, "stroke-chart-5/35")}
      />
      <circle cx="87" cy="83" r="21" className="fill-primary" />
      <circle cx="87" cy="83" r="17" className="fill-highlight" />
      <path
        d="M87 68v30M74 75.500l26 15M74 90.500l26-15"
        strokeWidth="2.5"
        className={cn(line, "stroke-background/70")}
      />
    </>
  )
}

function Spoon() {
  return (
    <>
      <g transform="rotate(-17 60 104)">
        <path
          d="M46 8h24a3 3 0 0 1 3 3v26c0 6-6 8-11 9h-8c-5-1-11-3-11-9V11a3 3 0 0 1 3-3z"
          className="fill-chart-4"
        />
        <rect
          x="54"
          y="40"
          width="8"
          height="64"
          rx="4"
          className="fill-chart-4"
        />
        <path
          d="M52 16v18M58 16v18M64 16v18"
          strokeWidth="3"
          className={cn(line, "stroke-background/70")}
        />
      </g>
      <g transform="rotate(17 60 104)">
        <rect
          x="58"
          y="40"
          width="8"
          height="64"
          rx="4"
          className="fill-primary"
        />
        <ellipse cx="62" cy="28" rx="15" ry="20" className="fill-primary" />
        <ellipse
          cx="62"
          cy="29"
          rx="9"
          ry="13"
          className="fill-primary-foreground/25"
        />
      </g>
    </>
  )
}

function Candles() {
  return (
    <>
      <path
        d="M42 28c-8-7-3-13 0-20 3 7 8 13 0 20zM79 46c-7-6-3-11 0-17 3 6 7 11 0 17z"
        className="fill-warning dark:fill-warning-text"
      />
      <path
        d="M42 27v8M79 45v8"
        strokeWidth="2"
        className="stroke-foreground"
      />
      <path d="M34 34h16v58H34z" className="fill-primary" />
      <path
        d="M34 34h16v13a3 3 0 0 1-6 0 3 3 0 0 0-6 0v5a2 2 0 0 1-4 0z"
        className="fill-primary-foreground/30"
      />
      <path d="M71 52h16v40H71z" className="fill-highlight" />
      <path
        d="M71 52h16v7a2 2 0 0 1-4 0 3 3 0 0 0-6 0v6a3 3 0 0 1-6 0z"
        className="fill-highlight-foreground/25"
      />
      <path
        d="M24 90h36l-5 14H29zM61 90h36l-5 14H66z"
        className="fill-chart-5"
      />
    </>
  )
}

function Throw() {
  return (
    <>
      <path d="M22 22h76v68H22z" className="fill-primary" />
      <path d="M34 22h12v68H34zM74 22h12v68H74z" className="fill-chart-4/60" />
      <path
        d="M22 38h76v11H22zM22 66h76v11H22z"
        className="fill-highlight/70"
      />
      <path
        d="M25 92v10M34 92v10M43 92v10M52 92v10M60 92v10M68 92v10M77 92v10M86 92v10M95 92v10"
        strokeWidth="4"
        className={cn(line, "stroke-primary")}
      />
      <rect
        x="11"
        y="15"
        width="98"
        height="10"
        rx="5"
        className="fill-chart-5"
      />
    </>
  )
}

const ART: Record<string, () => React.ReactNode> = {
  "Stoneware mug": Mug,
  "Ribbed pasta bowl": Bowl,
  "Speckled serving platter": Platter,
  "Glazed bud vase": Vase,
  "Linen duvet cover": Duvet,
  "Linen napkins, set of 4": Napkins,
  "Waffle bath towel": Towel,
  "Paper globe lamp": GlobeLamp,
  "Brass reading lamp": ReadingLamp,
  "Enamel stockpot": Stockpot,
  "Oak chopping board": Board,
  "Cherry wood spoon": Spoon,
  "Beeswax candles, pair": Candles,
  "Wool throw": Throw,
}

/** Everything Fernhill sells, by the names in the demo data. */
export const PRODUCT_NAMES = Object.keys(ART)

/**
 * A drawing of a product. It has no ground of its own, so give the box around
 * it one, such as bg-primary-3, bg-secondary or bg-muted.
 */
export function ProductArt({
  name,
  className,
}: {
  name: string
  className?: string
}) {
  const Art = ART[name]
  return (
    <svg viewBox="0 0 120 120" aria-hidden className={className}>
      <Art />
    </svg>
  )
}
