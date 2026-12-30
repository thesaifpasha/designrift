"use client"

import type {
  ComponentProps,
  CSSProperties,
  KeyboardEvent,
  ReactNode,
  PointerEvent as ReactPointerEvent,
} from "react"
import {
  Children,
  createContext,
  isValidElement,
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
  definePrimitive,
  dragThreshold,
  reorderMessage,
  type ReorderDraft,
  type ReorderMessage,
  type ReorderOrientation,
} from "@ui-sdk/core"
import {
  mergeProps,
  renderElement,
  usePrimitive,
  type RenderProp,
} from "@ui-sdk/react/primitive"
import { cn } from "cn"
import { createPortal } from "react-dom"

/** The item a drag moves, and the item whose place it takes (null when it goes back). */
interface SortableDragEvent {
  active: { id: string }
  over: { id: string } | null
}

// `process` for the type checker only: a Vite app has no Node types, and
// every bundler (Vite in dev and build, Next, webpack) replaces
// process.env.NODE_ENV before a browser runs it.
declare const process: { env: { NODE_ENV?: string } }

interface SortableAccessibility {
  /** What screen readers hear at each step. Return undefined to say nothing; a step left out uses ui-sdk's English. */
  announcements?: {
    onDragStart?: (
      event: Pick<SortableDragEvent, "active">
    ) => string | undefined
    onDragOver?: (event: SortableDragEvent) => string | undefined
    onDragEnd?: (event: SortableDragEvent) => string | undefined
    onDragCancel?: (event: SortableDragEvent) => string | undefined
  }
  /** The keyboard instructions every item points at with aria-describedby. */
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
 * after the hold, so a swipe still scrolls the column or the page, and mouse
 * or pen after 10px, so a wobbly click stays a click. While the press lasts,
 * the long-press menu and the browser's own drag of a link or image stay shut.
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

type SortableEngineState = {
  /** The committed order of item values. */
  order: string[]
  /** The picked-up item and the order the list shows while it moves. */
  moving: ReorderDraft | null
  /** The copy a pointer drag floats above the page, until it lands after the drop. */
  copy: Copy<"item"> | null
}

type SortableEngineOptions = {
  ids: string[]
  orientation: ReorderOrientation
  onMessage: (
    message: ReorderMessage,
    draft: ReorderDraft | null,
    committed: string[] | undefined
  ) => string
}

/**
 * The drag engine: a slotless ui-sdk primitive around `createReorder`. Its
 * kernel store holds the draft the parts read through `useEngineState`, and
 * every step reaches the root's newest `onMessage`, which turns it into the
 * public callbacks and the text screen readers hear.
 */
const sortableEngine = definePrimitive({
  name: "sortable",
  options: { ids: "value", orientation: "string", onMessage: "callback" },
  state: (options: SortableEngineOptions): SortableEngineState => ({
    order: options.ids,
    moving: null,
    copy: null,
  }),
  sync: (options) => ({ order: options.ids }),
  api: (context) => {
    const { store } = context
    const parts = new Map<string, HTMLElement>()
    const motion = createMotion<"item">(store, { item: parts })
    // A drop's new order waits for the drop message, which reports it after onDragEnd.
    let committed: string[] | undefined
    const reorder = createReorder<SortableEngineState, { disabled?: boolean }>(
      context,
      {
        slot: "item",
        key: "order",
        draft: "moving",
        // The item stays in the list as the placeholder while a copy follows the pointer.
        preview: true,
        orientation: () => context.options().orientation,
        disabled: (item) => !!item.props.disabled,
        set: (order) => {
          committed = order
          return true
        },
        message: (message) => {
          const { moving } = store.get()
          motion.step(message.type, message.key, "item", moving?.pointer)
          const order = message.type === "drop" ? committed : undefined
          if (message.type === "drop") committed = undefined
          return context.options().onMessage(message, moving, order)
        },
      }
    )
    return {
      ...reorder,
      /** Joins an item's element to the engine and the slides; its cleanup leaves. */
      bind(el: HTMLElement, part: Parameters<typeof reorder.bind>[1]) {
        parts.set(part.key, el)
        const unbind = reorder.bind(el, part)
        return () => {
          unbind()
          if (parts.get(part.key) === el) parts.delete(part.key)
        }
      },
      play: motion.play,
      /** Stops a finger on a handle from panning the page once its drag is live. */
      stopPan(event: TouchEvent) {
        if (store.get().moving?.pointer && event.cancelable) {
          event.preventDefault()
        }
      },
    }
  },
  // Never rendered: the parts render themselves and bind to the reorder by
  // hand. Naming the item slot keeps the instance a typed `Primitive`.
  slots: (slot) => ({ item: slot({}) }),
})

type SortableInternal = {
  instance: ReturnType<typeof sortableEngine>
  instructionsId: string
}

const SortableInternalContext = createContext<SortableInternal | null>(null)

const IsOverlayContext = createContext(false)

type SortableItemState = {
  engine: SortableInternal | null
  value: string | undefined
  isDragging: boolean
  disabled: boolean | undefined
}

const SortableItemContext = createContext<SortableItemState>({
  engine: null,
  value: undefined,
  isDragging: false,
  disabled: false,
})

const OVERLAY_ITEM: SortableItemState = {
  engine: null,
  value: undefined,
  isDragging: true,
  disabled: false,
}

/**
 * Client-mount gate for the `createPortal` call below, which needs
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
function useEngineState<R>(
  engine: SortableInternal | null,
  select: (state: SortableEngineState) => R,
  fallback: R
) {
  const read = () => (engine ? select(engine.instance.get()) : fallback)
  return useSyncExternalStore(
    engine ? engine.instance.subscribe : subscribeToNothing,
    read,
    read
  )
}

const valueOf = (child: ReactNode) =>
  isValidElement<{ value?: unknown }>(child) &&
  typeof child.props.value === "string"
    ? child.props.value
    : undefined

/**
 * The children with the items in `order`, the draft's while one moves. Items
 * keep their keys, so React moves their elements; a child with no matching
 * `value` keeps its place.
 */
function inDraftOrder(
  children: ReactNode,
  order: readonly string[] | undefined
) {
  const list = Children.toArray(children)
  if (!order) return list
  const rank = new Map(order.map((key, index) => [key, index]))
  const items = list.flatMap((child, slot) => {
    const key = valueOf(child)
    const at = key === undefined ? undefined : rank.get(key)
    return at === undefined ? [] : [{ child, slot, at }]
  })
  const sorted = [...items].sort((a, b) => a.at - b.at)
  items.forEach(({ slot }, index) => {
    list[slot] = sorted[index]!.child
  })
  return list
}

// Multipurpose Sortable Component
export interface SortableCommitMeta<T> {
  event: SortableDragEvent
  activeIndex: number
  overIndex: number
  previousValue: T[]
}

export interface SortableRootProps<T> extends Omit<
  ComponentProps<"div">,
  "onDragStart" | "onDragEnd" | "children"
> {
  render?: RenderProp
  value: T[]
  onValueChange: (value: T[]) => void
  getItemValue: (item: T) => string
  children: ReactNode
  onMove?: (event: {
    event: SortableDragEvent
    activeIndex: number
    overIndex: number
  }) => void
  onValueCommit?: (value: T[], meta: SortableCommitMeta<T>) => void
  strategy?: "horizontal" | "vertical" | "grid"
  onDragStart?: (event: Pick<SortableDragEvent, "active">) => void
  onDragEnd?: (event: SortableDragEvent) => void
  onDragCancel?: (event: SortableDragEvent) => void
  accessibility?: SortableAccessibility
}

function Sortable<T>({
  value,
  onValueChange,
  getItemValue,
  className,
  render,
  onMove,
  onValueCommit,
  strategy = "vertical",
  onDragStart,
  onDragEnd,
  onDragCancel,
  accessibility,
  children,
  ...props
}: SortableRootProps<T>) {
  const mounted = useSyncExternalStore(
    subscribeToNothing,
    getIsMounted,
    getIsMountedOnServer
  )
  const instructionsId = useId()

  const itemIds = useMemo(() => {
    const ids = value.map(getItemValue)
    if (process.env.NODE_ENV !== "production") {
      const seen = new Set<string>()
      for (const id of ids) {
        if (seen.has(id)) {
          console.warn(
            `[Sortable] Duplicate item id "${id}". Item ids must be unique, or drag and drop will misbehave.`
          )
          break
        }
        seen.add(id)
      }
    }
    return ids
  }, [value, getItemValue])

  // Every step of a drag, read with this render's props. The value does not
  // change while an item moves, so it is the value the drag started from.
  const onMessage = (
    message: ReorderMessage,
    draft: ReorderDraft | null,
    committed: string[] | undefined
  ) => {
    const { type, key } = message
    const at = draft ? draft.order.indexOf(key) : -1
    const event: SortableDragEvent = {
      active: { id: key },
      over: type === "cancel" ? null : { id: itemIds[at] ?? key },
    }
    if (type === "grab") onDragStart?.({ active: event.active })
    if (type === "drop") {
      onDragEnd?.(event)
      if (committed) {
        const activeIndex = itemIds.indexOf(key)
        const overIndex = committed.indexOf(key)
        if (onMove) {
          onMove({ event, activeIndex, overIndex })
        } else {
          const byId = new Map(value.map((item) => [getItemValue(item), item]))
          const newValue = committed.flatMap((id) => {
            const item = byId.get(id)
            return item === undefined ? [] : [item]
          })
          onValueChange(newValue)
          onValueCommit?.(newValue, {
            event,
            activeIndex,
            overIndex,
            previousValue: value,
          })
        }
      }
    }
    if (type === "cancel") onDragCancel?.(event)
    const announce = accessibility?.announcements?.[ANNOUNCEMENTS[type]]
    return announce ? (announce(event) ?? "") : reorderMessage(message)
  }

  const { instance } = usePrimitive(sortableEngine, {
    ids: itemIds,
    orientation: strategy,
    onMessage,
  })
  const engine = useMemo(
    () => ({ instance, instructionsId }),
    [instance, instructionsId]
  )
  const draft = useEngineState(engine, (state) => state.moving, null)
  // A dropped copy renders the root again, so the effect below starts its flight.
  useEngineState(engine, (state) => state.copy, null)
  // After every commit: items the last drag step moved slide into place.
  useLayoutEffect(() => instance.api.play())

  const defaultProps = {
    "data-slot": "sortable",
    "data-dragging": draft !== null,
    className: cn(draft !== null && "cursor-grabbing!", className),
    children: inDraftOrder(children, draft?.order),
  }

  return (
    <SortableInternalContext.Provider value={engine}>
      {renderElement("div", mergeProps(defaultProps, props), render)}
      {mounted &&
        createPortal(
          <div id={instructionsId} hidden>
            {accessibility?.screenReaderInstructions?.draggable ?? INSTRUCTIONS}
          </div>,
          document.body
        )}
    </SortableInternalContext.Provider>
  )
}

export interface SortableItemProps extends ComponentProps<"div"> {
  render?: RenderProp
  value: string
  disabled?: boolean
}

function SortableItem({
  value,
  className,
  render,
  disabled,
  ...props
}: SortableItemProps) {
  const isOverlay = useContext(IsOverlayContext)
  const engine = useContext(SortableInternalContext)
  const instance = engine?.instance

  const isSortableDragging = useEngineState(
    engine,
    (state) => !isOverlay && !!state.moving?.keys.includes(value),
    false
  )

  // Joins the item to the engine, which measures it and moves it by its value.
  const bind = useCallback(
    (el: HTMLElement | null) => {
      if (!el || !instance || isOverlay) return
      return instance.api.bind(el, { key: value, props: { disabled } })
    },
    [instance, value, disabled, isOverlay]
  )

  const itemContext = useMemo(
    () =>
      isOverlay
        ? OVERLAY_ITEM
        : { engine, value, isDragging: isSortableDragging, disabled },
    [isOverlay, engine, value, isSortableDragging, disabled]
  )

  const defaultProps = isOverlay
    ? {
        "data-slot": "sortable-item",
        "data-value": value,
        "data-dragging": true,
        className: cn(className),
      }
    : {
        "data-slot": "sortable-item",
        "data-value": value,
        "data-dragging": isSortableDragging,
        "data-disabled": disabled,
        ref: bind,
        role: "button",
        tabIndex: 0,
        "aria-roledescription": "sortable",
        "aria-describedby": engine?.instructionsId,
        "aria-pressed": isSortableDragging || undefined,
        "aria-disabled": !!disabled,
        // Space or Enter on the item itself picks it up; keys pressed in controls inside it pass by.
        onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
          if (instance && event.target === event.currentTarget) {
            instance.api.keydown(event.nativeEvent, value)
          }
        },
        className: cn(
          isSortableDragging && "z-50 opacity-50",
          disabled && "opacity-50",
          className
        ),
      }

