"use client"

import {
  ArrowUpIcon,
  FileTextIcon,
  PaperclipIcon,
  SlashIcon,
  SquareIcon,
  XIcon,
} from "lucide-react"
import { useId, useRef, useState, type Dispatch } from "react"

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment"
import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { CommandMenu, commandsFor, type Command } from "./agent-commands"
import { ideasFor } from "./agent-replies"
import type { Run } from "./agent-runs"
import { PRIMARY } from "./parts"
import type { AgentAction, Model } from "./use-agent-runs"

const MODES = [
  { value: "ask", label: "Ask first" },
  { value: "auto", label: "Act alone" },
]
const MODELS: { value: Model; label: string }[] = [
  { value: "careful", label: "Careful" },
  { value: "quick", label: "Quick" },
]

function Choice<Value extends string>({
  label,
  items,
  value,
  onChange,
}: {
  label: string
  items: { value: Value; label: string }[]
  value: Value
  onChange: (value: Value) => void
}) {
  return (
    <Select
      items={items}
      value={value}
      onValueChange={(next) => next && onChange(next as Value)}
    >
      <SelectTrigger
        size="sm"
        aria-label={label}
        className="gap-1 border-transparent px-2 font-medium text-foreground shadow-none hover:bg-muted dark:bg-transparent"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="start">
        {items.map(({ value, label }) => (
          <SelectItem key={value} value={value}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

/** Messages that wait until the agent is free. */
function Queue({
  run: { id, queue },
  dispatch,
}: {
  run: Run
  dispatch: Dispatch<AgentAction>
}) {
  if (queue.length === 0) return null
  return (
    <ul aria-label="Waiting in line" className="mb-2 grid gap-1">
      {queue.map((message, index) => (
        <li
          key={message.id}
          className="flex h-9 items-center gap-2.5 rounded-lg bg-invert pr-1 pl-3 text-sm text-invert-foreground transition-[opacity,translate] duration-200 ease-out starting:translate-y-2 starting:opacity-0 motion-reduce:starting:translate-y-0"
        >
          <span className="text-xs font-semibold">
            {index === 0 ? "Next" : index + 1}
          </span>
          <span className="min-w-0 flex-1 truncate font-medium">
            {message.text}
          </span>
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={`Remove "${message.text}"`}
            className="hover:bg-invert-foreground/15 hover:text-invert-foreground dark:hover:bg-invert-foreground/15"
            onClick={() =>
              dispatch({ type: "unqueue", id, message: message.id })
            }
          >
            <XIcon />
          </Button>
        </li>
      ))}
    </ul>
  )
}

export function AgentComposer({
  run,
  auto,
  model,
  dispatch,
  onSent,
}: {
  run: Run
  auto: boolean
  model: Model
  dispatch: Dispatch<AgentAction>
  onSent: () => void
}) {
  const menuId = useId()
  const picker = useRef<HTMLInputElement>(null)
  const field = useRef<HTMLTextAreaElement>(null)
  const [text, setText] = useState("")
  const [files, setFiles] = useState<string[]>([])
  const [active, setActive] = useState(0)
  const [closed, setClosed] = useState(false)

  const typed = /^\/(\w*)$/.exec(text)?.[1]
  const open = typed !== undefined && !closed
  const commands = open
    ? commandsFor(run).filter(({ name }) => name.startsWith(typed))
    : []

  const change = (next: string) => {
    setText(next)
    setActive(0)
    setClosed(false)
  }
  const send = (message: string) => {
    if (!message.trim()) return
    dispatch({ type: "send", id: run.id, text: message.trim(), files })
    change("")
    setFiles([])
    onSent()
  }
  const pick = ({ action, draft = "" }: Command) => {
    if (action) dispatch(action)
    change(draft)
    field.current?.focus()
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return
    if (open) {
      const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
      if (step && commands.length) {
        event.preventDefault()
        setActive((active + step + commands.length) % commands.length)
        return
      }
      if (event.key === "Escape") {
        event.preventDefault()
        setClosed(true)
        return
      }
      if (event.key === "Tab" || event.key === "Enter") {
        if (!commands[active]) return
        event.preventDefault()
        pick(commands[active])
        return
      }
    }
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      send(text)
    }
  }

  return (
    <div className="shrink-0 p-3 pt-0">
      <Queue run={run} dispatch={dispatch} />
      <div className="-m-1 mb-2 no-scrollbar flex gap-1.5 overflow-x-auto p-1">
        {ideasFor(run).map((idea) => (
          <button
            key={idea}
            type="button"
            onClick={() => send(idea)}
            className="h-8 shrink-0 press rounded-md bg-secondary px-3 text-xs font-semibold text-secondary-foreground outline-none hover:bg-secondary-hover focus-visible:ring-3 focus-visible:ring-ring/50 active:bg-secondary-active"
          >
            {idea}
          </button>
        ))}
      </div>
      <form
        className="relative"
        onSubmit={(event) => {
          event.preventDefault()
          send(text)
        }}
      >
        {open && (
          <CommandMenu
            id={menuId}
            commands={commands}
            active={active}
            onActive={setActive}
            onPick={pick}
          />
        )}
        <InputGroup className="rounded-xl bg-background shadow-none">
          {files.length > 0 && (
            <InputGroupAddon align="block-start" className="flex-wrap gap-1.5">
              {files.map((file) => (
                <Attachment key={file} size="xs" className="text-foreground">
                  <AttachmentMedia className="bg-primary-3 text-primary-12">
                    <FileTextIcon />
                  </AttachmentMedia>
                  <AttachmentContent>
                    <AttachmentTitle className="max-w-32">
                      {file}
                    </AttachmentTitle>
                  </AttachmentContent>
                  <AttachmentActions>
                    <AttachmentAction
                      type="button"
                      aria-label={`Remove ${file}`}
                      onClick={() => setFiles(files.filter((f) => f !== file))}
                    >
                      <XIcon />
                    </AttachmentAction>
                  </AttachmentActions>
                </Attachment>
              ))}
            </InputGroupAddon>
          )}
          <InputGroupTextarea
            ref={field}
            role="combobox"
            aria-label={run.guest ? `Write as ${run.guest}` : "Message"}
            aria-expanded={open}
            aria-controls={open ? menuId : undefined}
            aria-activedescendant={
              commands[active] ? `${menuId}-${active}` : undefined
            }
            placeholder={
              run.guest ? `Write as ${run.guest}` : "Give the agent a task"
            }
            rows={1}
            className="max-h-32 min-h-10"
            value={text}
            onChange={(event) => change(event.target.value)}
            onKeyDown={onKeyDown}
          />
          <InputGroupAddon align="block-end" className="gap-0.5">
            <input
              ref={picker}
              type="file"
              multiple
              hidden
              onChange={(event) => {
                const names = [...(event.target.files ?? [])].map((f) => f.name)
                setFiles([...new Set([...files, ...names])])
                event.target.value = ""
              }}
            />
            <InputGroupButton
              size="icon-sm"
              aria-label="Attach files"
              className="text-foreground"
              onClick={() => picker.current?.click()}
            >
              <PaperclipIcon />
            </InputGroupButton>
            <InputGroupButton
              size="icon-sm"
              aria-label="Commands"
              aria-expanded={open}
              className="text-foreground"
              onClick={() => {
                change(open ? "" : "/")
                field.current?.focus()
              }}
            >
              <SlashIcon />
            </InputGroupButton>
            <Choice
              label="How much it may do alone"
              items={MODES}
              value={auto ? "auto" : "ask"}
              onChange={(mode) =>
                dispatch({ type: "settings", auto: mode === "auto" })
              }
            />
            <Choice
              label="Model"
              items={MODELS}
              value={model}
              onChange={(model) => dispatch({ type: "settings", model })}
            />
            <span className="ml-auto flex gap-1">
              {run.state === "working" && (
                <InputGroupButton
                  size="icon-sm"
                  variant="destructive"
                  aria-label="Stop"
                  onClick={() => dispatch({ type: "stop", id: run.id })}
                >
                  <SquareIcon className="fill-current" />
                </InputGroupButton>
              )}
              <InputGroupButton
                type="submit"
                size="icon-sm"
                variant="default"
                aria-label="Send"
                disabled={!text.trim() || open}
                className={PRIMARY}
              >
                <ArrowUpIcon />
              </InputGroupButton>
            </span>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </div>
  )
}
