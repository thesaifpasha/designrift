import { createProgram } from "../../film/gl"

import { COMMON } from "./backdrop"

/** Two corners of a square for six vertices, from -1 to 1. */
const SQUARE = `
const vec2 CORNERS[6] = vec2[6](vec2(-1), vec2(1, -1), vec2(-1, 1), vec2(-1, 1), vec2(1, -1), vec2(1));`

/**
 * The drones: one square each, with the picture of its kind in the same lights as
 * the hall. They hide behind what is nearer, flash when hit, and fly apart in
 * shards when they burst.
 */
export const drones = createProgram({
  vertex: `
uniform vec2 size;
uniform vec4 where[3], state[3];
out vec2 uv;
flat out vec4 is;
flat out float far;
${SQUARE}
void main() {
  vec4 w = where[gl_InstanceID];
  is = state[gl_InstanceID];
  far = w.w;
  // A bursting drone needs room for its pieces.
  float room = 1. + is.z * 1.6;
  vec2 corner = CORNERS[gl_VertexID] * room;
  uv = corner * .5 + .5;
  float roll = is.w;
  vec2 turned = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * corner * w.z;
  vec2 spot = w.xy + turned * vec2(size.y / size.x, 1);
  gl_Position = vec4(spot.x * 2. - 1., 1. - spot.y * 2., 0, 1);
}`,
  fragment: `
uniform sampler2D atlas, masks;
uniform vec2 size, shift;
uniform vec4 view;
uniform vec3 cSun, cSky, cStrips, cFlash, cEye, fog, paintA;
uniform float flash, haze, closed;
in vec2 uv;
flat in vec4 is;
flat in float far;
out vec4 color;
${COMMON}

float plate(vec2 p, float row) {
  return texture(atlas, (vec2(is.x, row) + clamp(p, .004, .996)) / vec2(3, 7)).r;
}

void main() {
  float burst = is.z;
  vec2 p = uv;
  float whole = 1.;
  if (burst > 0.) {
    // Each shard keeps its piece of the picture and flies off on its own.
    vec2 cell = floor(uv * 7. + hash(floor(uv * 3.)) * 2.);
    float chance = hash(cell + is.x * 9.);
    vec2 away = normalize(cell / 7. - .5 + (vec2(chance, hash(cell + 5.)) - .5) * .5 + .001);
    p = uv - away * burst * (.3 + .9 * chance) - vec2(0, burst * burst * .25);
    whole = (1. - smoothstep(.35, 1., burst)) * step(chance, 1.25 - burst);
  }
  if (p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1.) discard;
  float body = plate(p, 5.) * whole;
  float eye = sq(plate(p, 4.)) * whole;
  if (body + eye < .004) discard;

  // What stands in front of it in the hall hides it.
  vec2 at = view.xy + gl_FragCoord.xy / size * vec2(1, -1) * view.zw + vec2(0, view.w);
  float near = sq(texture(masks, tile(at + shift * (2. / far - .25), vec2(0))).r);
  float seen = smoothstep(-.6, .3, 2. / max(near, .0004) - far);
  if (seen < .01) discard;

  float open = 1. - closed;
  vec3 light = (cSun * sq(plate(p, 0.)) + cSky * sq(plate(p, 1.))) * open
    + cStrips * sq(plate(p, 2.))
    + cFlash * (flash + is.y * 5.) * sq(plate(p, 3.));
  light *= mix(vec3(1), paintA, plate(p, 6.));
  float air = (1. - exp(-min(far, 52.) * haze)) * .7;
  light = light / max(body, .02) * (1. - air * .55) + fog * air;
  vec3 glow = cEye * eye * (1. + burst * 6.) + vec3(1) * is.y * .25 * body;
  color = vec4((finish(light) * body + 1. - exp(-glow * 1.4)) * seen, body * seen);
}`,
})

/**
 * Our own cannon, low on the right: rendered where it is held, in the lights of
 * the hall. It kicks back with a shot, its fins and coils glow while it is hot.
 */
export const cannon = createProgram({
  vertex: `
uniform vec2 size;
uniform vec4 box, move;
out vec2 uv;
${SQUARE}
void main() {
  vec2 corner = CORNERS[gl_VertexID] * .5 + .5;
  uv = corner;
  // It turns around the wrist, which is outside the picture at the lower right.
  vec2 arm = (corner - vec2(1.15, 1.2)) * box.zw * vec2(size.x / size.y, 1);
  float roll = move.z;
  arm = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * arm * move.w;
  vec2 spot = box.xy + vec2(1.15, 1.2) * box.zw + arm * vec2(size.y / size.x, 1) + move.xy;
  gl_Position = vec4(spot.x * 2. - 1., 1. - spot.y * 2., 0, 1);
}`,
  fragment: `
uniform sampler2D atlas;
uniform vec3 cSun, cSky, cStrips, cRelay, cFlash, cHeat, paintA;
uniform float flash, heat, closed;
in vec2 uv;
out vec4 color;
${COMMON}

float plate(float column, float row) {
  return texture(atlas, (vec2(column, row) + clamp(uv, .002, .998)) / vec2(2, 4)).r;
}

void main() {
  float body = plate(0., 3.);
  if (body < .004) discard;
  float open = 1. - closed;
  vec3 light = (cSun * sq(plate(0., 0.)) + cSky * sq(plate(1., 0.))) * open
    + cStrips * sq(plate(0., 1.)) + cRelay * sq(plate(1., 1.))
    + cFlash * flash * sq(plate(0., 2.));
  light *= mix(vec3(1), paintA, plate(1., 3.));
  vec3 glow = cHeat * sq(plate(1., 2.)) * (.12 + heat);
  color = vec4(finish(light / body + glow) * body, body);
}`,
})
