import { describe, expect, it } from "vitest"

import { commit, preview, redo, startHistory, undo } from "./history"

interface Value {
  color: string
  canvas?: string
}

const red: Value = { color: "red" }
const green: Value = { color: "green" }
const blue: Value = { color: "blue" }

describe("history", () => {
  it("undoes a whole drag in one step", () => {
    let history = preview(startHistory(red), green)
    history = preview(history, { color: "teal" })
    expect(history.present).toEqual({ color: "teal" })

    history = undo(commit(history, blue))
    expect(history.present).toEqual(red)
    expect(redo(history).present).toEqual(blue)
  })

  it("records nothing when a drag ends where it started", () => {
    const history = commit(preview(startHistory(red), green), { ...red })
    expect(history).toEqual(startHistory(red))
  })

  it("keeps the redo steps when nothing changed", () => {
    const undone = undo(commit(startHistory(red), blue))
    const history = commit(preview(undone, green), {
      color: "red",
      canvas: undefined,
    })
    expect(redo(history).present).toEqual(blue)
  })

  it("drops the redo steps after a new change", () => {
    const undone = undo(commit(startHistory(red), blue))
    const history = commit(undone, green)
    expect(redo(history).present).toEqual(green)
    expect(undo(history).present).toEqual(red)
  })

  it("undoes a drag that is still running", () => {
    const dragging = preview(commit(startHistory(red), green), blue)
    expect(undo(dragging).present).toEqual(green)
  })

  it("stays put at either end", () => {
    const history = startHistory(red)
    expect(undo(history)).toEqual(history)
    expect(redo(history)).toEqual(history)
  })
})
