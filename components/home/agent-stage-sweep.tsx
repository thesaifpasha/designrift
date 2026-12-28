const SVG = "http://www.w3.org/2000/svg"

/** How far the cut in our logo runs sideways per pixel down: 40 degrees. */
const LEAN = Math.tan((40 * Math.PI) / 180)

/** The gap beside the stripes, as in the logo. Measured along the top edge. */
const GAP = 10

/** The stripes from left to right, each as wide as this along the top edge. */
const STRIPES = [54, 32, 18]

/** Everything between the old theme and the new one. */
const BAND = STRIPES.reduce((sum, width) => sum + width, 2 * GAP)

/** What a pointer, a focus ring or a running animation can change. */
const LIVE_STYLES = [
  "color",
  "background-color",
  "border-color",
  "box-shadow",
  "opacity",
  "scale",
  "translate",
  "transform",
]
const IN_USE = "button:hover, button:focus-visible, [data-slot]:hover"

/**
 * Covers `app` with a copy of how it looks this moment and pulls that copy
 * away behind a slanted edge. Call it right before changing the theme.
 *
 * The copy is only a picture. The real app stays in place below and never
 * restarts, so playback, hover and focus carry on. A second sweep
 * can start at any time: its copy goes below the ones still leaving.
 */
export function sweepAway(
  app: HTMLElement,
  layers: HTMLElement,
  stripes: string[]
) {
  const layer = document.createElement("div")
  layer.className = "absolute inset-0"
  const copy = photograph(app)
  layer.append(copy)
  layers.prepend(layer)

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    layer.animate(
      { opacity: [1, 0] },
      { duration: 200, easing: "ease" }
    ).onfinish = () => layer.remove()
    return
  }

  const { offsetWidth: width, offsetHeight: height } = app
  const slant = height * LEAN
  const band = drawBand(height, slant, stripes)
  layer.append(band)

  // The copy ends below the middle of the band, which hides its edge.
  const right = width + slant + BAND
  const edge = (x: number) => {
    const middle = x + BAND / 2
    return `polygon(${middle}px 0, ${right}px 0, ${right}px 100%, ${middle + slant}px 100%)`
  }
  const start = -slant - BAND
  // var(--ease-in-out), which element.animate() can't read.
  const timing = { duration: 1100, easing: "cubic-bezier(0.77, 0, 0.175, 1)" }
  copy.animate({ clipPath: [edge(start), edge(width)] }, timing)
  band.animate(
    { transform: [`translateX(${start}px)`, `translateX(${width}px)`] },
    timing
  ).onfinish = () => layer.remove()
}

/**
 * Stripes with a gap on both sides, through which the page shows. Each shape
 * reaches below the one drawn after it. Two smoothed edges that only touch
 * would let specks of light through.
 */
function drawBand(height: number, slant: number, stripes: string[]) {
  const svg = document.createElementNS(SVG, "svg")
  svg.setAttribute("class", "absolute top-0 left-0")
  svg.setAttribute("width", `${BAND + slant}`)
  svg.setAttribute("height", `${height}`)
  const draw = (from: number, to: number, color: string) => {
    const shape = document.createElementNS(SVG, "polygon")
    shape.setAttribute(
      "points",
      `${from},0 ${to},0 ${to + slant},${height} ${from + slant},${height}`
    )
    shape.style.fill = color
    svg.append(shape)
  }
  draw(0, BAND, "var(--background)")
  let to = BAND - GAP
  for (let i = stripes.length - 1; i >= 0; i--) {
    const from = to - STRIPES[i]
    draw(i > 0 ? from - STRIPES[i - 1] / 2 : from, to, stripes[i])
    to = from
  }
  return svg
}

/** A lifeless copy that keeps hovered, focused and moving parts as they are. */
function photograph(app: HTMLElement): HTMLElement {
  const copy = app.cloneNode(true) as HTMLElement
  copy.classList.add("absolute", "inset-0")
  const moving = new Set(
    app
      .getAnimations({ subtree: true })
      .map(({ effect }) => effect instanceof KeyframeEffect && effect.target)
  )
  const copies = copy.querySelectorAll<HTMLElement>("*")
  app.querySelectorAll<HTMLElement>("*").forEach((element, i) => {
    copies[i].removeAttribute("id")
    // Or @starting-style would play its entrances again in the copy.
    copies[i].style.transition = "none"
    if (!moving.has(element) && !element.closest(IN_USE)) return
    const now = getComputedStyle(element)
    for (const name of LIVE_STYLES)
      copies[i].style.setProperty(name, now.getPropertyValue(name))
  })
  return copy
}
