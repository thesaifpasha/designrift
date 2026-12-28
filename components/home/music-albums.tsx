export type Shelf = "Morning" | "Focus" | "Late"

export interface Track {
  title: string
  /** In seconds. */
  length: number
}

export interface Album {
  title: string
  artist: string
  year: number
  shelf: Shelf
  tracks: Track[]
}

const track = (title: string, minutes: number, seconds: number): Track => ({
  title,
  length: minutes * 60 + seconds,
})

/** The record collection. music-covers.tsx draws a sleeve for each title. */
export const ALBUMS = [
  {
    title: "Low Tide",
    artist: "The Harbor Trio",
    year: 1962,
    shelf: "Morning",
    tracks: [
      track("Rope and Bell", 3, 12),
      track("Gulls at Six", 2, 48),
      track("The Ferryman Naps", 4, 5),
      track("Salt on the Strings", 3, 37),
      track("Last Boat In", 5, 21),
    ],
  },
  {
    title: "Forty Degrees",
    artist: "Nils Aker",
    year: 1971,
    shelf: "Focus",
    tracks: [
      track("Lean In", 3, 2),
      track("Protractor", 2, 26),
      track("A Slight Incline", 4, 14),
      track("Handrail", 3, 33),
      track("Level Again", 4, 40),
    ],
  },
  {
    title: "Half Past",
    artist: "Ida Lind Quartet",
    year: 1959,
    shelf: "Late",
    tracks: [
      track("Quarter To", 2, 55),
      track("The Long Hand", 3, 48),
      track("Lunch Is Over", 3, 6),
      track("Second Thoughts", 4, 32),
      track("Five More Minutes", 5, 0),
    ],
  },
  {
    title: "Night Shift",
    artist: "Marlo Quint",
    year: 1968,
    shelf: "Late",
    tracks: [
      track("Streetlight Hum", 4, 18),
      track("Vending Machine", 2, 59),
      track("The Cleaner Knows", 3, 41),
      track("Freight Elevator", 3, 24),
      track("Home by Seven", 6, 2),
    ],
  },
  {
    title: "Corner Shop",
    artist: "Pim and the Tills",
    year: 1966,
    shelf: "Morning",
    tracks: [
      track("Bell Above the Door", 2, 31),
      track("Exact Change", 2, 44),
      track("Ripe Tomorrow", 3, 9),
      track("Two for One", 2, 22),
      track("Shutters Down", 3, 50),
    ],
  },
  {
    title: "Long Division",
    artist: "Carry the One",
    year: 1973,
    shelf: "Focus",
    tracks: [
      track("Show Your Work", 3, 19),
      track("Remainder", 4, 27),
      track("Common Factor", 3, 53),
      track("Both Sides", 2, 38),
      track("Check the Answer", 5, 11),
    ],
  },
  {
    title: "Big Room",
    artist: "Concrete Choir",
    year: 1964,
    shelf: "Late",
    tracks: [
      track("First Echo", 3, 28),
      track("Under the Dome", 4, 46),
      track("Hold the Low Note", 5, 15),
      track("Room Tone", 2, 7),
      track("Everybody Hums", 4, 0),
    ],
  },
  {
    title: "Stairwell",
    artist: "Ada Moss",
    year: 1970,
    shelf: "Morning",
    tracks: [
      track("Ground Floor", 2, 50),
      track("Two at a Time", 2, 12),
      track("Landing", 3, 34),
      track("Out of Breath", 3, 1),
      track("Roof Door", 4, 44),
    ],
  },
] as const satisfies Album[]

export type AlbumTitle = (typeof ALBUMS)[number]["title"]
