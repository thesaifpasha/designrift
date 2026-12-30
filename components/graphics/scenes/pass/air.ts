/**
 * GLSL: what moves in the air. Flames, the sparks above them, and snow in layers
 * that pass behind whatever stands nearer. Needs NOISE.
 */
export const AIR = `
/** One tongue of a flame, from its foot at 0 to its tip at 1. */
float tongue(vec2 q, float t, float seed) {
  float lean = noise(vec2(seed, t * 1.7)) - .5;
  float lick = noise(vec2(q.x * 3. + seed, q.y * 2.5 - t * 3.)) - .5;
  float x = q.x + (lean * .35 + lick * .3) * q.y;
  float width = .48 * sqrt(max(q.y + .06, 0.)) * (1.08 - q.y) + .01;
  return clamp(1. - abs(x) / width, 0., 1.) * smoothstep(1.08, .5, q.y) * smoothstep(-.06, .06, q.y);
}

/** A flame of three tongues. Same space: x counts in heights of the flame. */
float flame(vec2 q, float t, float seed) {
  if (q.y < -.1 || q.y > 1.1 || abs(q.x) > .6) return 0.;
  float f = tongue(q, t, seed);
  f = max(f, tongue(vec2(q.x + .17, q.y / .72), t * 1.13 + 2., seed + 3.) * .85);
  return max(f, tongue(vec2(q.x - .16, q.y / .62), t * .93 + 5., seed + 7.) * .8);
}

/** Sparks that rise and go out. Same space as the flame. */
float sparks(vec2 q, float t, float seed) {
  if (q.y < 0. || q.y > 2.6 || abs(q.x) > .9) return 0.;
  vec2 grid = vec2(q.x * 5. + sin(q.y * 2. + t) * .3, q.y * 2.6 - t * 1.3) + seed * 9.;
  vec2 cell = floor(grid);
  float chance = hash(cell);
  vec2 off = fract(grid) - .5 - (vec2(hash(cell + 2.3), hash(cell + 6.1)) - .5) * .8;
  float dot_ = smoothstep(.07, .015, length(off * vec2(1, .5)));
  float reach = 1. - smoothstep(.1, .5 + q.y * .12, abs(q.x));
  return step(.8, chance) * dot_ * (1. - q.y / 2.6) * reach;
}

/** One layer of snow. Gives how much of a flake covers the pixel. */
float snow(vec2 p, float scale, float t, float seed, float soft) {
  vec2 grid = p * scale + vec2(-t * (.5 + seed * .25), -t * (.8 + seed * .2)) * sqrt(scale) * .4 + seed * 17.;
  vec2 cell = floor(grid);
  float chance = hash(cell + seed * 5.);
  vec2 off = fract(grid) - .5 - (vec2(hash(cell + 1.7), hash(cell + 5.3)) - .5) * .7;
  off.x += sin(t * (1. + chance * 2.) + chance * 30.) * .1;
  float r = .03 + .05 * chance;
  return step(.62, chance) * smoothstep(r, r * soft, length(off));
}`
