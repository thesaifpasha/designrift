"use client"

import { ArrowUpIcon, PackageSearchIcon, TruckIcon } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import { Message, MessageContent } from "@/components/ui/message"
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace"

import { data, type ChatMessage } from "./data"
import { money, shortDate } from "./format"
import { Initials, PRIMARY, StatusBadge } from "./parts"

const { conversation } = data
const order = data.orders.find((entry) => entry.id === conversation.order)!
const [question, ...rest] = conversation.messages
const STEP_ICONS = [PackageSearchIcon, TruckIcon]
const REPLY_DELAY = 1400

function Text({ from, text }: Pick<ChatMessage, "from" | "text">) {
  const own = from === "customer"
  return (
    <Message align={own ? "end" : "start"}>
      <MessageContent>
        <Bubble
          align={own ? "end" : "start"}
          variant={own ? "default" : "outline"}
        >
          <BubbleContent className={own ? undefined : "bg-card!"}>
            <span className="sr-only">{own ? "You: " : "Fernhill: "}</span>
            {text}
          </BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  )
}

function Steps() {
  return (
    <Trace>
      <TraceCollapsible defaultOpen>
        <TraceCollapsibleTrigger>
          <TraceTitle className="text-sm">
            Took {conversation.steps.length} steps
          </TraceTitle>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent className="grid gap-2">
          {conversation.steps.map(({ id, title, time }, index) => {
            const Icon = STEP_ICONS[index]
            return (
              <TraceLine key={id}>
                <TraceIcon>
                  <Icon />
                </TraceIcon>
                <TraceTitle>{title}</TraceTitle>
                <TraceDescription className="text-muted-foreground">
                  {time}
                </TraceDescription>
              </TraceLine>
            )
          })}
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  )
}

function OrderPanel() {
  const rows = [
    ["Placed", shortDate(order.date)],
    ["Items", `${order.product}, ${order.items} in total`],
    ["Total", money(order.total)],
    ["Expected", "Tomorrow before noon"],
  ]
  return (
    <aside className="hidden w-80 shrink-0 border-l bg-card p-6 text-card-foreground @4xl:block">
      <div className="flex items-center gap-3">
        <Initials size="lg">{conversation.initials}</Initials>
        <div className="min-w-0 text-sm">
          <p className="truncate font-semibold">{order.customer}</p>
          <p className="truncate text-xs text-muted-foreground">
            {order.email}
          </p>
        </div>
      </div>
      <div className="mt-6 flex items-center justify-between border-t pt-5">
        <h3 className="text-sm font-semibold tabular-nums">{order.id}</h3>
        <StatusBadge status={order.status} />
      </div>
      <dl className="mt-4 grid gap-3 text-sm">
        {rows.map(([term, value]) => (
          <div key={term}>
            <dt className="text-muted-foreground">{term}</dt>
            <dd className="mt-0.5">{value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  )
}

function Composer({ onSend }: { onSend: (text: string) => void }) {
  const [draft, setDraft] = useState("")
  const send = () => {
    const text = draft.trim()
    if (!text) return
    onSend(text)
    setDraft("")
  }
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        send()
      }}
    >
      <InputGroup className="rounded-lg bg-card">
        <InputGroupTextarea
          aria-label="Message"
          placeholder="Write a message"
          rows={1}
          className="max-h-32 min-h-10"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault()
              send()
            }
          }}
        />
        <InputGroupAddon align="block-end">
          <span className="mr-auto text-xs font-normal">
            Enter to send, Shift+Enter for a new line
          </span>
          <InputGroupButton
            type="submit"
            variant="default"
            size="icon-sm"
            aria-label="Send"
            disabled={!draft.trim()}
            className={PRIMARY}
          >
            <ArrowUpIcon />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  )
}

export function ChatDemo() {
  const log = useRef<HTMLDivElement>(null)
  const [messages, setMessages] = useState(rest)
  const waiting = messages.at(-1)?.from === "customer"

  useEffect(() => {
    if (messages === rest) return
    log.current?.scrollTo({ top: log.current.scrollHeight })
    if (!waiting) return
    const timer = setTimeout(
      () =>
        setMessages((current) => [
          ...current,
          {
            id: `reply-${current.length}`,
            from: "agent",
            text: `Thanks. I added that to order ${order.id}, and someone on the team will read it today.`,
          },
        ]),
      REPLY_DELAY
    )
    return () => clearTimeout(timer)
  }, [messages, waiting])

  return (
    <div className="@container h-full w-full overflow-hidden bg-background text-foreground">
      <div className="flex h-full">
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center border-b px-4 @3xl:px-6">
            <h2 className="truncate text-sm font-semibold">
              Where is my order?
            </h2>
          </header>
          <div
            ref={log}
            role="log"
            aria-label="Conversation"
            tabIndex={0}
            className="min-h-0 flex-1 overflow-y-auto outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
          >
            <div className="mx-auto grid max-w-2xl gap-5 px-4 py-6">
              <Text {...question} />
              <Steps />
              {messages.map((message) => (
                <Text key={message.id} {...message} />
              ))}
              {waiting && (
                <Trace>
                  <TraceLine status="running">
                    <TraceTitle>Reading your message</TraceTitle>
                  </TraceLine>
                </Trace>
              )}
            </div>
          </div>
          <div className="mx-auto w-full max-w-2xl shrink-0 px-4 pt-2 pb-4 @3xl:pb-6">
            <Composer
              onSend={(text) =>
                setMessages((current) => [
                  ...current,
                  { id: `own-${current.length}`, from: "customer", text },
                ])
              }
            />
          </div>
        </div>
        <OrderPanel />
      </div>
    </div>
  )
}
