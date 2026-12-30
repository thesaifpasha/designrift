import { loadTexture, type Texture } from "../../film/gl"

/*
 * The hall was built and rendered in Blender (Cycles), once for each group of
 * lights. Every plate holds the square root of one light in gray; the theme gives
 * the colors. The rover, the digging robot, the lander and the dish are models
 * from NASA 3D Resources, the Earth wears NASA's Blue Marble, and roughness and
 * bumps come from four textures by Poly Haven (CC0).
 */

/** How bright full white is in each plate, in the units of the render. */
export const FULL = {
  hall: {
    sun: 6,
    sky: 2.2,
    strips: 2.4,
    warn: 1.2,
    relay: 3,
    signs: 0.194,
    flash: 3,
    door: 3,
  },
  cannon: {
    sun: 0.292,
    sky: 0.152,
    strips: 0.293,
    relay: 0.772,
    flash: 6,
    heat: 4.08,
  },
  drones: { sun: 2.73, sky: 0.84, strips: 0.261, flash: 1.85, eye: 12 },
}

/** Where things are in the plates: left, top, width, height, from 0 to 1. */
export const DOOR = [0.3073, 0.3983, 0.325, 0.3617]
export const CANNON = [0.5552, 0.6567, 0.4448, 0.3433]
/** The tip of the cannon in the plates. */
export const TIP = [0.6724, 0.7583]

export type Plates = Record<
  | "sun"
  | "sky"
  | "strips"
  | "lights"
  | "masks"
  | "door"
  | "earth"
  | "cannon"
  | "drones",
  Texture
>

export async function load(): Promise<Plates> {
  const names = [
    new URL("./sun.avif", import.meta.url),
    new URL("./sky.avif", import.meta.url),
    new URL("./strips.avif", import.meta.url),
    new URL("./lights.avif", import.meta.url),
    new URL("./masks.avif", import.meta.url),
    new URL("./door.avif", import.meta.url),
    new URL("./earth.avif", import.meta.url),
    new URL("./cannon.avif", import.meta.url),
    new URL("./drones.avif", import.meta.url),
  ]
  const [sun, sky, strips, lights, masks, door, earth, cannon, drones] =
    await Promise.all(names.map((name) => loadTexture(name)))
  return { sun, sky, strips, lights, masks, door, earth, cannon, drones }
}
