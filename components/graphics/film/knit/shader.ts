import { LAB, NOISE } from "../gl"
import { CHART } from "./chart"

/** Everything here counts in stitches. A row is a little lower than a stitch is wide. */
export const ROW = 0.8

const FABRIC = `
const float ROW = ${ROW.toFixed(2)};
const float TURN = 6.2831853;
uniform vec2 size;
uniform float stitch;   // pixels for one stitch
uniform float time;     // from 0 to 1 for the whole film
uniform float edge;     // how many stitches of the new pattern there are
uniform float lag;      // how far a row is behind the one below
uniform float heading;  // 1 to the right, -1 to the left
uniform float second;   // 1 when the second pattern goes away
uniform float dark;
uniform vec3 wools[8];
uniform sampler2D charts;

/** Breathing and slow folds: how high the cloth is, and how steep in each direction. */
vec3 cloth(vec2 p) {
  vec2 q = p / size.y * stitch;
  float breath = .5 - .5 * cos(TURN * 2. * time);
  vec3 sum = vec3(0);
  vec4 waves[4] = vec4[4](
    vec4(2.1, 1.5, 1, .42), vec4(-1.3, 3.4, 2, .22),
    vec4(4.6, -1.7, -2, .16), vec4(3.1, 5.6, 1, .1));
  for (int i = 0; i < 4; i++) {
    vec4 w = waves[i];
    float a = dot(q, w.xy) * 1.5 - TURN * w.z * time + float(i) * 1.9;
    sum += w.w * vec3(sin(a), cos(a) * w.xy * 1.5);
  }
  float d2 = dot(q, q);
  float chest = exp(-d2 * 2.2) * .5 * breath;
  return sum + vec3(chest, -4.4 * q * chest);
}

struct Loop {
  int color;
  float thick; // 1 when it is finished
  float bow;   // where the V closes into an open loop, beyond 1 when it is finished
  float fresh; // 1 while it hangs on the needle
};

/** How many stitches the needle is past this point. */
float pastNeedle(vec2 cell) {
  vec2 half1 = size / stitch * .5;
  return edge - (cell.x * heading + half1.x) - (cell.y + half1.y / ROW) * lag;
}

/** Which wool a stitch has right now. \`cell\` counts from the middle, rows upwards. */
Loop loopAt(vec2 cell) {
  ivec2 place = ivec2(mod(vec2(cell.x, -cell.y - 1.) + ${CHART / 2}., ${CHART}.));
  vec4 both = texelFetch(charts, place, 0);
  float before = mix(both.r, both.g, second), after = mix(both.g, both.r, second);
  float turn = pastNeedle(cell + .5);
  bool isNew = turn > 1.5;
  if (!isNew) return Loop(int(before * 8.5 + .5), 1. - .5 * smoothstep(-3., 1.5, turn), 2., 0.);
  float come = smoothstep(1.5, 5.5, turn);
  return Loop(int(after * 8.5 + .5), .7 + .35 * come - .05 * smoothstep(8., 18., turn),
    mix(.2, .8, come) + .6 * smoothstep(8., 13., turn), 1. - smoothstep(6., 11., turn));
}`

