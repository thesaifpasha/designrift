"use client"

import { use } from "react"

import { WakeWhenNear } from "./wake-when-near"

/*
 * What comes after the first screen. It is in the HTML from the server, but its
 * code loads behind everything the first screen needs, and it sleeps until
 * someone comes near.
 */
export const Scale = later(() => import("./scale").then((m) => m.Scale))

export const Stage = later(() =>
  import("./agent-stage-live").then((m) => m.Stage)
)

export const InstallTabs = later(() =>
  import("./agents").then((m) => m.InstallTabs)
)

export const Interfaces = later(() =>
  import("./interfaces").then((m) => m.Interfaces)
)

export const FilmWall = later(() =>
  import("./film-wall").then((m) => m.FilmWall)
)

export const PromptWall = later(() =>
  import("./prompts").then((m) => m.PromptWall)
)

export const Closing = later(() => import("./closing").then((m) => m.Closing))

function later<Props extends object>(
  load: () => Promise<React.ComponentType<Props>>
) {
  let loaded: React.ComponentType<Props> | undefined
  let loading: Promise<React.ComponentType<Props>> | undefined
  const start = () =>
    (loading ??= load().then((component) => (loaded = component)))
  if (typeof window !== "undefined") setTimeout(start)

  function Loaded(props: Props) {
    // Unlike React.lazy, this never waits once the code is there. So a tap can
    // wake a section and still be answered.
    const Component = loaded ?? use(start())
    return <Component {...props} />
  }

  // The wrapper belongs in here. React runs a file when the first of its
  // components renders, and only then does the loading above start.
  return function Later(props: Props) {
    return (
      <WakeWhenNear>
        <Loaded {...props} />
      </WakeWhenNear>
    )
  }
}
