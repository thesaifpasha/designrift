"use client"

import {
  BellIcon,
  CalendarIcon,
  ClockIcon,
  GripVerticalIcon,
  ImageIcon,
  PauseIcon,
  PenLineIcon,
  PlayIcon,
  PlusIcon,
  ShoppingBagIcon,
  StarIcon,
  TagIcon,
  Undo2Icon,
} from "lucide-react"
import { useEffect, useRef, useState } from "react"

import {
  Sortable,
  SortableItem,
  SortableItemHandle,
} from "@/components/reui/sortable"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Kbd } from "@/components/ui/kbd"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

import { data } from "./data"
import { shortDate } from "./format"
import { FOCUS, Slab, SOLID } from "./kit-parts"
import { useWall } from "./kit-wall"

const PLACES = [
  {
    heading: "Shop",
    items: [
      { id: "checkout", label: "Pay for a cart", icon: ShoppingBagIcon },
      { id: "sale", label: "Plan the sale", icon: CalendarIcon },
      { id: "rating", label: "Rate the mug", icon: StarIcon },
      { id: "product", label: "Add a product", icon: TagIcon },
    ],
  },
  {
    heading: "Workshop",
    items: [
      { id: "sign", label: "Sign for a parcel", icon: PenLineIcon },
      { id: "pickup", label: "Move the pickup", icon: ClockIcon },
      { id: "uploads", label: "Upload photos", icon: ImageIcon },
      { id: "bell", label: "Tune the doorbell", icon: BellIcon },
    ],
  },
]