export const KNIT = `${LAB}${NOISE}${FABRIC}
in vec2 at;
out vec4 color;

/** One of the two strands of a stitch, or nothing if it is not on top here. */
void strand(vec2 p, float row, float near, inout float top, inout vec3 c) {
  float column = floor(p.x);
  Loop loop = loopAt(vec2(column, row));
  float side = p.x - column < .5 ? -1. : 1.;
  float aside = abs(p.x - column - .5);
  vec2 id = vec2(column, row);
  float odd = hash(id + side * 3.7) - .5;
  float up = p.y / ROW - row + odd * .07;
  float t = (up + .5) / 1.75; // 0 at the tip of the V, 1 at its upper end
  if (t < -.05 || t > 1.06) return;
  // The strand leans outwards and bends back at both ends.
  float middle = .075 + .225 * smoothstep(-.1, .75, t) - .05 * smoothstep(.75, 1.1, t) + odd * .02;
  float lean = .16 * (1. - t);
  float width = (.205 + .02 * odd) * loop.thick * (.8 + .2 * smoothstep(0., .3, t));
  float along = t * 1.4;
  float hairs = noise(vec2(along * 9. + aside * 16., aside * 34. - along * 11.) + id * 5.3 + side * 9.);
  float over = max(t - loop.bow, 0.) * 1.75 * ROW;
  float d = (length(vec2(aside, over)) - middle) / width + (hairs - .5) * .42 * near;
  float d2 = d * d;
  if (d2 > 1.) return;
  float round1 = sqrt(1. - d2);
  float dive = smoothstep(-.04, .3, t) * (1. - .9 * smoothstep(.74, 1.02, t));
  dive = max(dive, loop.fresh * smoothstep(.1, .4, t));
  float high = dive * 1.1 + round1 * .5 + loop.fresh * .8 * smoothstep(.15, .4, t);
  if (high < top) return;
  // Three threads are twisted into one.
  float twist = (along * 5.2 + asin(clamp(d, -1., 1.)) * .42 * 1.6) * TURN * .5;
  float ply = abs(sin(twist));
  float fiber = noise(vec2(along * 26. + d * 5., d * 11. - along * 20.) + id * 7.1 + side);
  float fine = noise(vec2(along * 60. + d * 13., d * 26. - along * 47.) + id * 3.1);
  c = toLab(wools[loop.color]);
  float tone = (hash(id + .7) - .5) * .035;
  tone += near * ((ply - .62) * .1 * round1 + (fiber - .5) * .17 + (fine - .5) * .13);
  // Light from the upper left, shadow where the strand dives and at its sides.
  float slope = d * side;
  float form = mix(.52, 1., smoothstep(0., .75, round1)) * mix(.45, 1., smoothstep(0., .8, dive));
  form *= 1. - .13 * slope;
  c.x = c.x * form + tone * (.45 + c.x * .7);
  c.yz *= mix(.82, 1., form);
  top = high;
}

/** A steel needle carries the open loops along the live edge. */
void needle(vec2 p, inout float top, inout vec3 c) {
  float d = (pastNeedle(vec2(p.x, p.y / ROW)) - 2.6) / length(vec2(1, lag / ROW));
  float shade = smoothstep(1.5, .3, abs(d + .25));
  c.x *= 1. - .5 * shade;
  d /= .4;
  if (abs(d) > 1.) return;
  float light = .5 + .32 * sqrt(1. - d * d) - .16 * d;
  light += .3 * exp(-pow((d + .4) * 6., 2.)) - .12 * smoothstep(.45, .9, d);
  c = vec3(light, toLab(wools[1]).yz * .12);
  top = 1.7;
}

vec3 knit(vec2 p, float near) {
  float row = floor(p.y / ROW), top = -1.;
  // Deep between the stitches there is only shade.
  Loop under = loopAt(vec2(floor(p.x), row));
  vec3 c = toLab(wools[under.fresh > 0. ? 3 : under.color]) * vec3(.42, .7, .7);
  strand(p, row - 1., near, top, c);
  strand(p, row, near, top, c);
  strand(p, row + 1., near, top, c);
  if (top > 1.7) return c;
  needle(p, top, c);
  strand(p, row - 1., near, top, c);
  strand(p, row, near, top, c);
  return c;
}

void main() {
  vec2 p = (at - size * .5) / stitch * vec2(1, -1);
  vec3 fold = cloth(p);
  p += fold.yz * .22;
  // Far away there is no yarn to see, only stitches.
  float near = smoothstep(7., 26., stitch);
  vec3 c = vec3(0);
  for (int i = 0; i < 4; i++) {
    vec2 aside = vec2(i & 1, i >> 1) * .5 - .25;
    c += knit(p + mat2(.9, .43, -.43, .9) * aside / stitch, near) * .25;
  }
  // Loose hairs stand off the wool and catch the light.
  vec2 bend = vec2(noise(p * 1.7), noise(p * 1.7 + 40.)) * 3.;
  float hair = 1. - abs(noise(p * vec2(5., 7.) + bend) - .5) * 2.;
  float other = 1. - abs(noise(p.yx * vec2(9., 5.) - bend * 1.7 + 17.) - .5) * 2.;
  float fuzz = (smoothstep(.93, 1., hair) + smoothstep(.94, 1., other)) * near;
  c.x += fuzz * .09 * (1. - c.x * .5);
  // The folds carry light and shadow through the whole cloth.
  vec3 normal = normalize(vec3(-fold.yz * .17, 1));
  float light = dot(normal, normalize(vec3(-.5, .62, .75)));
  float lit = .5 + light * .67;
  c.x = (c.x + dark * .035) * lit;
  // Wool glows in its own color where the light does not reach it.
  c.yz += toLab(wools[1]).yz * .12 * clamp(1. - lit, 0., 1.);
  color = vec4(fromLab(c), 1);
}`
