"use client"

import { useCallback, useState } from "react"

import type { Access } from "./settings-data"
import { type Change, countChanges, DEFAULTS, plural } from "./settings-data"

export type Invite = { email: string; access: Access; sent: string }

export type Session = {
  id: string
  device: string
  place: string
  seen: string
  kind: "laptop" | "phone" | "tablet" | "desktop"
  here?: boolean
  strange?: boolean
}

export type Entry = {
  id: number
  text: string
  who: string
  when: string
  kind: "safe" | "change" | "warn"
}

export type ServiceId =
  "payments" | "courier" | "instagram" | "books" | "letters" | "reviews"
export type ServiceState = "on" | "broken" | "off"

export type ApiKey = {
  id: string
  name: string
  secret: string
  writes: boolean
  used: string
}

export type Card = { number: string; name: string; expires: string }

/** What happens at once and doesn't wait for Save. */
export type Live = {
  paused: boolean
  /** The shop will be deleted in thirty days. */
  leaving: boolean
  invites: Invite[]
  card: Card
  twoStep: boolean
  sessions: Session[]
  log: Entry[]
  services: Record<ServiceId, ServiceState>
  keys: ApiKey[]
}

const START: Live = {
  paused: false,
  leaving: false,
  invites: [
    { email: "ines@portolinen.example", access: "viewer", sent: "Oct 13" },
  ],
  card: {
    number: "4242424242424242",
    name: "Chesley Rutherford",
    expires: "08/28",
  },
  twoStep: false,
  sessions: [
    {
      id: "studio",
      device: "Studio laptop",
      place: "Firefox, Portland",
      seen: "This device",
      kind: "laptop",
      here: true,
    },
    {
      id: "phone",
      device: "Chesley's phone",
      place: "Fernhill app, Portland",
      seen: "8 minutes ago",
      kind: "phone",
    },
    {
      id: "tablet",
      device: "Packing table",
      place: "Safari, Portland",
      seen: "Today, 8:12 AM",
      kind: "tablet",
    },
    {
      id: "strange",
      device: "Unknown computer",
      place: "Chrome, Lisbon",
      seen: "Tuesday, 11:40 PM",
      kind: "desktop",
      strange: true,
    },
  ],
  log: [
    {
      id: 7,
      text: "Signed in on the studio laptop",
      who: "Chesley Rutherford",
      when: "today, 8:54 AM",
      kind: "safe",
    },
    {
      id: 6,
      text: "New sign-in from Lisbon",
      who: "Chesley Rutherford",
      when: "Oct 13, 11:40 PM",
      kind: "warn",
    },
    {
      id: 5,
      text: "Invited ines@portolinen.example",
      who: "Gino Nicolas",
      when: "Oct 13, 2:20 PM",
      kind: "change",
    },
    {
      id: 4,
      text: "Changed the password",
      who: "Chesley Rutherford",
      when: "Oct 2, 10:05 AM",
      kind: "safe",
    },
    {
      id: 3,
      text: "Created the key Weekly report",
      who: "Gino Nicolas",
      when: "Sep 28, 4:12 PM",
      kind: "change",
    },
    {
      id: 2,
      text: "Connected Postcard",
      who: "Nathanial Terry",
      when: "Sep 21, 11:30 AM",
      kind: "change",
    },
    {
      id: 1,
      text: "Joined the team",
      who: "Drew Bernhard",
      when: "Sep 14, 9:00 AM",
      kind: "safe",
    },
  ],
  services: {
    payments: "on",
    courier: "on",
    instagram: "on",
    books: "broken",
    letters: "on",
    reviews: "off",
  },
  keys: [
    {
      id: "website",
      name: "Website",
      secret: "fh_live_9tKq2mWv7RbXc4LpZ8Ns",
      writes: true,
      used: "2 minutes ago",
    },
    {
      id: "report",
      name: "Weekly report",
      secret: "fh_live_3hYd6GfTj1QeUa5Vx0Mk",
      writes: false,
      used: "Monday, 7:00 AM",
    },
  ],
}

export type Act = (
  change: (live: Live) => Partial<Live>,
  note?: { text: string; kind: Entry["kind"] }
) => void

export function useSettings() {
  const [saved, setSaved] = useState(DEFAULTS)
  const [draft, setDraft] = useState(DEFAULTS)
  const [live, setLive] = useState(START)

  const change: Change = useCallback(
    (section, patch) =>
      setDraft((now) => ({ ...now, [section]: { ...now[section], ...patch } })),
    []
  )
  const act: Act = useCallback(
    (update, note) =>
      setLive((now) => ({
        ...now,
        ...update(now),
        log: note
          ? [
              {
                ...note,
                id: now.log.length + 1,
                who: "Chesley Rutherford",
                when: "just now",
              },
              ...now.log,
            ]
          : now.log,
      })),
    []
  )

  const changes = countChanges(draft, saved)
  const total = Object.values(changes).reduce((sum, count) => sum + count, 0)

  return {
    draft,
    saved,
    live,
    changes,
    total,
    change,
    act,
    save: () => {
      setSaved(draft)
      act(() => ({}), {
        text: `Saved ${plural(total, "setting")}`,
        kind: "change",
      })
    },
    discard: () => setDraft(saved),
  }
}

export type SettingsState = ReturnType<typeof useSettings>
