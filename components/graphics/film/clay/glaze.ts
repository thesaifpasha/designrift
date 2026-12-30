import { LAB, NOISE, createProgram } from "../gl"
import { RINGS, RING_COUNT } from "./shapes"
import { STUDIO } from "./light"

/** Turns the rings of a profile around its axis. */
const TURNING = `
uniform vec4 rings[${RING_COUNT}];
uniform float segments;
uniform vec4 spot;
uniform vec3 eye;
uniform vec3 view[3];
uniform vec2 lens;
centroid out vec3 at;
centroid out vec3 normal;
centroid out float ring;
void main() {
  int corner = gl_VertexID % 6;
  int side = gl_VertexID / 6 % int(segments);
  int row = gl_VertexID / 6 / int(segments);
  // Two triangles share the corners 1 and 2.
  int k = corner < 3 ? corner : corner == 3 ? 3 : corner - 3;
  vec4 one = rings[row + (k >> 1)];
  float angle = float(side + (k & 1)) / segments * 6.2831853;
  vec2 way = vec2(cos(angle), sin(angle));
  at = vec3(way * one.x + spot.xy, one.y + spot.z).xzy;
  normal = vec3(way * one.z, one.w).xzy;
  ring = float(row + (k >> 1));
  vec3 seen = at - eye;
  float deep = dot(seen, view[2]);
  gl_Position = vec4(dot(seen, view[0]) * lens.x, dot(seen, view[1]) * lens.y,
    (deep - 3.) / 17. * deep, deep);
}`

const COMMON = `${NOISE}${STUDIO}
// Measured inside the triangle, or the outermost pixels would see past the edge.
centroid in vec3 at;
centroid in vec3 normal;
centroid in float ring;
uniform vec4 spot;
uniform int self;
uniform float turn;
out vec4 color;
const float TURN = 6.2831853;

vec3 lampLight(vec3 p, vec3 n, vec3 open) {
  vec3 sum = vec3(0);
  for (int i = 0; i < 3; i++) {
    if (open[i] < .004) continue;
    float part = reaching(p, n, i);
    if (part > .002) sum += glows[i] * part * open[i] * shadow(p, i, self, i == 0 ? 6 : 4);
  }
  return sum;
}`