  return (
    <SortableItemContext.Provider value={itemContext}>
      {renderElement("div", mergeProps(defaultProps, props), render)}
    </SortableItemContext.Provider>
  )
}

export interface SortableItemHandleProps extends ComponentProps<"div"> {
  render?: RenderProp
  cursor?: boolean
}

function SortableItemHandle({
  className,
  render,
  cursor = true,
  ...props
}: SortableItemHandleProps) {
  const { engine, value, isDragging, disabled } =
    useContext(SortableItemContext)
  // The copy in an overlay, and a handle outside an item, start nothing.
  const api = engine && value !== undefined ? engine.instance.api : undefined

  const defaultProps = {
    "data-slot": "sortable-item-handle",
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
              api.pointerdown(down, value)
            )
        : undefined,
    onKeyDown:
      api && value !== undefined
        ? (event: KeyboardEvent<HTMLElement>) =>
            api.keydown(event.nativeEvent, value)
        : undefined,
    style: api && !disabled ? HANDLE_STYLE : undefined,
    className: cn(
      cursor && (isDragging ? "cursor-grabbing!" : "cursor-grab!"),
      className
    ),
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
 * drops the cloned item's attributes, look and children, and keeps where it
 * sits, its size and the translate the engine moves it by.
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

export interface SortableOverlayProps {
  className?: string
  style?: CSSProperties
  children?: ReactNode | ((params: { value: string }) => ReactNode)
}

function SortableOverlay({ children, className, style }: SortableOverlayProps) {
  const engine = useContext(SortableInternalContext)
  // Kept through the landing, when the draft is already gone.
  const copy = useEngineState(engine, (state) => state.copy, null)

  if (!copy) return null

  return (
    <DragCopy copy={copy.el} className={className} style={style}>
      {typeof children === "function"
        ? children({ value: copy.key })
        : children}
    </DragCopy>
  )
}

export { Sortable, SortableItem, SortableItemHandle, SortableOverlay }