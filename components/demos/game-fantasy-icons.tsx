/** Line drawings for a Medallion, in its box from -12 to 12. */
const ICONS = {
  staff:
    "M-8 10 3.5-3.5M5.5-10a4.2 4.2 0 1 1 0 8.4 4.2 4.2 0 0 1 0-8.4ZM-1 1l3 3M9-3c1 4-2 7-6 6",
  crown: "M-9 6V-4l4.5 4.5L0-7l4.5 7.5L9-4V6ZM-9 9H9M0-10v1",
  robe: "M-3.5-9h7l5.5 5-3 3-2-2V9h-8V-3l-2 2-3-3ZM-3.5-9C-2-6.5 2-6.5 3.5-9M0-4v13",
  ring: "M0-3.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM0-10 3-7 0-4-3-7Z",
  charm: "M0-10v3.5M0-6.5c5 2.5 6.5 8 0 16.5-6.5-8.5-5-14 0-16.5ZM0-2v7",
  flask:
    "M-3-10h6M-2-10v5.5L-7 4.5c-1.5 3 .5 5.5 3.5 5.5h7c3 0 5-2.5 3.5-5.5L2-4.5V-10M-5.5 2.5h11",
  wheel:
    "M0-10a10 10 0 1 1 0 20 10 10 0 0 1 0-20ZM0-4a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM0-10v6M0 4v6M-10 0h6M4 0h6M-7-7l4.2 4.2M2.8 2.8 7 7M7-7 2.8-2.8M-2.8 2.8-7 7",
  shield:
    "M-7.5-8.5h15v7c0 5-3.5 8-7.5 10.5-4-2.5-7.5-5.5-7.5-10.5ZM0-5v10M-4-1h8",
  drop: "M0-10c4 5 7 8 7 12a7 7 0 0 1-14 0c0-4 3-7 7-12ZM-3 3c0 2 1.5 3.5 3.5 3.5",
  skull:
    "M-7 2c-2-7 2-11 7-11s9 4 7 11l-2 1v4h-10V3ZM-3-2a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6ZM3-2a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6ZM-9 6c-3 0-4-3-2-5M9 6c3 0 4-3 2-5",
}

export type IconName = keyof typeof ICONS

export const Icon = ({ name }: { name: IconName }) => (
  <path d={ICONS[name]} stroke="currentColor" />
)
