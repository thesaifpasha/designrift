/**
 * Measured in the Blender scene and written by the script that renders it. All
 * places count from the top left of the render, from 0 to 1.
 */

/** Width to height of the render. */
export const ASPECT = 1.6

/** Where the skeleton lies: left, top, width and height. */
export const BOX = [0.2495, 0.125, 0.4104, 0.7417]

/** How much brighter the plates of the skeleton were stored than those of the place. */
export const RATIO = [0.5, 0.7778, 5.6471, 1.4286, 1.0]

export const AT = {
  moon: [0.5006, 0.2147],
  core: [0.5581, 0.426],
  skull: [0.4886, 0.2497],
  /** Both eyes and the hollow of the nose. */
  eyes: [0.461, 0.2455, 0.5172, 0.2351, 0.4896, 0.1969],
  /** The left and the right brazier. */
  flames: [0.0858, 0.4439, 0.8491, 0.5608],
  /** Where the star mage stands, just below the picture. */
  hero: [0.6, 1.04],
}

/** How near things are: 4 metres from the camera count as 1, the sky as 0. */
export const NEARNESS = {
  skeleton: 0.335,
  flames: [0.9877, 0.5525],
}
