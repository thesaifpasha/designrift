import { LAB, NOISE } from "../gl"
import { MOST_RIPPLES } from "./bath"

const MOST_STEPS = 64

/**
 * Follows a point of the paper back through everything that happened to the bath,
 * until it lands inside the drop that its ink came from. Every step also turns the
 * two slopes, so in the end we know how large the ink got on the paper.
 */
const WALK = `
uniform vec4 steps[${MOST_STEPS * 2}];
uniform int count;
uniform float front;

struct Ink {
  int index;
  float seed;
  vec2 place;    // inside its drop
  float border;  // how far to the next ink, on the paper
  float squeeze; // how much the ink was pressed there
  float grain;   // how much finer everything got
};

void push(inout vec2 p, inout vec2 gx, inout vec2 gy, vec4 a, vec2 v, float d2) {
  float r2 = a.w * a.w, s = sqrt(max(1. - r2 / d2, 1e-6));
  vec2 away = (r2 / (d2 * d2 * s)) * (v.x * gx + v.y * gy);
  gx = s * gx + v.x * away;
  gy = s * gy + v.y * away;
  p = a.yz + v * s;
}

void comb(inout vec2 p, inout vec2 gx, inout vec2 gy, vec4 a, vec4 b) {
  vec2 m = vec2(cos(a.y), sin(a.y)), n = vec2(-m.y, m.x);
  float along = dot(p, m), across = dot(p, n);
  vec2 ga = m.x * gx + m.y * gy, gc = n.x * gx + n.y * gy;
  // The hand sways: straighten its way, pull, and bend it again.
  across -= b.z * sin(b.w * along);
  gc -= b.z * b.w * cos(b.w * along) * ga;
  float cell = fract(across / a.z + a.w) - .5;
  float x = abs(cell) * 2., rest = 1. - x, thick = 1. + 3. * x;
  float pull = b.x * rest * rest / thick;
  float slope = -b.x * rest * (5. + 3. * x) / (thick * thick) * sign(cell) * 2. / a.z;
  float t = clamp((b.y - along) / front + .5, 0., 1.);
  float gone = t * t * (3. - 2. * t);
  ga += pull * 6. * t * (1. - t) / front * ga - slope * gone * gc;
  along -= pull * gone;
  across += b.z * sin(b.w * along);
  gc += b.z * b.w * cos(b.w * along) * ga;
  p = m * along + n * across;
  gx = m.x * ga + n.x * gc;
  gy = m.y * ga + n.y * gc;
}

void stir(inout vec2 p, inout vec2 gx, inout vec2 gy, vec4 a, float reach) {
  vec2 v = p - a.yz;
  float d = sqrt(dot(v, v) + 1e-4);
  float angle = -a.w * exp(-d / reach);
  vec2 grow = (-angle / (reach * d)) * (v.x * gx + v.y * gy);
  float c = cos(angle), s = sin(angle);
  vec2 w = vec2(c * v.x - s * v.y, s * v.x + c * v.y);
  vec2 before = gx;
  gx = c * before - s * gy - w.y * grow;
  gy = s * before + c * gy + w.x * grow;
  p = a.yz + w;
}

Ink walk(vec2 p) {
  vec2 gx = vec2(1, 0), gy = vec2(0, 1);
  float border = 9., squeeze = 1.;
  for (int i = count - 1; i >= 0; i--) {
    vec4 a = steps[i * 2], b = steps[i * 2 + 1];
    if (a.x > 1.5) { stir(p, gx, gy, a, b.x); continue; }
    if (a.x > .5) { comb(p, gx, gy, a, b); continue; }
    vec2 v = p - a.yz;
    float d2 = max(dot(v, v), 1e-9), d = sqrt(d2);
    float change = max(length(v.x * gx + v.y * gy) / d, 1e-4);
    float gap = abs(d - a.w) / change;
    if (gap < border) { border = gap; squeeze = change; }
    if (d < a.w) {
      // Drops on the same spot are rings of the same area. The newest is inside.
      float ring = (a.w * a.w - d2) / b.w, k = floor(ring + 1e-4), f = ring - k;
      float inner = min(k > .5 ? f : 1., b.x == b.z ? 1. : 1. - f) * b.w / (2. * d) / change;
      if (b.x != b.z && inner < border) { border = inner; squeeze = change; }
      float index = mod(k, 2.) < .5 ? b.x : b.z;
      return Ink(int(index + .5), b.y + k, v, border, squeeze, length(vec4(gx, gy)) * .707);
    }
    push(p, gx, gy, a, v, d2);
  }
  return Ink(0, 0., p, border, squeeze, 1.);
}`

