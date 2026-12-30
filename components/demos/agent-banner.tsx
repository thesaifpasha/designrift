import { ProductArt } from "@/components/graphics/products"
import { cn } from "@/lib/utils"

import { DRAFTS, type DraftId } from "./agent-sale"

/** Lamps on long and short cords. Sizes are shares of the banner. */
const HANGING = [
  { cord: "h-0", size: "left-[-4%] w-[34%]" },
  { cord: "h-[24%]", size: "left-[14%] w-[78%]" },
  { cord: "h-[3%]", size: "left-[66%] w-[44%]" },
]

/** The picture of a banner. It fills the box around it. */
export function BannerArt({ draft }: { draft: DraftId | "old" }) {
  if (draft === "season")
    return (
      <span className="absolute inset-0">
        {HANGING.map(({ cord, size }) => (
          <span
            key={size}
            className={cn(
              "absolute inset-y-0 flex flex-col items-center",
              size
            )}
          >
            <span className={cn("w-[1.667%] shrink-0 bg-foreground", cord)} />
            <span className="relative w-full">
              {/* Its light. Themes with one color need it to show the lamp. */}
              <span className="absolute top-[55%] left-1/2 aspect-square w-[90%] -translate-1/2 rounded-full bg-primary-foreground/25" />
              <ProductArt name="Paper globe lamp" className="relative w-full" />
            </span>
          </span>
        ))}
      </span>
    )
  return (
    <ProductArt
      name={
        draft === "dark"
          ? "Brass reading lamp"
          : draft === "stay"
            ? "Wool throw"
            : "Ribbed pasta bowl"
      }
      className="absolute right-0 bottom-0 max-h-full w-full"
    />
  )
}

/** One letter after the other, like somebody is typing it. */
export function TypedLine({ text }: { text: string }) {
  let letter = 0
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden key={text}>
        {text.split(" ").map((word, index) => (
          <span key={index}>
            {index > 0 && " "}
            <span className="inline-block">
              {[...word].map((sign, at) => (
                <span
                  key={at}
                  className="inline-block motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in-0 motion-safe:fill-mode-both motion-safe:slide-in-from-bottom-3"
                  style={{ animationDelay: `${letter++ * 35}ms` }}
                >
                  {sign}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </>
  )
}

export const bannerLine = (draft: DraftId | "old", headline?: string) =>
  (draft !== "old" && headline) || DRAFTS[draft].headline
