"use client"

import type {
  ComponentProps,
  CSSProperties,
  KeyboardEvent,
  ReactNode,
  PointerEvent as ReactPointerEvent,
} from "react"
import {
  createContext,
  useCallback,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react"
import {
  createReorder,
  createTransfer,
  definePrimitive,
  dragThreshold,
  reorderMessage,
  transferMessage,
  type ReorderDraft,
  type ReorderMessage,
  type ReorderOrientation,
  type TransferDraft,
  type TransferLists,
  type TransferMessage,
} from "@ui-sdk/core"
import {
  mergeProps,
  renderElement,
  usePrimitive,
  type RenderProp,
} from "@ui-sdk/react/primitive"
import { cn } from "cn"
import { createPortal } from "react-dom"

/** The item or column a drag moves, and where it lands (null when it goes back). */
interface KanbanDragEvent {
  active: { id: string }
  over: { id: string } | null
}

// `process` for the type checker only: a Vite app has no Node types, and
// every bundler (Vite in dev and build, Next, webpack) replaces
// process.env.NODE_ENV before a browser runs it.
declare const process: { env: { NODE_ENV?: string } }

interface KanbanAccessibility {
  /** What screen readers hear at each step. Return undefined to say nothing; a step left out uses ui-sdk's English. */
  announcements?: {
    onDragStart?: (event: Pick<KanbanDragEvent, "active">) => string | undefined
    onDragOver?: (event: KanbanDragEvent) => string | undefined
    onDragEnd?: (event: KanbanDragEvent) => string | undefined
    onDragCancel?: (event: KanbanDragEvent) => string | undefined
  }
  /** The keyboard instructions every item and column handle points at with aria-describedby. */
  screenReaderInstructions?: { draggable: string }
}

const INSTRUCTIONS =
  "To pick up an item, press Space or Enter. Use the arrow keys to move it, Space or Enter to drop it, and Escape to cancel."

const ANNOUNCEMENTS = {
  grab: "onDragStart",
  move: "onDragOver",
  drop: "onDragEnd",
  cancel: "onDragCancel",
} as const

// A press that turns into a drag does not select the handle's text.
const HANDLE_STYLE: CSSProperties = {
  userSelect: "none",
  WebkitUserSelect: "none",
}

/* Base's dnd-kit sensors: touch picks up after a 250ms hold that strays at
   most 5px, mouse and pen after 10px of travel. */
const HOLD_MS = 250
const HOLD_TOLERANCE = 5
const PRESS_DISTANCE = 10

/** Base's motion: dnd-kit's sortable transition and drop animation. */
const MOTION: KeyframeAnimationOptions = { duration: 250, easing: "ease" }

const canAnimate = (el: Element) =>
  typeof el.animate === "function" &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches

/**
 * The engine starts a drag once the pointer strays `dragThreshold` px. A
 * finger that held still gets one step past that and one back to where it
 * rests, so the drag starts with the hold.
 */
function nudge(down: PointerEvent, rest: PointerEvent) {
  const steps: [number, number][] = [
    [down.clientX + dragThreshold, down.clientY],
    [rest.clientX, rest.clientY],
  ]
  for (const [clientX, clientY] of steps) {
    document.dispatchEvent(
      new PointerEvent("pointermove", {
        pointerId: down.pointerId,
        pointerType: down.pointerType,
        isPrimary: down.isPrimary,
        clientX,
        clientY,
      })
    )
  }
}

/**
 * Hands a press on a handle to the engine the way base's sensors did: touch
 * after the hold, so a swipe still scrolls the column, board or page, and
 * mouse or pen after 10px, so a wobbly click stays a click. While the press
 * lasts, the long-press menu and the browser's own drag of a link or image
 * stay shut.
 */
function pressToDrag(down: PointerEvent, start: (down: PointerEvent) => void) {
  if (down.button !== 0 || !down.isPrimary || down.defaultPrevented) return
  const touch = down.pointerType === "touch"
  let last = down
  let pending = true
  let timer = 0
  const begin = () => {
    if (!pending) return
    pending = false
    window.clearTimeout(timer)
    start(down)
    if (touch) nudge(down, last)
  }
  const ours = (event: Event) =>
    (event as PointerEvent).pointerId === down.pointerId
  const listeners: [string, (event: Event) => void][] = [
    [
      "pointermove",
      (event) => {
        if (!pending || !ours(event)) return
        last = event as PointerEvent
        const distance = Math.hypot(
          last.clientX - down.clientX,
          last.clientY - down.clientY
        )
        if (touch ? distance > HOLD_TOLERANCE : last.buttons === 0) end()
        else if (!touch && distance > PRESS_DISTANCE) begin()
      },
    ],
    ["pointerup", (event) => ours(event) && end()],
    ["pointercancel", (event) => ours(event) && end()],
    ["contextmenu", (event) => event.preventDefault()],
    ["dragstart", (event) => event.preventDefault()],
  ]
  function end() {
    pending = false
    window.clearTimeout(timer)
    for (const [type, listener] of listeners) {
      window.removeEventListener(type, listener, true)
    }
  }
  // Capture on window: a mouse press that passes 10px starts the engine, which
  // then reads this same move on the document.
  for (const [type, listener] of listeners) {
    window.addEventListener(type, listener, true)
  }
  if (touch) timer = window.setTimeout(begin, HOLD_MS)
}

type Copy<V extends string> = {
  /** The engine's copy of the picked-up part, which an overlay fills. */
  el: HTMLElement
  key: string
  variant: V
  /** Dropped: flying onto its part before it goes. */
  landing: boolean
}

/** Where each part sits now, in viewport pixels. */
const measureParts = (parts: Map<string, HTMLElement>) =>
  new Map(
    [...parts].map(([key, el]) => [key, el.getBoundingClientRect()] as const)
  )

/** The slide each element runs, so a newer step can take it over. */
const slides = new WeakMap<Element, Animation>()

/**
 * Base's motion, drawn the FLIP way. `step` notes where every part sits
 * before a drag step moves it, and `play`, run after the commit that moved
 * them, slides each from there to its new place. On a pointer drop the copy
 * waits where the pointer let go and flies onto its part, which shows at 0.4
 * opacity meanwhile. Reduced motion skips both.
 */
function createMotion<V extends string>(
  store: {
    get(): { copy: Copy<V> | null }
    set(patch: { copy: Copy<V> | null }): void
  },
  groups: Record<V, Map<string, HTMLElement>>
) {
  let before: { variant: V; rects: Map<string, DOMRect> } | null = null
  let flight: Animation | undefined

  function land(copy: Copy<V>, rect: DOMRect | undefined) {
    const { el } = copy
    const target = groups[copy.variant].get(copy.key)
    const opacity = target?.style.opacity ?? ""
    const done = () => {
      flight = undefined
      el.remove()
      if (target) target.style.opacity = opacity
      if (store.get().copy?.el === el) store.set({ copy: null })
    }
    if (!target || !rect || !canAnimate(el)) return done()
    const at = el.getBoundingClientRect()
    target.style.opacity = "0.4"
    flight = el.animate(
      [
        { transform: "none" },
        {
          transform: `translate(${rect.left - at.left}px, ${rect.top - at.top}px)`,
        },
      ],
      { ...MOTION, fill: "forwards" }
    )
    void flight.finished.then(done, done)
  }

  return {
    /** Reads one drag step, before React renders what it changed. */
    step(
      type: ReorderMessage["type"],
      key: string,
      variant: V,
      pointer: boolean | undefined
    ) {
      if (type === "grab") {
        flight?.finish()
        // The engine makes the copy right after this message.
        if (pointer) {
          queueMicrotask(() => {
            const copies = document.querySelectorAll<HTMLElement>(
              "body > [data-drag-preview]"
            )
            const el = copies[copies.length - 1]
            if (!el) return
            el.setAttribute("data-dragging", "true")
            store.set({ copy: { el, key, variant, landing: false } })
          })
        }
        return
      }
      before = { variant, rects: measureParts(groups[variant]) }
      const { copy } = store.get()
      if (type === "move" || !copy || copy.landing) return
      if (!canAnimate(copy.el)) {
        store.set({ copy: null })
        return
      }
      // The engine took the copy out as the pointer let go; it waits there for `play`.
      document.body.append(copy.el)
      try {
        copy.el.showPopover()
      } catch {
        // No popover support: the copy still shows, below any open dialog.
      }
      store.set({ copy: { ...copy, landing: true } })
    },
    /** Runs after every commit of the root. */
    play() {
      const from = before
      const { copy } = store.get()
      const landing = copy?.landing && !flight ? copy : null
      if (!from && !landing) return
      before = null
      let to: Map<string, DOMRect> | undefined
      if (from && canAnimate(document.body)) {
        const parts = groups[from.variant]
        // Running slides stop first, so the measuring reads where parts now sit.
        for (const el of parts.values()) slides.get(el)?.cancel()
        to = measureParts(parts)
        for (const [key, el] of parts) {
          const was = from.rects.get(key)
          const now = to.get(key)
          if (!was || !now) continue
          const x = was.left - now.left
          const y = was.top - now.top
          if (Math.abs(x) < 1 && Math.abs(y) < 1) continue
          slides.set(
            el,
            el.animate(
              [
                { transform: `translate(${x}px, ${y}px)` },
                { transform: "none" },
              ],
              { ...MOTION, composite: "add" }
            )
          )
        }
      }
      if (landing) {
        land(
          landing,
          (landing.variant === from?.variant
            ? to?.get(landing.key)
            : undefined) ??
            groups[landing.variant].get(landing.key)?.getBoundingClientRect()
        )
      }
    },
  }
}

type Offset = { x: number; y: number }

type KanbanEngineState = {
  /** Every column's item values, from the value. */
  lists: TransferLists
  /** The column values, in order. */
  order: string[]
  /** The picked-up item and where every item shows while it moves. */
  moving: TransferDraft | null
  /** The picked-up column and the column order while it moves. */
  shifting: ReorderDraft | null
  /** The copy a pointer drag floats above the page, until it lands after the drop. */
  copy: Copy<"item" | "column"> | null
  /** How far each column shows from its place while a column moves. */
  columnShift: Record<string, Offset> | null
  /** How far each item shows from its place while one moves under `onMove`, which keeps the value still. */
  itemShift: Record<string, Offset> | null
}

type KanbanEngineOptions = {
  lists: TransferLists
  /** `onMove` is set: the value stays still while an item moves, so items show the draft by offsets. */
  preview: boolean
  onItemMessage: (
    message: TransferMessage,
    draft: TransferDraft | null,
    committed: TransferLists | undefined
  ) => string
  onColumnMessage: (
    message: ReorderMessage,
    draft: ReorderDraft | null,
    committed: string[] | undefined
  ) => string
}

const listWith = (lists: TransferLists, key: string) =>
  Object.keys(lists).find((list) => lists[list]!.includes(key))

const sameKeys = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((key, at) => b[at] === key)

/** Same columns in the same order, holding the same items in the same order. */
function sameLists(a: TransferLists, b: TransferLists) {
  const keys = Object.keys(a)
  return (
    sameKeys(keys, Object.keys(b)) &&
    keys.every((key) => sameKeys(a[key]!, b[key]!))
  )
}

/** How the columns run now, read from where they sit: one row, one stack, or wrapping rows. */
function boardOrientation(columns: Iterable<HTMLElement>): ReorderOrientation {
  const rects = [...columns]
    .filter((el) => el.isConnected)
    .map((el) => el.getBoundingClientRect())
  if (new Set(rects.map((rect) => Math.round(rect.top))).size <= 1) {
    return "horizontal"
  }
  return new Set(rects.map((rect) => Math.round(rect.left))).size <= 1
    ? "vertical"
    : "grid"
}

/** The column boxes at a column grab, in the order the columns then had, and how they ran. */
type Slots = {
  order: string[]
  rects: (DOMRect | undefined)[]
  orientation: ReorderOrientation
}

/**
 * Moves each column to its draft place, as dnd-kit's sorting strategies did.
 * A row or a stack lays the columns out again from the slots they had at
 * grab, so a narrow column and a wide one make room for each other; a
 * wrapping grid moves each column onto its slot's box. Offsets work wherever
 * a column sits, so wrappers and other children of the board stay put.
 */
function slotShifts({ order, rects, orientation }: Slots, draft: string[]) {
  const shift: Record<string, Offset> = {}
  const row = orientation === "horizontal"
  const [first, second] = rects
  // A right-to-left row, or a reversed flex direction, runs from the far edge.
  const reversed =
    !!first &&
    !!second &&
    (row ? second.left < first.left : second.top < first.top)
  const sign = reversed ? -1 : 1
  // The edge a slot starts at, counted along the way the columns run.
  const near = (rect: DOMRect) => {
    const [start, end] = row ? [rect.left, rect.right] : [rect.top, rect.bottom]
    return reversed ? -end : start
  }
  const size = (rect: DOMRect) => (row ? rect.width : rect.height)
  // How much longer the columns laid out so far are than the slots they took.
  let grown = 0
  draft.forEach((key, at) => {
    const from = rects[order.indexOf(key)]
    const to = rects[at]
    if (!from || !to) return
    let x = to.left - from.left
    let y = to.top - from.top
    if (orientation !== "grid") {
      const along = sign * (near(to) + grown - near(from))
      grown += size(from) - size(to)
      x = row ? along : 0
      y = row ? 0 : along
    }
    if (x || y) shift[key] = { x, y }
  })
  return shift
}

/** The layout at an item grab: every item's box, and where each list starts its stack. */
type Stacks = {
  lists: TransferLists
  rects: Map<string, DOMRect>
  frames: Map<
    string,
    { left: number; right: number; top: number; gap: number; rtl: boolean }
  >
}

function measureStacks(
  lists: TransferLists,
  items: Map<string, HTMLElement>,
  contents: Map<string, HTMLElement>
): Stacks {
  const rects = measureParts(items)
  const frames: Stacks["frames"] = new Map()
  const px = (value: string) => parseFloat(value) || 0
  for (const [list, el] of contents) {
    const box = el.getBoundingClientRect()
    const style = getComputedStyle(el)
    const [first, second] = (lists[list] ?? [])
      .slice(0, 2)
      .map((key) => rects.get(key))
    // The first item's box, or the empty list's content box.
    frames.set(list, {
      left:
        first?.left ??
        box.left + px(style.borderLeftWidth) + px(style.paddingLeft),
      right:
        first?.right ??
        box.right - px(style.borderRightWidth) - px(style.paddingRight),
      top:
        first?.top ?? box.top + px(style.borderTopWidth) + px(style.paddingTop),
      gap: first && second ? second.top - first.bottom : px(style.rowGap),
      rtl: style.direction === "rtl",
    })
  }
  return { lists, rects, frames }
}

/**
 * Lays the draft out over the grab-time layout: each list the drag changed
 * stacks its items again from its first box, so the picked-up item shows
 * where it lands and its neighbours make room, as dnd-kit's
 * verticalListSortingStrategy did.
 */
function stackShifts({ lists, rects, frames }: Stacks, draft: TransferLists) {
  const shift: Record<string, Offset> = {}
  for (const [list, keys] of Object.entries(draft)) {
    const frame = frames.get(list)
    if (!frame || sameKeys(keys, lists[list] ?? [])) continue
    let top = frame.top
    for (const key of keys) {
      const rect = rects.get(key)
      if (!rect) continue
      const x = (frame.rtl ? frame.right - rect.width : frame.left) - rect.left
      const y = top - rect.top
      if (x || y) shift[key] = { x, y }
      top += rect.height + frame.gap
    }
  }
  return shift
}

const isStep = (type: ReorderMessage["type"]) =>
  type === "grab" || type === "move"

/**
 * The drag engine: a slotless ui-sdk primitive with `createTransfer` for
 * items between columns and `createReorder` for the columns. Its kernel store
 * holds both drafts and the offsets that show them, which the parts read
 * through `useKanbanState`, and every step reaches the root's newest
 * `onItemMessage` or `onColumnMessage`, which turn it into the public
 * callbacks and the text screen readers hear.
 */
const kanbanEngine = definePrimitive({
  name: "kanban",
  options: {
    lists: "value",
    preview: "boolean",
    onItemMessage: "callback",
    onColumnMessage: "callback",
  },
  state: (options: KanbanEngineOptions): KanbanEngineState => ({
    lists: options.lists,
    order: Object.keys(options.lists),
    moving: null,
    shifting: null,
    copy: null,
    columnShift: null,
    itemShift: null,
  }),
  api: (context) => {
    const { store } = context
    // By content: a parent that rebuilds the same value every render must not wake the parts.
    context.onOptions(({ lists }) => {
      if (!sameLists(lists, store.get().lists)) {
        store.set({ lists, order: Object.keys(lists) })
      }
    })

    const disabledItems = new Set<string>()
    const itemEls = new Map<string, HTMLElement>()
    const columnEls = new Map<string, HTMLElement>()
    const contentEls = new Map<string, HTMLElement>()
    const motion = createMotion<"item" | "column">(store, {
      item: itemEls,
      column: columnEls,
    })
    // A drop's new value waits for the drop message, which reports it after onDragEnd.
    let committedLists: TransferLists | undefined
    let committedOrder: string[] | undefined
    // The layout at grab, which the offsets lay each draft out on.
    let stacks: Stacks | undefined
    let slots: Slots | undefined

    const items = createTransfer<KanbanEngineState>(context, {
      key: "lists",
      draft: "moving",
      order: () => store.get().order,
      // Items stay put while a column moves, and columns while an item does.
      disabled: (key) =>
        disabledItems.has(key) || store.get().shifting !== null,
      set: (lists) => {
        committedLists = lists
        return true
      },
      message: (message) => {
        const { moving, lists } = store.get()
        motion.step(message.type, message.key, "item", moving?.pointer)
        if (context.options().preview) {
          if (message.type === "grab") {
            stacks = measureStacks(lists, itemEls, contentEls)
          }
          store.set({
            itemShift:
              moving && stacks && isStep(message.type)
                ? stackShifts(stacks, moving.lists)
                : null,
          })
        }
        const committed = message.type === "drop" ? committedLists : undefined
        if (message.type === "drop") committedLists = undefined
        return context.options().onItemMessage(message, moving, committed)
      },
    })

    const columns = createReorder<KanbanEngineState, { disabled?: boolean }>(
      context,
      {
        slot: "column",
        key: "order",
        draft: "shifting",
        // The column stays on the board as the placeholder while a copy follows the pointer.
        preview: true,
        orientation: () => boardOrientation(columnEls.values()),
        disabled: (column) =>
          !!column.props.disabled || store.get().moving !== null,
        set: (order) => {
          committedOrder = order
          return true
        },
        message: (message) => {
          const { shifting, order } = store.get()
          motion.step(message.type, message.key, "column", shifting?.pointer)
          if (message.type === "grab") {
            slots = {
              order,
              rects: order.map((key) =>
                columnEls.get(key)?.getBoundingClientRect()
              ),
              orientation: boardOrientation(columnEls.values()),
            }
          }
          store.set({
            columnShift:
              shifting && slots && isStep(message.type)
                ? slotShifts(slots, shifting.order)
                : null,
          })
          const committed = message.type === "drop" ? committedOrder : undefined
          if (message.type === "drop") committedOrder = undefined
          return context.options().onColumnMessage(message, shifting, committed)
        },
      }
    )

    return {
      items,
      columns,
      play: motion.play,
      /** Joins an item's element; its cleanup leaves. */
      bindItem(el: HTMLElement, key: string, disabled: boolean | undefined) {
        const unbind = items.bindItem(el, key)
        itemEls.set(key, el)
        if (disabled) disabledItems.add(key)
        return () => {
          unbind()
          if (itemEls.get(key) === el) itemEls.delete(key)
          disabledItems.delete(key)
        }
      },
      /** Joins a column's element; its cleanup leaves. */
      bindColumn(el: HTMLElement, key: string, disabled: boolean | undefined) {
        const unbind = columns.bind(el, { key, props: { disabled } })
        columnEls.set(key, el)
        return () => {
          unbind()
          if (columnEls.get(key) === el) columnEls.delete(key)
        }
      },
      /** Joins a column's list, where a drag finds the items it can land between; its cleanup leaves. */
      bindList(el: HTMLElement, list: string) {
        const unbind = items.bindList(el, list)
        contentEls.set(list, el)
        return () => {
          unbind()
          if (contentEls.get(list) === el) contentEls.delete(list)
        }
      },
      /** Stops a finger on a handle from panning the page once its drag is live. */
      stopPan(event: TouchEvent) {
        const { moving, shifting } = store.get()
        if ((moving ?? shifting)?.pointer && event.cancelable) {
          event.preventDefault()
        }
      },
    }
  },
  // Never rendered: the parts render themselves and bind to the engine by
  // hand. Naming the column slot keeps the instance a typed `Primitive`.
  slots: (slot) => ({ column: slot({}) }),
})

type KanbanInternal = {
  instance: ReturnType<typeof kanbanEngine>
  instructionsId: string
  columnIds: string[]
}

const KanbanContext = createContext<KanbanInternal | null>(null)

type ColumnState = {
  value: string | undefined
  /** A column is being dragged, this one or another. */
  isDragging: boolean
  /** This column is the one picked up. */
  isPressed: boolean
  disabled: boolean | undefined
}

const ColumnContext = createContext<ColumnState>({
  value: undefined,
  isDragging: false,
  isPressed: false,
  disabled: false,
})

const OVERLAY_COLUMN: ColumnState = {
  value: undefined,
  isDragging: true,
  isPressed: false,
  disabled: false,
}

type ItemState = {
  value: string | undefined
  /** An item is being dragged, this one or another. */
  isDragging: boolean
  disabled: boolean | undefined
}

const ItemContext = createContext<ItemState>({
  value: undefined,
  isDragging: false,
  disabled: false,
})

const OVERLAY_ITEM: ItemState = {
  value: undefined,
  isDragging: true,
  disabled: false,
}

const IsOverlayContext = createContext(false)

/**
 * Client-mount gate for the `createPortal` call in Kanban, which needs
 * `document.body` and so must not run on the server or during hydration.
 *
 * A never-notifying subscription makes `useSyncExternalStore` return the server
 * snapshot (`false`) while rendering on the server and while hydrating, then the
 * client snapshot (`true`) once mounted. All three functions are module-scoped
 * so their identities stay stable; an inline `getSnapshot` is the classic cause
 * of an infinite re-subscribe loop.
 */
const subscribeToNothing = () => () => {}
const getIsMounted = () => true
const getIsMountedOnServer = () => false

/** Reads a slice of the engine's state and renders again only when it changes. */
function useKanbanState<R>(
  kanban: KanbanInternal | null,
  select: (state: KanbanEngineState) => R,
  fallback: R
) {
  const read = () => (kanban ? select(kanban.instance.get()) : fallback)
  return useSyncExternalStore(
    kanban ? kanban.instance.subscribe : subscribeToNothing,
    read,
    read
  )
}

/** An offset from the engine as a style, so the part shows at its draft place. */
const shiftStyle = (shift: Offset | null) =>
  shift ? { translate: `${shift.x}px ${shift.y}px` } : undefined

export interface KanbanMoveEvent {
  event: KanbanDragEvent
  activeContainer: string
  activeIndex: number
  overContainer: string
  overIndex: number
}

export interface KanbanCommitMeta<T> {
  kind: "item" | "column"
  event: KanbanDragEvent
  activeContainer: string
  activeIndex: number
  overContainer: string
  overIndex: number
  previousValue: Record<string, T[]>
}

export interface KanbanRootProps<T> extends Omit<
  ComponentProps<"div">,
  "children" | "onDragStart" | "onDragEnd"
> {
  render?: RenderProp
  value: Record<string, T[]>
  onValueChange: (value: Record<string, T[]>) => void
  getItemValue: (item: T) => string
  children: ReactNode
  onMove?: (event: KanbanMoveEvent) => void
  onValueCommit?: (
    value: Record<string, T[]>,
    meta: KanbanCommitMeta<T>
  ) => void
  restoreOnCancel?: boolean
  onDragStart?: (event: Pick<KanbanDragEvent, "active">) => void
  onDragEnd?: (event: KanbanDragEvent) => void
  onDragCancel?: (event: KanbanDragEvent) => void
  accessibility?: KanbanAccessibility
}

function Kanban<T>({
  value,
  onValueChange,
  getItemValue,
  children,
  className,
  render,
  onMove,
  onValueCommit,
  restoreOnCancel = false,
  onDragStart,
  onDragEnd,
  onDragCancel,
  accessibility,
  ...props
}: KanbanRootProps<T>) {
  const mounted = useSyncExternalStore(
    subscribeToNothing,
    getIsMounted,
    getIsMountedOnServer
  )
  const instructionsId = useId()

  // Where the picked-up item started and the value then. Written by the drag
  // messages only, never while rendering.
  const originRef = useRef<{
    value: Record<string, T[]>
    lists: TransferLists
    container: string
    index: number
  } | null>(null)

  const lists = useMemo(() => {
    const next: TransferLists = {}
    for (const key of Object.keys(value)) {
      next[key] = value[key]!.map(getItemValue)
    }
    if (process.env.NODE_ENV !== "production") {
      const seen = new Set<string>()
      for (const ids of Object.values(next)) {
        for (const id of ids) {
          if (seen.has(id)) {
            console.warn(
              `[Kanban] Duplicate item id "${id}". Item ids must be unique across all columns, or drag and drop will misbehave.`
            )
            break
          }
          seen.add(id)
        }
      }
    }
    return next
  }, [value, getItemValue])

  const columnIds = useMemo(() => Object.keys(lists), [lists])

  // The value the lists describe, built from the items of the newest value.
  const valueOf = (next: TransferLists) => {
    const byId = new Map<string, T>()
    for (const items of Object.values(value)) {
      for (const item of items) byId.set(getItemValue(item), item)
    }
    const result: Record<string, T[]> = {}
    for (const [column, ids] of Object.entries(next)) {
      result[column] = ids.flatMap((id) => {
        const item = byId.get(id)
        return item === undefined ? [] : [item]
      })
    }
    return result
  }

  // Reports a finished item move, unless it landed where it started.
  const commitItem = (
    final: Record<string, T[]>,
    finalLists: TransferLists,
    event: KanbanDragEvent
  ) => {
    const origin = originRef.current
    const overContainer = listWith(finalLists, event.active.id)
    if (!onValueCommit || !origin || overContainer === undefined) return
    const overIndex = finalLists[overContainer]!.indexOf(event.active.id)
    if (overContainer === origin.container && overIndex === origin.index) {
      return
    }
    onValueCommit(final, {
      kind: "item",
      event,
      activeContainer: origin.container,
      activeIndex: origin.index,
      overContainer,
      overIndex,
      previousValue: origin.value,
    })
  }

  // Every step of an item drag, read with this render's props.
  const onItemMessage = (
    message: TransferMessage,
    draft: TransferDraft | null,
    committed: TransferLists | undefined
  ) => {
    const { type, key } = message
    if (type === "grab" && draft) {
      originRef.current = {
        value,
        lists: draft.lists,
        container: draft.from,
        index: draft.lists[draft.from]!.indexOf(key),
      }
    }
    const origin = originRef.current
    const to = draft ? listWith(draft.lists, key) : undefined
    const index = draft && to !== undefined ? draft.lists[to]!.indexOf(key) : -1
    // The item whose place it takes, or the column when it lands at the end.
    const event: KanbanDragEvent = {
      active: { id: key },
      over:
        type === "cancel" || to === undefined
          ? null
          : { id: origin?.lists[to]?.[index] ?? to },
    }

    if (type === "grab") onDragStart?.({ active: event.active })
    // Without onMove, the value follows the drag, so the board shows each step.
    if (type === "move" && draft && !onMove) {
      onValueChange(valueOf(draft.lists))
    }
    if (type === "drop" && draft) {
      onDragEnd?.(event)
      if (onMove) {
        if (origin && to !== undefined) {
          onMove({
            event,
            activeContainer: origin.container,
            activeIndex: origin.index,
            overContainer: to,
            overIndex: index,
          })
        }
      } else {
        const final = valueOf(draft.lists)
        // Set only when the live value had not caught up with the last step.
        if (committed) onValueChange(final)
        commitItem(final, draft.lists, event)
      }
    }
    if (type === "cancel") {
      if (origin && !onMove) {
        // Escape either undoes the steps the value followed, or keeps and commits them.
        if (restoreOnCancel) onValueChange(origin.value)
        else commitItem(value, lists, event)
      }
      onDragCancel?.(event)
    }
    if (type === "drop" || type === "cancel") originRef.current = null

    const announce = accessibility?.announcements?.[ANNOUNCEMENTS[type]]
    if (announce) return announce(event) ?? ""
    // A restored item is back where it started, not where the value last put it.
    return transferMessage(
      type === "cancel" && restoreOnCancel && !onMove && origin
        ? {
            ...message,
            list: origin.container,
            position: origin.index + 1,
            total: origin.lists[origin.container]!.length,
          }
        : message
    )
  }

  // Every step of a column drag, read with this render's props.
  const onColumnMessage = (
    message: ReorderMessage,
    draft: ReorderDraft | null,
    committed: string[] | undefined
  ) => {
    const { type, key } = message
    const at = draft ? draft.order.indexOf(key) : -1
    const event: KanbanDragEvent = {
      active: { id: key },
      over: type === "cancel" ? null : { id: columnIds[at] ?? key },
    }

    if (type === "grab") onDragStart?.({ active: event.active })
    if (type === "drop") {
      onDragEnd?.(event)
      if (committed) {
        const newColumns: Record<string, T[]> = {}
        for (const column of committed) newColumns[column] = value[column]!
        onValueChange(newColumns)
        onValueCommit?.(newColumns, {
          kind: "column",
          event,
          activeContainer: key,
          activeIndex: columnIds.indexOf(key),
          overContainer: event.over?.id ?? key,
          overIndex: committed.indexOf(key),
          previousValue: value,
        })
      }
    }
    if (type === "cancel") onDragCancel?.(event)

    const announce = accessibility?.announcements?.[ANNOUNCEMENTS[type]]
    return announce ? (announce(event) ?? "") : reorderMessage(message)
  }

  const { instance } = usePrimitive(kanbanEngine, {
    lists,
    preview: !!onMove,
    onItemMessage,
    onColumnMessage,
  })
  const kanban = useMemo(
    () => ({ instance, instructionsId, columnIds }),
    [instance, instructionsId, columnIds]
  )
  const isDragging = useKanbanState(
    kanban,
    (state) => state.moving !== null || state.shifting !== null,
    false
  )
  // Each of these moves parts, so the root renders again and the effect below
  // plays the motion. Without onMove, the value's own commits do the same.
  useKanbanState(kanban, (state) => state.copy, null)
  useKanbanState(kanban, (state) => state.columnShift, null)
  useKanbanState(kanban, (state) => state.itemShift, null)
  useLayoutEffect(() => instance.api.play())

  const defaultProps = {
    "data-slot": "kanban",
    "data-dragging": isDragging,
    className: cn(isDragging && "cursor-grabbing!", className),
    children,
  }

  return (
    <KanbanContext.Provider value={kanban}>
      {renderElement("div", mergeProps(defaultProps, props), render)}
      {mounted &&
        createPortal(
          <div id={instructionsId} hidden>
            {accessibility?.screenReaderInstructions?.draggable ?? INSTRUCTIONS}
          </div>,
          document.body
        )}
    </KanbanContext.Provider>
  )
}

export type KanbanBoardProps = ComponentProps<"div"> & { render?: RenderProp }

function KanbanBoard({ className, render, ...props }: KanbanBoardProps) {
  const defaultProps = {
    "data-slot": "kanban-board",
    className: cn("grid auto-rows-fr gap-4 sm:grid-cols-3", className),
  }

  return renderElement("div", mergeProps(defaultProps, props), render)
}

export interface KanbanColumnProps extends ComponentProps<"div"> {
  render?: RenderProp
  value: string
  disabled?: boolean
}

function KanbanColumn({
  value,
  className,
  render,
  disabled,
  ...props
}: KanbanColumnProps) {
  const isOverlay = useContext(IsOverlayContext)
  const kanban = useContext(KanbanContext)
  const instance = kanban?.instance

  const isColumnDragging = useKanbanState(
    kanban,
    (state) => state.shifting !== null,
    false
  )
  const isSortableDragging = useKanbanState(
    kanban,
    (state) => !isOverlay && state.shifting?.key === value,
    false
  )
  const shift = useKanbanState(
    kanban,
    (state) => (isOverlay ? null : (state.columnShift?.[value] ?? null)),
    null
  )

  const bind = useCallback(
    (el: HTMLElement | null) => {
      if (!el || !instance || isOverlay) return
      return instance.api.bindColumn(el, value, disabled)
    },
    [instance, value, disabled, isOverlay]
  )

  const columnContext = useMemo(
    () =>
      isOverlay
        ? OVERLAY_COLUMN
        : {
            value,
            isDragging: isColumnDragging,
            isPressed: isSortableDragging,
            disabled,
          },
    [isOverlay, value, isColumnDragging, isSortableDragging, disabled]
  )

  const defaultProps = isOverlay
    ? {
        "data-slot": "kanban-column",
        "data-value": value,
        "data-dragging": true,
        className: cn("group/kanban-column flex flex-col", className),
      }
    : {
        "data-slot": "kanban-column",
        "data-value": value,
        "data-dragging": isSortableDragging,
        "data-disabled": disabled,
        ref: bind,
        style: shiftStyle(shift),
        className: cn(
          "group/kanban-column flex flex-col",
          isSortableDragging && "z-50 opacity-50",
          disabled && "opacity-50",
          className
        ),
      }

  return (
    <ColumnContext.Provider value={columnContext}>
      {renderElement("div", mergeProps(defaultProps, props), render)}
    </ColumnContext.Provider>
  )
}

export interface KanbanColumnHandleProps extends ComponentProps<"div"> {
  render?: RenderProp
  cursor?: boolean
}

function KanbanColumnHandle({
  className,
  render,
  cursor = true,
  ...props
}: KanbanColumnHandleProps) {
  const { value, isDragging, isPressed, disabled } = useContext(ColumnContext)
  const kanban = useContext(KanbanContext)
  // The copy in an overlay, and a handle outside a column, start nothing.
  const api = kanban && value !== undefined ? kanban.instance.api : undefined

  const defaultProps = {
    "data-slot": "kanban-column-handle",
    "data-dragging": isDragging,
    "data-disabled": disabled,
    ...(api && {
      role: "button",
      tabIndex: 0,
      "aria-roledescription": "sortable",
      "aria-describedby": kanban?.instructionsId,
      "aria-pressed": isPressed || undefined,
      "aria-disabled": !!disabled,
      style: disabled ? undefined : HANDLE_STYLE,
      // Added before any touch starts: iOS and Chrome only let a listener that was there cancel a pan.
      ref: (el: HTMLElement | null) =>
        el?.addEventListener("touchmove", api.stopPan, { passive: false }),
    }),
    onPointerDown:
      api && value !== undefined
        ? (event: ReactPointerEvent<HTMLElement>) =>
            pressToDrag(event.nativeEvent, (down) =>
              api.columns.pointerdown(down, value)
            )
        : undefined,
    onKeyDown:
      api && value !== undefined
        ? (event: KeyboardEvent<HTMLElement>) =>
            api.columns.keydown(event.nativeEvent, value)
        : undefined,
    className: cn(
      /* Keyboard focus shows it too. focus-within would also match the focus
         a mousedown gives the handle, so it would stay shown after a drag. */
      "opacity-0 transition-opacity group-hover/kanban-column:opacity-100 focus-visible:opacity-100 has-focus-visible:opacity-100",
      cursor && (isDragging ? "cursor-grabbing!" : "cursor-grab!"),
      className
    ),
  }

  return renderElement("div", mergeProps(defaultProps, props), render)
}

export interface KanbanItemProps extends ComponentProps<"div"> {
  render?: RenderProp
  value: string
  disabled?: boolean
}

function KanbanItem({
  value,
  className,
  render,
  disabled,
  ...props
}: KanbanItemProps) {
  const isOverlay = useContext(IsOverlayContext)
  const kanban = useContext(KanbanContext)
  const instance = kanban?.instance

  const isSortableDragging = useKanbanState(
    kanban,
    (state) => !isOverlay && state.moving?.key === value,
    false
  )
  const isItemDragging = useKanbanState(
    kanban,
    (state) => state.moving !== null,
    false
  )
  const shift = useKanbanState(
    kanban,
    (state) => (isOverlay ? null : (state.itemShift?.[value] ?? null)),
    null
  )

  // Joins the item to the engine, which measures it and finds it by its value.
  const bind = useCallback(
    (el: HTMLElement | null) => {
      if (!el || !instance || isOverlay) return
      return instance.api.bindItem(el, value, disabled)
    },
    [instance, value, disabled, isOverlay]
  )

  const itemContext = useMemo(
    () =>
      isOverlay
        ? OVERLAY_ITEM
        : { value, isDragging: isItemDragging, disabled },
    [isOverlay, value, isItemDragging, disabled]
  )

  const defaultProps = isOverlay
    ? {
        "data-slot": "kanban-item",
        "data-value": value,
        "data-dragging": true,
        className: cn(className),
      }
    : {
        "data-slot": "kanban-item",
        "data-value": value,
        "data-dragging": isSortableDragging,
        "data-disabled": disabled,
        ref: bind,
        role: "button",
        tabIndex: 0,
        "aria-roledescription": "sortable",
        "aria-describedby": kanban?.instructionsId,
        "aria-pressed": isSortableDragging || undefined,
        "aria-disabled": !!disabled,
        // Space or Enter on the item itself picks it up; keys pressed in controls inside it pass by.
        onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
          if (instance && event.target === event.currentTarget) {
            instance.api.items.keydown(event.nativeEvent, value)
          }
        },
        style: shiftStyle(shift),
        className: cn(
          isSortableDragging && "z-50 opacity-50",
          disabled && "opacity-50",
          className
        ),
      }

  return (
    <ItemContext.Provider value={itemContext}>
      {renderElement("div", mergeProps(defaultProps, props), render)}
    </ItemContext.Provider>
  )
}

