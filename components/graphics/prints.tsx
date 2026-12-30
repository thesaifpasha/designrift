import { cn } from "@/lib/utils"

/*
 * Printed matter for Fernhill. Every piece fills the box around it, and its type
 * grows with the box, so it works as a tile and as a poster.
 */

const paper = "@container relative size-full overflow-hidden"
const art = "absolute inset-0 size-full"
const line = "fill-none [stroke-linecap:round] [stroke-linejoin:round]"

/** A mug so close that only its big shapes are left. */
export function Poster({ className }: { className?: string }) {
  return (
    <div
      className={cn(paper, "bg-highlight text-highlight-foreground", className)}
    >
      <svg
        viewBox="0 0 300 420"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden
        className={art}
      >
        <path
          d="M206 226c-18-20 18-34 0-54s18-34 0-54M256 210c-18-20 18-34 0-54s18-34 0-54"
          strokeWidth="16"
          className={cn(line, "stroke-chart-4")}
        />
        <circle
          cx="196"
          cy="318"
          r="68"
          strokeWidth="38"
          className="fill-none stroke-chart-5"
        />
        <path d="M-20 232h216v200H-20z" className="fill-primary" />
        <path
          d="M-20 330c24 22 44-10 72 6s38 22 66 0 44 8 78-8v120H-20z"
          className="fill-chart-4"
        />
        <rect
          x="-30"
          y="212"
          width="238"
          height="30"
          rx="15"
          className="fill-chart-5"
        />
      </svg>
      <div className="relative p-[7cqw]">
        <p className="headline text-[clamp(1.75rem,18cqw,9rem)] leading-[0.9]">
          Open
          <br />
          studio
        </p>
        <p className="mt-[4cqw] text-[clamp(0.6875rem,4.6cqw,1.5rem)] leading-snug font-medium">
          Saturday, October 24
          <br />
          10 AM to 6 PM
        </p>
      </div>
    </div>
  )
}
