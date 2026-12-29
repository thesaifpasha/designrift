"use client"

import { use, useEffect, useLayoutEffect, useRef, useState } from "react"

import { XrayContext } from "./scale-parts"

/** Corners are cut like the logo, 40 degrees from the vertical. */
const CUT = { height: 10, width: 10 * Math.tan((40 * Math.PI) / 180) }
/** From the edge of an element to the middle of the outline that marks it. */
const MARK_GAP = 3.75
/** Two wires side by side. */
const SPREAD = 6

type Point = [x: number, y: number]

/** One way to reach an element: up a lane, then across to it. */
interface Way {
  lane: number
  y: number
  end: Point[]
}

interface Box {
  left: number
  top: number
  right: number
  bottom: number
}

/** Runs a line from each active bar to every element that uses its step. */
export function Wires() {
  const { look, steps } = use(XrayContext)
  const svg = useRef<SVGSVGElement>(null)
  // Measuring makes the browser lay everything out on the spot, which would
  // hold up the page while it loads. So the wires wait until they can be seen.
  const [near, setNear] = useState(false)

  // No dependencies: a click can move a step to another element.
  useLayoutEffect(() => {
    if (near && svg.current) draw(svg.current)
  })

  useEffect(() => {
    const figure = svg.current?.closest("figure")
    if (!figure) return
    const sight = new IntersectionObserver(
      ([entry]) => setNear(entry.isIntersecting),
      { rootMargin: "300px" }
    )
    sight.observe(figure)
    return () => sight.disconnect()
  }, [])

  useEffect(() => {
    const figure = svg.current?.closest("figure")
    if (!near || !figure) return
    const observer = new ResizeObserver(() => {
      if (svg.current) draw(svg.current)
    })
    observer.observe(figure)
    return () => observer.disconnect()
  }, [near])

  // The new key restarts the entrance: up from the bar, or down from the part.
  return (
    <svg
      ref={svg}
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 z-1 w-full overflow-visible"
    >
      <g
        key={steps.join()}
        data-from={look && "part" in look ? "part" : "bar"}
        className="fill-none stroke-foreground [clip-path:inset(-1rem_-1rem_-1rem_-1rem)_view-box] motion-safe:transition-[clip-path] motion-safe:duration-300 motion-safe:ease-out motion-safe:data-[from=bar]:starting:[clip-path:inset(100%_-1rem_-1rem_-1rem)_view-box] motion-safe:data-[from=part]:starting:[clip-path:inset(-1rem_-1rem_100%_-1rem)_view-box]"
      >
        {steps.map((step) => (
          <path
            key={step}
            data-wire={step}
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </g>
    </svg>
  )
}

/** Measures without transforms, so a pressed or growing element can't skew it. */
function boxOf(element: HTMLElement, frame: HTMLElement): Box {
  let left = 0
  let top = 0
  for (
    let node: Element | null = element;
    node instanceof HTMLElement && node !== frame.offsetParent;
    node = node.offsetParent
  ) {
    // Offsets start inside the border of the parent, which they leave out.
    left += node.offsetLeft + (node.offsetParent?.clientLeft ?? 0)
    top += node.offsetTop + (node.offsetParent?.clientTop ?? 0)
  }
  left -= frame.offsetLeft + frame.clientLeft
  top -= frame.offsetTop + frame.clientTop
  return {
    left,
    top,
    right: left + element.offsetWidth,
    bottom: top + element.offsetHeight,
  }
}

/**
 * Routes like a circuit board: along the strip between bars and page, up an
 * empty lane beside the cards, and into the element from that side.
 */
function draw(svg: SVGSVGElement) {
  const frame = svg.parentElement
  const figure = svg.closest("figure")
  if (!frame || !figure) return

  const columns = [...frame.querySelectorAll<HTMLElement>("[data-column]")].map(
    (element) => ({ element, box: boxOf(element, frame) })
  )
  const wires = [...svg.querySelectorAll<SVGPathElement>("[data-wire]")]

  wires.forEach((wire, i) => {
    const step = wire.dataset.wire
    const bar = figure.querySelector<HTMLElement>(`[data-step="${step}"]`)
    if (!bar) return
    const shift = (i - (wires.length - 1) / 2) * SPREAD
    const top = boxOf(bar, frame).top
    svg.setAttribute("height", String(top))
    const start: Point = [topCenter(bar, frame), top]
    const strip = (top + frame.clientHeight) / 2 + shift

    if (frame.dataset.uses === step) {
      wire.setAttribute(
        "d",
        trace([start, [start[0], frame.clientHeight + MARK_GAP]])
      )
      return
    }

    const targets = frame.querySelectorAll<HTMLElement>(
      `[data-uses~="${step}"]`
    )
    const choices: Way[][] = []
    for (const target of targets) {
      const column = columns.find(({ element }) => element.contains(target))
      // Phones hide a few parts.
      if (!column || !target.offsetParent) continue
      const [left, right] = lanesOf(column.box, columns, frame)
      choices.push(
        waysTo(target, column, frame, left + shift, right + shift, shift)
      )
    }
    const lines = shortest(choices, start[0], strip).map(({ lane, y, end }) =>
      trace([start, [start[0], strip], [lane, strip], [lane, y], ...end])
    )
    wire.setAttribute("d", lines.join(""))
  })
}

/** Bars lean around their foot, which moves the top but not the layout. */
function topCenter(bar: HTMLElement, frame: HTMLElement) {
  const { left, right, top, bottom } = boxOf(bar, frame)
  return (left + right) / 2 - ((bottom - top) * CUT.width) / CUT.height
}

/** The empty lanes left and right of a column: a gap, or the page's padding. */
function lanesOf(box: Box, columns: { box: Box }[], frame: HTMLElement) {
  const beside = columns
    .map((column) => column.box)
    .filter(({ top, bottom }) => top < box.bottom && bottom > box.top)
  const before = Math.max(
    0,
    ...beside.map(({ right }) => right).filter((x) => x <= box.left)
  )
  const after = Math.min(
    frame.clientWidth,
    ...beside.map(({ left }) => left).filter((x) => x >= box.right)
  )
  return [(before + box.left) / 2, (box.right + after) / 2]
}

function waysTo(
  target: HTMLElement,
  column: { element: HTMLElement; box: Box },
  frame: HTMLElement,
  leftLane: number,
  rightLane: number,
  shift: number
): Way[] {
  const box = boxOf(target, frame)
  const isColumn = target === column.element
  const isText = target.dataset.wired === "text"
  // Text is underlined by its wire. Surfaces are met near their foot.
  const y = isText
    ? box.bottom + MARK_GAP
    : isColumn
      ? box.bottom - 40
      : (box.top + box.bottom) / 2 + shift
  const gap = isText ? 0 : MARK_GAP
  const fromLeft: Way = {
    lane: leftLane,
    y,
    end: [[isText ? box.right : box.left - gap, y]],
  }
  const fromRight: Way = {
    lane: rightLane,
    y,
    end: [[isText ? box.left : box.right + gap, y]],
  }
  if (isColumn) return [fromLeft, fromRight]

  // An element at the edge of its column has nothing between it and the lane.
  const { paddingLeft, paddingRight } = getComputedStyle(column.element)
  const slack = column.element.clientLeft + 1
  const ways: Way[] = []
  if (box.left - column.box.left <= parseFloat(paddingLeft) + slack) {
    ways.push(fromLeft)
  }
  if (column.box.right - box.right <= parseFloat(paddingRight) + slack) {
    ways.push(fromRight)
  }
  if (ways.length > 0) return ways

  // Something stands on both sides: pass below it and come in from there.
  const below = box.bottom + 2 * MARK_GAP
  const reach = (lane: number, x: number): Way => ({
    lane,
    y: below,
    end: [
      [x, below],
      [x, box.bottom + MARK_GAP],
    ],
  })
  return [reach(leftLane, box.left + 24), reach(rightLane, box.right - 24)]
}

/** Picks one way per element so that all of them share as much as possible. */
function shortest(choices: Way[][], start: number, strip: number): Way[] {
  const sets = choices.reduce<Way[][]>(
    (sets, ways) => sets.flatMap((set) => ways.map((way) => [...set, way])),
    [[]]
  )
  const length = (ways: Way[]) => {
    const lanes = new Map<number, number>()
    let across = 0
    for (const { lane, y, end } of ways) {
      lanes.set(lane, Math.max(lanes.get(lane) ?? 0, strip - y))
      across += Math.abs(end[0][0] - lane)
    }
    const xs = [start, ...lanes.keys()]
    const climbs = [...lanes.values()].reduce((sum, climb) => sum + climb, 0)
    return Math.max(...xs) - Math.min(...xs) + climbs + across
  }
  return sets.reduce((best, set) => (length(set) < length(best) ? set : best))
}

/** Draws a line through right-angled points and cuts its corners. */
function trace(points: Point[]) {
  const last = points.length - 1
  const lengthTo = (i: number) =>
    Math.abs(points[i][0] - points[i - 1][0]) +
    Math.abs(points[i][1] - points[i - 1][1])
  // A part between two corners is shared by both cuts.
  const room = (i: number) => lengthTo(i) / (i === 1 || i === last ? 1 : 2)

  let path = `M${points[0]}`
  for (let i = 1; i < last; i++) {
    const [x, y] = points[i]
    const before = points[i - 1]
    const after = points[i + 1]
    const climbs = before[0] === x
    const size = Math.min(
      1,
      room(climbs ? i : i + 1) / CUT.height,
      room(climbs ? i + 1 : i) / CUT.width
    )
    const toward = ([px, py]: Point): Point => [
      x + Math.sign(px - x) * CUT.width * size,
      y + Math.sign(py - y) * CUT.height * size,
    ]
    path += `L${toward(before)}L${toward(after)}`
  }
  return `${path}L${points[last]}`
}