/** Every entry leads to another tile of the wall. */
export function FinderTile() {
  const { jump } = useWall()
  return (
    <Slab className="p-0">
      <Command onAction={jump}>
        <CommandInput placeholder="Where to?" />
        <CommandList className="max-h-none">
          <CommandEmpty>Nothing by that name.</CommandEmpty>
          {PLACES.map(({ heading, items }) => (
            <CommandGroup key={heading} heading={heading}>
              {items.map(({ id, label, icon: Icon }) => (
                <CommandItem key={id} value={id} label={label}>
                  <Icon />
                  {label}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </Command>
    </Slab>
  )
}

/** The keys work as soon as the focus is on the wall. */
export function ShortcutsTile() {
  const { jump, top, bottom } = useWall()
  const row = cn(
    "flex w-full press items-center justify-between rounded-md px-2 py-1.5 text-left font-medium hover:bg-secondary-hover active:bg-secondary-active",
    FOCUS
  )
  const key = "h-6 min-w-6 bg-background text-foreground"
  return (
    <Slab ground="secondary" className="p-2">
      <button
        type="button"
        onClick={() => jump("finder")}
        className={cn(
          "flex w-full press items-end justify-between rounded-lg border-2 border-secondary-foreground p-3 text-left font-medium [--press:0.985] hover:bg-secondary-hover active:bg-secondary-active",
          FOCUS
        )}
      >
        Find a tile
        <kbd className="headline text-8xl leading-[0.8]">/</kbd>
      </button>
      <div className="mt-2 grid">
        <button type="button" onClick={top} className={row}>
          Up to the top <Kbd className={key}>T</Kbd>
        </button>
        <button type="button" onClick={bottom} className={row}>
          Down to the end <Kbd className={key}>B</Kbd>
        </button>
      </div>
    </Slab>
  )
}

/** Every kind of button. The word on top tells what the last one did. */
export function ButtonsTile() {
  const [done, setDone] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!busy) return
    const timer = setTimeout(() => {
      setBusy(false)
      setDone((now) => [...now, "Live"])
    }, 1200)
    return () => clearTimeout(timer)
  }, [busy])
  const act = (word: string) => () => setDone([...done, word])
  return (
    <Slab className="grid gap-3">
      <p aria-live="polite" className="headline text-6xl leading-none">
        {done.at(-1) ?? "Draft"}
      </p>
      <Button size="lg" aria-busy={busy} onClick={() => setBusy(true)}>
        {busy && <Spinner data-icon="inline-start" />}
        {busy ? "Publishing" : "Publish"}
      </Button>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={act("Saved")}>
          Save
        </Button>
        <Button variant="outline" onClick={act("Copied")}>
          Copy
        </Button>
        <Button variant="destructive" onClick={act("Deleted")}>
          Delete
        </Button>
        <Button
          onClick={act("On top")}
          className="bg-highlight text-highlight-foreground hover:bg-highlight-hover active:bg-highlight-active"
        >
          Promote
        </Button>
        <Button variant="ghost" onClick={act("Hidden")}>
          Hide
        </Button>
      </div>
      <div className="flex items-center gap-2 border-t pt-3">
        <Button size="xs" onClick={act("Tiny")}>
          Tiny
        </Button>
        <Button size="sm" onClick={act("Small")}>
          Small
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label="Add"
          onClick={act("Added")}
        >
          <PlusIcon />
        </Button>
        <Button
          variant="link"
          size="sm"
          disabled={done.length === 0}
          onClick={() => setDone(done.slice(0, -1))}
          className="ml-auto px-0"
        >
          <Undo2Icon data-icon="inline-start" />
          Undo
        </Button>
      </div>
    </Slab>
  )
}

const QUEUE = data.cards
  .filter(({ column }) => column === "to-pack")
  .slice(0, 4)
const cardId = ({ id }: (typeof QUEUE)[number]) => id

/** Drag the orders. The first one is packed next. */
export function PackingTile() {
  const [queue, setQueue] = useState(QUEUE)
  return (
    <Slab ground="tint">
      <h3 className="text-lg font-semibold tracking-tight">Pack these next</h3>
      <Sortable
        value={queue}
        onValueChange={setQueue}
        getItemValue={cardId}
        className="mt-3 grid grid-cols-1 gap-1.5"
      >
        {queue.map(({ id, title, due }, index) => (
          <SortableItem
            key={id}
            value={id}
            className={cn("rounded-lg text-left", FOCUS)}
          >
            <SortableItemHandle
              className={cn(
                "flex items-center gap-2.5 rounded-lg p-2.5 transition-colors",
                index === 0
                  ? "bg-primary text-primary-foreground hover:bg-primary-hover"
                  : "bg-card text-card-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <span className="w-5 text-center headline text-2xl leading-none tabular-nums">
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate font-medium">{title}</span>
                <span className="text-xs">Due {shortDate(due)}</span>
              </span>
              <GripVerticalIcon aria-hidden className="size-4 shrink-0" />
            </SortableItemHandle>
          </SortableItem>
        ))}
      </Sortable>
    </Slab>
  )
}

/* A pentatonic scale from C5, in hertz. Every tune on it sounds fine. */
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51]
const TUNE = [2, 4, 5, 7, 5, 4, 5, 2]
const BEAT = 210

function ring(audio: AudioContext, note: number) {
  const sound = audio.createOscillator()
  const volume = audio.createGain()
  const now = audio.currentTime
  sound.type = "triangle"
  sound.frequency.value = SCALE[note]
  volume.gain.setValueAtTime(0.18, now)
  volume.gain.exponentialRampToValueAtTime(0.001, now + 0.7)
  sound.connect(volume).connect(audio.destination)
  sound.start(now)
  sound.stop(now + 0.7)
}

/** A doorbell you can hear and tune. */
export function BellTile() {
  const [tune, setTune] = useState(TUNE)
  const [step, setStep] = useState<number | null>(null)
  const audio = useRef<AudioContext>(null)

  // Browsers allow sound after a click, so it starts there.
  const play = (note: number) => {
    audio.current ??= new AudioContext()
    ring(audio.current, note)
  }
  useEffect(
    () => () => {
      void audio.current?.close()
      audio.current = null
    },
    []
  )

  useEffect(() => {
    if (step === null) return
    if (audio.current && step < tune.length) ring(audio.current, tune[step])
    const timer = setTimeout(
      () => setStep(step < tune.length - 1 ? step + 1 : null),
      BEAT
    )
    return () => clearTimeout(timer)
    // Changing a note while it plays must not ring it twice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])

  const change = (index: number, note: number) => {
    const next = Math.min(SCALE.length - 1, Math.max(0, note))
    if (next === tune[index]) return
    setTune(tune.with(index, next))
    play(next)
  }
  const drag = (index: number, event: React.PointerEvent<HTMLElement>) => {
    const { top, height } = event.currentTarget.getBoundingClientRect()
    change(
      index,
      Math.floor((1 - (event.clientY - top) / height) * SCALE.length)
    )
  }

  return (
    <Slab ground="invert">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="headline text-4xl leading-none">Ding dong</p>
          <p className="mt-1 font-medium">Drag a bar to tune it</p>
        </div>
        <Button
          size="icon-lg"
          aria-label={step === null ? "Ring the bell" : "Stop"}
          onClick={() => {
            audio.current ??= new AudioContext()
            setStep(step === null ? 0 : null)
          }}
          className={cn("rounded-full", SOLID)}
        >
          {step === null ? <PlayIcon /> : <PauseIcon />}
        </Button>
      </div>
      <div className="mt-4 flex h-28 gap-1.5">
        {tune.map((note, index) => (
          <span
            key={index}
            role="slider"
            tabIndex={0}
            aria-label={`Note ${index + 1}`}
            aria-orientation="vertical"
            aria-valuemin={1}
            aria-valuemax={SCALE.length}
            aria-valuenow={note + 1}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId)
              drag(index, event)
            }}
            onPointerMove={(event) => event.buttons === 1 && drag(index, event)}
            onKeyDown={(event) => {
              const by = { ArrowUp: 1, ArrowDown: -1 }[event.key]
              if (!by) return
              event.preventDefault()
              change(index, note + by)
            }}
            className={cn(
              "group/note flex flex-1 cursor-ns-resize touch-none items-end rounded-sm bg-invert-foreground/15",
              FOCUS
            )}
          >
            <span
              className={cn(
                "w-full rounded-sm transition-colors",
                index === step
                  ? "bg-invert-foreground"
                  : "bg-highlight group-hover/note:bg-highlight-hover"
              )}
              style={{ height: `${((note + 1) / SCALE.length) * 100}%` }}
            />
          </span>
        ))}
      </div>
    </Slab>
  )
}
