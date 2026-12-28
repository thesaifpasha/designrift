"use client"

import {
  ArrowUpIcon,
  FileTextIcon,
  PaperclipIcon,
  SquareIcon,
  XIcon,
} from "lucide-react"
import { useRef, useState } from "react"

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

import { PRIMARY } from "./parts"

const MODES = [
  { value: "ask", label: "Ask first" },
  { value: "auto", label: "Act alone" },
]

export function AgentComposer({
  working,
  onSend,
  onStop,
}: {
  working: boolean
  onSend: (text: string, files: string[], auto: boolean) => void
  onStop: () => void
}) {
  const picker = useRef<HTMLInputElement>(null)
  const [text, setText] = useState("")
  const [files, setFiles] = useState<string[]>([])
  const [mode, setMode] = useState("ask")

  const task = text.trim()
  const send = () => {
    if (!task) return
    onSend(task, files, mode === "auto")
    setText("")
    setFiles([])
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        send()
      }}
    >
      <InputGroup className="rounded-lg bg-card">
        {files.length > 0 && (
          <InputGroupAddon align="block-start" className="flex-wrap gap-1.5">
            {files.map((file) => (
              <span
                key={file}
                className="flex h-7 items-center gap-1.5 rounded-md bg-secondary pr-1 pl-2 text-xs text-secondary-foreground"
              >
                <FileTextIcon aria-hidden className="size-3.5" />
                <span className="max-w-32 truncate">{file}</span>
                <button
                  type="button"
                  aria-label={`Remove ${file}`}
                  onClick={() => setFiles(files.filter((f) => f !== file))}
                  className="press rounded-sm p-0.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <XIcon className="size-3" />
                </button>
              </span>
            ))}
          </InputGroupAddon>
        )}
        <InputGroupTextarea
          aria-label="Task"
          placeholder="Give the agent a task"
          rows={1}
          className="max-h-32 min-h-10"
          value={text}
          onChange={(event) => setText(event.target.value)}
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
            onClick={() => picker.current?.click()}
          >
            <PaperclipIcon />
          </InputGroupButton>
          <Select
            items={MODES}
            value={mode}
            onValueChange={(value) => setMode(value ?? "ask")}
          >
            <SelectTrigger
              size="sm"
              aria-label="How much it may do alone"
              className="font-normal text-foreground shadow-none"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              {MODES.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {working && !task ? (
            <InputGroupButton
              key="stop"
              size="icon-sm"
              variant="destructive"
              aria-label="Stop"
              className="ml-auto"
              onClick={onStop}
            >
              <SquareIcon className="fill-current" />
            </InputGroupButton>
          ) : (
            <InputGroupButton
              key="send"
              type="submit"
              size="icon-sm"
              variant="default"
              aria-label="Send"
              disabled={!task}
              className={`ml-auto ${PRIMARY}`}
            >
              <ArrowUpIcon />
            </InputGroupButton>
          )}
        </InputGroupAddon>
      </InputGroup>
    </form>
  )
}
