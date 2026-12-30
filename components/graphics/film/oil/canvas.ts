import { LAB, NOISE, createProgram } from "../gl"

import { STARS } from "./stars"

/** Seconds until everything is back where it was. */
export const LENGTH = 12

/** Size of the painting. All places below are in these pixels. */
export const PAINTING = [1888, 1488] as const

export const canvas = createProgram({
  fragment: `${LAB}${NOISE}
#define TURN (6.2831853 * time / ${LENGTH}.)
const vec2 PAINTING = vec2(${PAINTING.join()});
in vec2 at;
uniform vec2 size;
uniform float time;
uniform float dark;
uniform vec4 view;    // left, top, width and height of what we see
uniform vec2 slope;   // how much the height is squeezed at the top and at the bottom
uniform vec3 pigments[40];
uniform sampler2D air, land, strokes, flow, lights;
out vec4 color;

vec2 directionAt(vec2 p) {
  return (texture(flow, p / PAINTING).xy - .502) * 2.;
}

// Gusts that roll over the field from left to right.
float gustAt(vec2 p) {
  float bend = noise(p / 240.) * 1.6 + p.y * .0065;
  float broad = .5 + .5 * sin(p.x * .0085 - TURN * 3. + bend);
  float small = .5 + .5 * sin(p.x * .0147 - TURN * 5. + bend * 1.7);
  return pow(broad, 3.5) * (.65 + .35 * small);
}

// Cypresses lick upwards like slow flames, more so at the top.
float flameAt(vec2 p) {
  float tall = smoothstep(1000., 60., p.y);
  float near = exp(-pow((p.x - 1640.) / 190., 2.));
  float lick = sin(p.y * .011 + TURN * 4.) * 9. + sin(p.y * .031 + TURN * 7. + p.x * .01) * 3.5;
  return lick * tall * near;
}

// How high the paint stands, and what shade the stroke has.
vec2 strokeAt(vec2 p, float blur) {
  vec3 c = texture(strokes, p / PAINTING, blur).rgb;
  float height = dot(c, vec3(.299, .587, .114));
  return vec2(height - .5, (c.b - height) / .53);
}

${STARS}

struct Paint { vec3 air, land; vec2 stroke, tilt; };

Paint paintAt(vec2 p, float reach) {
  vec2 stroke = strokeAt(p, 0.);
  vec2 tilt = vec2(strokeAt(p + vec2(reach, 0), 0.).x, strokeAt(p + vec2(0, reach), 0.).x) - stroke.x;
  // The edges of the strokes have to stay crisp.
  stroke.x += (stroke.x - strokeAt(p, 2.).x) * .8 / reach;
  return Paint(texture(air, p / PAINTING).rgb, texture(land, p / PAINTING).rgb, stroke, tilt);
}

void main() {
  vec2 q = at / size;
  vec2 p = view.xy + view.zw * vec2(q.x, q.y * (slope.x + (slope.y - slope.x) * q.y * .5));
  float reach = max(1.2, view.z / size.x);

  float field = texture(flow, p / PAINTING).b;
  float gust = gustAt(p) * field;
  p.x += flameAt(p);
  p -= vec2(16, 5) * gust;

  // Two copies slide along the strokes and take turns, so nothing ever smears.
  vec2 way = directionAt(p);
  float start = time / 3. + noise(p / 330.) * 2.;
  vec2 stroke = vec2(0), tilt = vec2(0);
  vec3 up = vec3(0), down = vec3(0);
  float power = 0.;
  for (int i = 0; i < 2; i++) {
    float phase = fract(start + float(i) * .5);
    float share = 1. - abs(phase * 2. - 1.);
    float slide = (phase - .5) * 66.;
    vec2 bent = directionAt(p - way * slide * .5);
    Paint paint = paintAt(p - bent * slide, reach);
    up += paint.air * share;
    down += paint.land * share;
    stroke += paint.stroke * share;
    tilt += paint.tilt * share;
    power += share * share;
  }
  // Two pictures on top of each other lose contrast. This gives it back.
  stroke /= sqrt(power);
  tilt /= sqrt(power);

  float parts[8];
  parts[0] = up.r; parts[2] = up.g; parts[6] = up.b;
  parts[3] = down.r; parts[4] = down.g; parts[5] = down.b;
  parts[1] = max(0., 1. - up.r - up.g - up.b - down.r - down.g - down.b);
  parts[7] = 0.;

  if (dark > .5) {
    float squeeze = mix(slope.x, slope.y, q.y), grain = view.z / size.x;
    vec3 star = starsAt(p, squeeze, grain);
    float cover = star.x * min(1., (parts[0] + parts[1]) * 1.3);
    vec2 beside = vec2(starsAt(p + vec2(reach, 0), squeeze, grain).y, starsAt(p + vec2(0, reach), squeeze, grain).y);
    tilt = mix(tilt, beside - star.y + tilt * .4, cover);
    stroke = mix(stroke, vec2(star.y + stroke.x * .35, star.z), cover);
    for (int k = 0; k < 7; k++) parts[k] *= 1. - cover;
    parts[7] = cover;
  }

  vec3 low = vec3(0), middle = vec3(0), high = vec3(0);
  float sum = 0.;
  float lean = smoothstep(.05, .75, abs(stroke.y));
  for (int k = 0; k < 8; k++) {
    float part = parts[k];
    sum += part;
    low += part * pigments[k * 5];
    middle += part * mix(pigments[k * 5 + 1], pigments[k * 5 + (stroke.y < 0. ? 3 : 4)], lean);
    high += part * pigments[k * 5 + 2];
  }
  low /= sum; middle /= sum; high /= sum;

  float height = stroke.x + (gust - .32 * field) * .24;
  vec3 lab = height > 0. ? mix(middle, high, min(1., height / .34)) : mix(middle, low, min(1., -height / .26));

  // A lamp wanders over thick, wet paint.
  vec3 normal = normalize(vec3(-tilt * 7., 1));
  vec2 lamp = vec2(.42 + .34 * cos(TURN), .3 + .22 * sin(TURN * 2.));
  vec3 toLamp = normalize(vec3((lamp - q) * vec2(size.x / size.y, 1), .55));
  lab.x += (dot(normal, toLamp) / toLamp.z - 1.) * .1;
  float glint = pow(max(0., dot(normal, normalize(toLamp + vec3(0, 0, 1)))), 48.);
  color = vec4(fromLab(lab) + glint * .2 * smoothstep(-.02, .12, height), 1);
}`,
})