export interface KanbanItemHandleProps extends ComponentProps<"div"> {
  render?: RenderProp
  cursor?: boolean
}

function KanbanItemHandle({
  className,
  render,
  cursor = true,
  ...props
}: KanbanItemHandleProps) {
  const { value, isDragging, disabled } = useContext(ItemContext)
  const kanban = useContext(KanbanContext)
  // The copy in an overlay, and a handle outside an item, start nothing.
  const api = kanban && value !== undefined ? kanban.instance.api : undefined

  const defaultProps = {
    "data-slot": "kanban-item-handle",
    "data-dragging": isDragging,
    "data-disabled": disabled,
    // Added before any touch starts: iOS and Chrome only let a listener that was there cancel a pan.
    ref: api
      ? (el: HTMLElement | null) =>
          el?.addEventListener("touchmove", api.stopPan, { passive: false })
      : undefined,
    onPointerDown:
      api && value !== undefined
        ? (event: ReactPointerEvent<HTMLElement>) =>
            pressToDrag(event.nativeEvent, (down) =>
              api.items.pointerdown(down, value)
            )
        : undefined,
    onKeyDown:
      api && value !== undefined
        ? (event: KeyboardEvent<HTMLElement>) =>
            api.items.keydown(event.nativeEvent, value)
        : undefined,
    style: api && !disabled ? HANDLE_STYLE : undefined,
    className: cn(
      cursor && (isDragging ? "cursor-grabbing!" : "cursor-grab!"),
      className
    ),
  }

  return renderElement("div", mergeProps(defaultProps, props), render)
}