/** Two glazes over raw clay. */
export const glazed = createProgram({
  vertex: TURNING,
  fragment: `${COMMON}
uniform vec3 view[3];
uniform vec2 lens;
uniform vec2 size;
uniform vec3 glaze;
uniform vec3 dip;
uniform vec3 clay;
uniform vec3 spice;     // the speckles
uniform vec4 cut;       // where the dip ends, how far it runs, speckles, seed

const float LIP = ${RINGS.foot + RINGS.body}.;

float wave(float a, float seed) {
  return sin(a * 2. + seed) * .5 + sin(a * 3. + seed * 2.3) * .3 + sin(a * 7. + seed * 4.1) * .12;
}

/** The lower end of the upper glaze: a soft line with runs that end in a drop. */
float hem(float a) {
  float x = a / TURN * 11.;
  float run = 0.;
  for (float k = -1.; k < 2.; k++) {
    float cell = floor(x) + k;
    float id = mod(cell, 11.) + cut.w * 17.;
    float d = (x - cell - .5 - (hash(vec2(id, 3)) - .5) * .5) / (.2 + .14 * hash(vec2(id, 5)));
    float far = pow(hash(vec2(id, 9)), 1.5);
    run = max(run, far * exp(-pow(abs(d), 3.6)));
  }
  return cut.x + wave(a, cut.w) * .03 - run * cut.y;
}

float specks(vec2 cell, vec2 scale, float size, float share, float px) {
  vec2 id = floor(cell);
  float chance = hash(id + cut.w * 31.);
  vec2 off = (cell - id - .5 - (vec2(hash(id + 7.3), hash(id + 1.9)) - .5) * .5) * scale;
  float r = size * (.35 + chance / share);
  float room = clamp(scale.x / (size * 5.), 0., 1.);
  return chance < share * room ? (1. - smoothstep(r - px, r + px, length(off))) * min(1., r / px) : 0.;
}

void main() {
  vec3 n = normalize(normal), look = normalize(at - eye);
  vec3 local = at - vec3(spot.x, spot.z, spot.y);
  float px = min(length(fwidth(at)) * .6, .02);
  float r = length(local.xz);
  float a = atan(local.z, local.x) - turn;
  vec3 around = vec3(-local.z, 0, local.x) / max(r, 1e-3);
  vec3 along = cross(around, n);
  if (along.y < 0.) along = -along;
  float inner = smoothstep(LIP + 6., LIP + 12., ring);
  float v = local.y / spot.w;

  // Where which glaze lies, and how it swells towards its end.
  float hemAt = hem(a);
  float lean = (hem(a + .02) - hemAt) / .02 / max(r, .05);
  float stretch = max(length(along.xz) > .99 ? .2 : along.y, .2);
  float off = (local.y - hemAt) / stretch;
  float norm = inversesqrt(1. + lean * lean);
  off = mix(off * norm, 1., inner);
  float upper = smoothstep(-px, px, off);
  float swell = off / .028;
  float bank = off > 0. ? (swell * exp(-swell * swell * .5) - .35 * exp(-swell * .7)) * upper : 0.;
  float bare = local.y - .085 - wave(a, cut.w + 4.) * .012;
  float coat = mix(smoothstep(-px, px, bare), 1., inner);
  float foot = bare / .016;
  float roll = bare > 0. ? foot * exp(-foot * foot * .5) * (1. - inner) : 0.;

  // Fingers leave a spiral, and the glaze keeps a memory of it.
  float groove = local.y * 74. + a;
  float deep = .5 + .5 * noise(vec2(local.y * 9., cut.w));
  float fade = clamp(1.6 - px * 90., 0., 1.);
  vec3 bent = n;
  bent -= along * cos(groove) * .03 * deep * fade * mix(1., 2.2, 1. - coat);
  bent -= along * (noise(vec2(local.y * 13., 4.)) - .5) * .05;
  bent += (along - around * lean) * norm * bank * -.55;
  bent -= along * roll * .5;
  vec3 own = vec3(cos(a) * r, local.y, sin(a) * r) * 7.;
  bent += (vec3(noise(own.xy), noise(own.zy), noise(own.xz)) - .5) * .02;
  bent = normalize(bent);

  // The glaze thins out over the lip and gathers in the grooves.
  float lip = exp(-pow((ring - LIP - 7.) / 4.5, 2.));
  float pool = .5 + .5 * sin(groove + 1.);
  vec3 base = mix(dip, glaze, upper);
  base *= 1. - .035 * pool * deep * fade;
  float cloud = noise(vec2(cos(a), sin(a)) * 2.2 + local.y * 3.);
  base = mix(base, base * base / max(max(base.r, max(base.g, base.b)), .05), .08 * cloud * cloud);
  base = mix(base, dip, .35 * exp(-max(off, 0.) / .012) * upper);
  float cells = 84.;
  vec2 grid = vec2(fract(a / TURN) * cells, v * spot.w / .062);
  vec2 scale = vec2(TURN * r / cells, .062 / max(stretch, .35));
  float dots = specks(grid, scale, .0085, .24, px);
  dots = max(dots, .7 * specks(fract(grid / vec2(cells, 1.)) * vec2(cells * 2., 2.) + vec2(0, floor(grid.y) * 2.), scale * .5, .0042, .3, px));
  dots *= mix(1., smoothstep(.12, .3, r), inner);
  base = mix(base, spice, dots * cut.z);
  float grit = noise(vec2(fract(a / TURN) * 250., local.y * 260.));
  vec3 raw = clay * (.86 + .22 * grit);
  base = mix(base, mix(clay, base, .35), lip * .75);
  base = mix(raw, base, coat);

  // What gets in through the opening, and what the belly hides from the foot.
  vec3 open = vec3(1);
  float mouth = shapes[self * STEPS + STEPS - 1];
  float down = max(spot.w - local.y, 0.);
  for (int i = 0; i < 3; i++) {
    vec3 way = normalize(lamps[i] - at);
    if (inner > 0.) {
      float t = down / max(way.y, .05);
      float past = length(local.xz + way.xz * t) - mouth;
      float soft = .06 + t * .22;
      open[i] = mix(1., way.y > 0. ? 1. - smoothstep(-soft, soft, past) : 0., inner);
    }
    if (inner < 1.) {
      float free = 1.;
      for (int j = 1; j < 5; j++) {
        float t = float(j * j) * .04;
        vec3 q = local + way * t;
        float gap = length(q.xz) - radiusAt(self, q.y / spot.w);
        free = min(free, q.y > spot.w ? 1. : smoothstep(-t * .4 - .01, .0, gap));
      }
      open[i] *= mix(free, 1., inner);
    }
  }

  vec3 bounce;
  float room = crowded(at, n, self, bounce);
  float hole = mouth * mouth / (mouth * mouth + down * down * 1.4);
  room *= mix(1. - .5 * exp(-local.y / .1), .12 + .88 * hole, inner);
  vec3 direct = lampLight(at, normalize(mix(n, bent, .6)), open);
  float above = .5 + .5 * n.y;
  vec3 air = mix(rising(), airs[1], above) * room;
  air += bounce * mix(.35, .12, inner) * airs[1].g;
  // Light that hits the same color twice gets richer, not grayer.
  air += base * (1. - hole) * .5 * inner * (direct + airs[1] * .5);
  vec3 light = settle((direct + air) * 1.3) * 1.04;
  float dim = 1. - clamp(dot(light, vec3(.33)), 0., 1.);
  vec3 rich = base * mix(vec3(1), base / max(max(base.r, max(base.g, base.b)), .02), .5 * dim * dim);
  vec3 c = rich * light;

  // The clear coat on top of it all.
  // Never quite edge on, because single pixels would flash along the outline.
  float facing = clamp(dot(-look, bent), .16, 1.);
  float sheen = (.045 + .955 * pow(1. - facing, 5.)) * mix(.12, 1., coat) * (1. - .35 * lip);
  // A flat bottom would show one lamp as a single white field.
  sheen *= 1. - .75 * inner * smoothstep(.8, 1., n.y);
  vec3 d = reflect(look, bent);
  // Towards the outline a pixel sees more and more of the room at once.
  float pixel = 2. * dot(at - eye, view[2]) / (lens.y * size.y);
  float turning = max(length(fwidth(bent)) * .7, 1.2 * pixel / (max(r, .04) * facing));
  float blur = .035 + min(turning, .3) + .5 * (1. - coat);
  vec3 image = mirrored(at, d, blur, self);
  if (inner > 0.) {
    float t = down / max(d.y, .02);
    float past = length(local.xz + d.xz * t) - mouth;
    float free = d.y > 0. ? 1. - smoothstep(-.05, .05, past) : 0.;
    image = mix(image, mix(c * .8, image, free), inner);
  }
  float low = 1. - .7 * exp(-local.y / .06) * (1. - inner);
  c = c * (1. - sheen) + image * sheen * low;
  color = vec4(developed(c, gl_FragCoord.xy), 1);
}`,
})