export const MARBLE = `${LAB}${NOISE}${WALK}
in vec2 at;
uniform vec2 size;
uniform float time;
uniform float dark;
uniform vec3 inks[6];
uniform vec3 gap;
uniform vec4 ripples[${MOST_RIPPLES}];
uniform int rippleCount;
uniform vec4 teeth[4];
uniform int combCount;
uniform vec3 styluses[3];
uniform int stylusCount;
out vec4 color;

vec3 shade(vec2 p, float pixel, vec3 lab[6], vec3 water) {
  Ink ink = walk(p);
  vec3 c = lab[ink.index];
  // Pigment gathers in clouds and grains, which travel with the drop.
  vec2 q = ink.place * 14. + ink.seed * 7.3;
  float cloud = noise(q) * .55 + noise(q * 2.9) * .3 + noise(q * 9.) * .15 - .5;
  float tint = ink.index == 0 ? .25 : 1.;
  c.x += cloud * .15 * tint;
  c.yz *= 1. - cloud * .22 * tint;
  // It also gathers at the rim before it dries.
  float rim = exp(-ink.border / .0045) * tint;
  c.x -= rim * .05 * (1. - dark * .4);
  // Tiny bubbles of air and flecks of gall never take any color.
  vec2 cell = ink.place * 46. + ink.seed * 3.1, id = floor(cell);
  float chance = hash(id + ink.seed);
  float dot1 = length(fract(cell) - .3 - .4 * vec2(hash(id + 5.1), hash(id + 9.7))) / 46.;
  float bubble = .0012 + .0035 * fract(chance * 71.);
  float soft = pixel * ink.grain;
  float fleck = step(chance, .16) * (1. - smoothstep(bubble - soft, bubble + soft, dot1))
    * min(1., bubble / soft);
  // A line of clear water stays between two inks. It gets thin where they are pressed.
  float width = .0022 / max(1., pow(ink.squeeze, .8));
  float line = min(width / pixel, 1.)
    * (1. - smoothstep(width * .5, width * .5 + pixel, ink.border));
  c = mix(c, water, max(line * .9, fleck * .85));
  // Threads thinner than a pixel would glitter, so they melt into the main color.
  return mix(c, lab[1], .8 * smoothstep(.02, .1, pixel * ink.grain));
}

/** Rings of light that run over the water where a drop has hit it. */
float shineOf(vec2 p) {
  float shine = 0.;
  for (int i = 0; i < rippleCount; i++) {
    vec4 r = ripples[i];
    float d = length(p - r.xy) - r.w * (.2 + 2.2 * r.z);
    shine += sin(d * 90.) * exp(-d * d * 900.) * (1. - r.z) * (1. - r.z);
  }
  return shine;
}

/** The round tip of a steel pin, seen from above. */
vec3 stand(vec3 c, vec2 pin, vec2 shadow, float large, float shown, float pixel) {
  float radius = .0055 * large;
  c.x -= .3 * shown * exp(-dot(shadow, shadow) / (7e-5 * large));
  float glint = exp(-dot(pin + .0018, pin + .0018) / 5e-6);
  vec3 steel = vec3(.42 + glint * .55 - pin.y * 25., 0, 0);
  return mix(c, steel, shown * (1. - smoothstep(radius - pixel, radius + pixel, length(pin))));
}

void main() {
  float unit = sqrt(size.x * size.y), pixel = 1. / unit;
  vec2 p = (at - size * .5) * pixel, paper = p;
  vec3 lab[6];
  for (int i = 0; i < 6; i++) lab[i] = toLab(inks[i]);
  vec3 water = toLab(gap);
  float turn = 6.2831853 * time / 12.;
  p += .006 * vec2(sin(p.y * 7. + turn), cos(p.x * 6. - turn));
  float shine = shineOf(p);
  p += shine * .0012;
  // Eight looks at every pixel, because combed ink gets as thin as a hair.
  vec3 c = vec3(0);
  for (int i = 0; i < 8; i++) {
    vec2 aside = vec2(float(i) + .5, fract(float(i) * .375 + .0625) * 8.) / 8. - .5;
    c += shade(p + pixel * 1.25 * aside, pixel, lab, water) / 8.;
  }
  // Paper has a tooth and a few long fibers.
  vec2 q = paper * 420.;
  float tooth = noise(q) * .6 + noise(q * vec2(.23, 1.7) + 7.) * .4 - .5;
  c.x += tooth * .03;
  c.x += shine * .07;
  // The tools stand in the water and throw a soft shadow.
  for (int i = 0; i < stylusCount; i++) {
    vec2 pin = paper - styluses[i].xy;
    c = stand(c, pin, pin - vec2(.004, .008), 1.3, styluses[i].z, pixel);
  }
  for (int i = 0; i < combCount; i++) {
    vec4 a = teeth[i * 2], b = teeth[i * 2 + 1];
    vec2 m = vec2(cos(a.x), sin(a.x)), n = vec2(-m.y, m.x);
    vec2 s = paper - vec2(.004, .008);
    float w = dot(paper, n) - b.y * sin(b.z * dot(paper, m));
    float ws = dot(s, n) - b.y * sin(b.z * dot(s, m));
    vec2 pin = vec2((fract(w / a.y + a.z) - .5) * a.y, dot(paper, m) - a.w);
    vec2 shadow = vec2((fract(ws / a.y + a.z) - .5) * a.y, dot(s, m) - a.w);
    c = stand(c, m * pin.y + n * pin.x, shadow, 1., b.x, pixel);
  }
  color = vec4(fromLab(c), 1);
}`