export interface KanbanColumnContentProps extends ComponentProps<"div"> {
  render?: RenderProp
  value: string
}

function KanbanColumnContent({
  value,
  className,
  render,
  ...props
}: KanbanColumnContentProps) {
  const isOverlay = useContext(IsOverlayContext)
  const kanban = useContext(KanbanContext)
  const instance = kanban?.instance

  // Joins the column's list, where a drag finds the items it can land between.
  const bind = useCallback(
    (el: HTMLElement | null) => {
      if (!el || !instance || isOverlay) return
      return instance.api.bindList(el, value)
    },
    [instance, value, isOverlay]
  )

  const columnIds = kanban?.columnIds ?? []
  if (!columnIds.includes(value)) {
    throw new Error(
      `KanbanColumnContent: column "${value}" was not found in the Kanban value. ` +
        `Available columns: ${columnIds.join(", ") || "(none)"}.`
    )
  }

  const defaultProps = {
    "data-slot": "kanban-column-content",
    ref: bind,
    className: cn("flex flex-col gap-2", className),
  }

  return renderElement("div", mergeProps(defaultProps, props), render)
}

/** Attributes the engine's copy keeps once an overlay part takes it over. */
const COPY_ATTRIBUTES = new Set([
  "popover",
  "inert",
  "aria-hidden",
  "data-drag-preview",
])

