import { NOISE, createProgram } from "../../film/gl"

/**
 * GLSL shared by everything in the hall. Plates hold the square root of the light,
 * and four small ones share a file: `tile(p, cell)` finds one of them. `finish`
 * turns light into a color: a soft shoulder for the brightest, and by day a pale
 * veil over the darkest, as in a hall that is flooded with light.
 */
export const COMMON = `
${NOISE}
uniform vec3 paper;
uniform vec4 grade;
float sq(float x) { return x * x; }
vec2 tile(vec2 p, vec2 cell) {
  return (clamp(p, .0008, .9992) + cell) * .5;
}
vec3 finish(vec3 light) {
  vec3 c = 1. - exp(-light * grade.x);
  float gray = dot(c, vec3(.3, .59, .11));
  c = mix(vec3(gray), c, grade.y);
  c = pow(c, vec3(grade.z));
  // By day the shadows are full of air.
  c = 1. - (1. - c) * (1. - paper * grade.w);
  return pow(clamp(c, 0., 1.), vec3(1. / 2.2));
}`

/**
 * The hall itself: every group of lights in its color, the view through the gate
 * with stars and the Earth, the gate while it closes, dust that drifts, and the
 * pulse of a scan as a line of light at one distance.
 */
export const backdrop = createProgram({
  fragment: `
uniform sampler2D sun, sky, strips, lights, masks, door, earth;
uniform vec4 view, doorAt, earthAt, beam;
uniform vec2 size, shift;
uniform vec3 cSun, cSky, cStrips, cWarn, cRelay, cSigns, cFlash, cDoor;
uniform vec3 fog, paintA, paintB, land, sea, star, scan;
uniform float time, closed, pulse, flash, haze;
in vec2 at;
out vec4 color;
${COMMON}

void main() {
  vec2 uv = view.xy + at / size * view.zw;
  // Near things follow the eyes more than far ones. Two steps find the right spot.
  float near = sq(texture(masks, tile(uv, vec2(0))).r);
  vec2 p = uv + shift * (near - .25);
  near = sq(texture(masks, tile(p, vec2(0))).r);
  p = uv + shift * (near - .25);
  float space = texture(masks, tile(p, vec2(1, 0))).r;
  float z = 2. / max(near, .0004);
  float outside = max(space, smoothstep(48.8, 49.6, z));

  // The gate comes down from the top and carries its own picture with it.
  vec2 d = (p - doorAt.xy) / doorAt.zw;
  float shut = outside * step(d.y, closed) * step(.001, closed);
  float open = 1. - closed;

  vec3 light = (cSun * sq(texture(sun, p).r) + cSky * sq(texture(sky, p).r)) * open
    + cStrips * sq(texture(strips, p).r)
    + cWarn * sq(texture(lights, tile(p, vec2(0))).r)
    + cRelay * sq(texture(lights, tile(p, vec2(1, 0))).r)
    + cSigns * sq(texture(lights, tile(p, vec2(0, 1))).r);
  if (flash > 0.) light += cFlash * flash * sq(texture(lights, tile(p, vec2(1))).r);
  vec2 paint = vec2(texture(masks, tile(p, vec2(0, 1))).r, texture(masks, tile(p, vec2(1))).r);
  light *= mix(vec3(1), paintA, paint.x) * mix(vec3(1), paintB, paint.y);

  if (space > .01 && shut < .5) {
    // Stars, a few of them bright, and the Earth above the hills.
    vec2 grid = p * vec2(1.6, 1) * 300.;
    vec2 cell = floor(grid);
    float chance = hash(cell);
    vec2 spot = fract(grid) - .5 - (vec2(hash(cell + 7.), hash(cell + 13.)) - .5) * .7;
    float twinkle = .7 + .3 * sin(time * (1. + chance * 3.) + chance * 40.);
    vec3 night = star * step(.93, chance) * smoothstep(.16, 0., length(spot)) * twinkle * (chance - .9) * 14.;
    vec2 e = (p - earthAt.xy) / earthAt.zw;
    float rim = length(e);
    if (rim < 1.5) {
      vec2 q = clamp(e * .5 + .5, .004, .996) * vec2(1, .5);
      float ground = sq(texture(earth, q).r), water = sq(texture(earth, q + vec2(0, .5)).r);
      night = night * step(1., rim) + land * ground + sea * water
        + sea * .22 * smoothstep(1.35, 1., rim) * smoothstep(.9, 1.02, rim) * (.4 + ground + water);
    }
    light += night * space * open;
  }
  if (shut > 0.) light = cDoor * sq(texture(door, vec2(d.x, d.y + open)).r);

  // Dust in the hall, thicker far away and never still. Outside there is no air.
  float air = 1. - exp(-min(z, 52.) * haze);
  air *= .78 + .44 * noise(vec2(p.x * 6. + time * .035, p.y * 10. - time * .02) + near * 3.);
  // The air is brightest where the light of the gate pours in, and stays dark under the beams.
  vec2 gate = (p - beam.xy) * vec2(1.6, 1);
  float lit = .25 + beam.w * exp(-dot(gate, gate) / (beam.z * beam.z)) * open;
  light = light * (1. - air * .55) + fog * air * lit;

  if (pulse > 0.) {
    float gap = pulse - z;
    float line = smoothstep(.55, 0., abs(gap)) + .22 * exp(-max(gap, 0.) * .35) * step(0., gap);
    light += scan * line * (1. - space) * smoothstep(62., 50., pulse) * (.55 + .45 * hash(floor(p * vec2(640, 400))));
  }

  vec3 c = finish(light);
  vec2 edge = at / size - .5;
  c *= 1. - .42 * smoothstep(.28, .95, dot(edge, edge) * 1.7);
  c += (hash(at + fract(time) * 91.) - .5) * .014;
  color = vec4(c, 1);
}`,
})