/** Wheel and pedestals: smooth, satin and calm, so the glazes can shine. */
export const plain = createProgram({
  vertex: TURNING,
  fragment: `${LAB}${COMMON}
uniform vec3 paint;
uniform vec3 shade;     // the same color where no light comes
uniform float grooves;
void main() {
  vec3 n = normalize(normal), look = normalize(at - eye);
  vec3 local = at - vec3(spot.x, spot.z, spot.y);
  float px = min(length(fwidth(at)) * .6, .02);
  float r = length(local.xz);
  float a = atan(local.z, local.x) - turn;
  float level = smoothstep(.9, 1., n.y);
  vec3 outward = vec3(local.x, 0, local.z) / max(r, 1e-3);
  float fade = clamp(1.7 - px * 60., 0., 1.);
  vec3 bent = normalize(n + outward * cos(r * 120.) * .05 * grooves * level * fade);

  // Two holes for the pins that hold a board, as on every real wheel.
  vec2 pin = abs(vec2(cos(a), sin(a)) * r) - vec2(.8, 0);
  float hole = (1. - smoothstep(-px, px, length(pin) - .024)) * grooves * level;

  vec3 bounce;
  float open = crowded(at, n, self, bounce);
  if (n.y < .9) open *= 1. - .55 * exp(-local.y / .12);
  vec3 direct = lampLight(at, n, vec3(1));
  vec3 air = mix(rising(), airs[1], .5 + .5 * n.y) * open;
  vec3 light = settle(direct + air) * mix(1., open, .4);
  float lit = clamp(dot(light, vec3(.3, .5, .2)), 0., 1.);
  float ridge = grooves * level * fade * smoothstep(-.2, 1., cos(r * 120.));
  vec3 c = fromLab(mix(toLab(shade), toLab(paint), lit * (1. - .16 * ridge)));
  c = mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c));
  c *= mix(vec3(1), light / max(lit, .01), .5);
  c += bounce * (.25 + .5 * lit) * .22 * (.3 + c);

  // Never quite edge on, because single pixels would flash along the outline.
  float facing = clamp(dot(-look, bent), .16, 1.);
  float metal = grooves;
  float sheen = .04 + .4 * pow(1. - facing, 5.);
  vec3 image = mirrored(at, reflect(look, n), .13, self);
  if (metal > 0.) {
    // Fine rings throw the light outward and inward, which gives the bright fans.
    vec3 fan = vec3(0);
    for (float k = -3.; k < 4.; k++) {
      vec3 d = reflect(look, normalize(n + outward * k * .13));
      for (int i = 0; i < 3; i++) fan += lampSeen(at, d, .1, i) * exp(-k * k * .16) * .2;
    }
    image = mix(image, image * .8 + fan * min(open * 1.4, 1.) * .8, metal);
  }
  c = mix(mix(c, image, sheen), image * (c * .8 + .2), metal * .7);
  c *= 1. - .85 * hole;
  color = vec4(developed(c, gl_FragCoord.xy), 1);
}`,
})