/**
 * Turns the engine's copy into a bare frame for the overlay's own content:
 * drops the cloned element's attributes, look and children, and keeps where
 * it sits, its size and the translate the engine moves it by.
 */
function clearCopy(copy: HTMLElement, keep: Node | null) {
  const { left, top, width, height, translate } = copy.style
  for (const { name } of [...copy.attributes]) {
    if (!COPY_ATTRIBUTES.has(name)) copy.removeAttribute(name)
  }
  Object.assign(copy.style, {
    position: "fixed",
    inset: "auto",
    left,
    top,
    width,
    height,
    margin: "0",
    padding: "0",
    border: "0",
    background: "none",
    color: "inherit",
    overflow: "visible",
    pointerEvents: "none",
    zIndex: "2147483647",
    translate,
  })
  for (const node of [...copy.childNodes]) {
    if (node !== keep) node.remove()
  }
}

/** Renders overlay content inside the copy the engine moves with the pointer. */
function DragCopy({
  copy,
  className,
  style,
  children,
}: {
  copy: HTMLElement
  className?: string
  style?: CSSProperties
  children: ReactNode
}) {
  const wrapper = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => clearCopy(copy, wrapper.current), [copy])

  return createPortal(
    <IsOverlayContext.Provider value={true}>
      <div
        ref={wrapper}
        className={cn("z-50 size-full cursor-grabbing", className)}
        style={style}
      >
        {children}
      </div>
    </IsOverlayContext.Provider>,
    copy
  )
}

export interface KanbanOverlayProps {
  className?: string
  style?: CSSProperties
  children?:
    | ReactNode
    | ((params: { value: string; variant: "column" | "item" }) => ReactNode)
}

function KanbanOverlay({ children, className, style }: KanbanOverlayProps) {
  const kanban = useContext(KanbanContext)
  // Kept through the landing, when the draft is already gone.
  const copy = useKanbanState(kanban, (state) => state.copy, null)

  if (!copy) return null

  return (
    <DragCopy copy={copy.el} className={className} style={style}>
      {typeof children === "function"
        ? children({ value: copy.key, variant: copy.variant })
        : children}
    </DragCopy>
  )
}

export {
  Kanban,
  KanbanBoard,
  KanbanColumn,
  KanbanColumnHandle,
  KanbanItem,
  KanbanItemHandle,
  KanbanColumnContent,
  KanbanOverlay,
}