import { LAB, NOISE, createProgram } from "../gl"
import { ASPECT, MOTION } from "./motion"

/** From places in the print to places on the stage. */
const CAMERA = `
uniform vec2 size;
uniform vec4 camera;  // center, pixels per height of the print, stretch
vec4 place(vec2 p) {
  vec2 pixel = (p - camera.xy) * camera.z * vec2(camera.w, 1);
  return vec4(pixel / size * vec2(2, -2), 0, 1);
}`

/** Paper, wood and ink, the same for everything that gets printed. */
const PRINTING = `${LAB}${NOISE}
uniform vec4 camera;
uniform float night;
uniform float pressed[7];  // seconds since each plate came down, negative before
uniform vec2 slips[7];     // how far each plate still is from its place
uniform vec3 inks[13];     // OKLab
uniform sampler2D blues;
uniform sampler2D colors;
uniform sampler2D layers;
uniform sampler2D paper;
out vec4 color;

const vec2 WHOLE = vec2(${ASPECT}, 1);
#define PAPER inks[0]
#define FIBER inks[1]
#define FOAM inks[2]
#define KEY inks[3]
#define OUTLINE inks[4]
#define LIGHT inks[5]
#define BODY inks[6]
#define DEEP inks[7]
#define SKY inks[8]
#define GLOW inks[9]
#define BOAT inks[10]
#define SEAL inks[11]
#define CLOUD inks[12]

// What the sheet and the wood are like at one spot. It never moves with the sea.
vec3 touch;
float cloudy;
vec2 whereabouts;
void feel(vec2 page) {
  whereabouts = page;
  touch = texture(paper, page).rgb;
  touch.r = max(touch.r, texture(paper, page.yx * vec2(-.71, .71) + .37).r);
  cloudy = noise(page * 9.) * .6 + noise(page * 31.) * .4;
}

vec3 sheet() {
  vec3 c = PAPER;
  c.x += (cloudy - .5) * .022 + (touch.b - .3) * .012;
  return mix(c, FIBER, touch.r * mix(.55, .36, night));
}

// How much ink a plate leaves here. A fresh plate spreads a little and then dries.
float take(float value, int plate) {
  float age = pressed[plate];
  if (age < 0.) return 0.;
  float wet = exp(-age * 5.);
  float crisp = max(1., 2.6 * camera.z / 1373.);
  // Only edges give way, bare paper and full ink stay what they are.
  float soft = 4. * value * (1. - value);
  float edge = value + soft * (wet * .3 + (touch.b - .3) * .12);
  // The hand rubs the sheet from one side to the other, along the grain.
  float way = whereabouts.x / WHOLE.x;
  if (plate % 2 == 1) way = 1. - way;
  float reached = smoothstep(0., .22, age * 4.6 - way - touch.g * .30 - cloudy * .22);
  return clamp((edge - .5) * crisp + .5, 0., 1.) * reached;
}

// Lays ink on top of what is there. The grain of the block shows in large areas.
void lay(inout vec3 c, vec3 ink, float amount, float grain, int plate) {
  float wet = exp(-max(pressed[plate], 0.) * 2.5);
  float thin = grain * (touch.g * .75 + touch.b * .55 + cloudy * .35);
  ink.x -= wet * .05;
  c = mix(c, ink, amount * (1. - thin * (1. - wet * .5)));
}

vec3 finish(vec3 c) {
  // The strands lie on top of thin ink and catch the light. On white they cast a shadow.
  float relief = mix(1., -1.3, smoothstep(.90, .97, c.x));
  c.x += (touch.r * .027 * relief - touch.b * .03) * mix(1., .7, night);
  return fromLab(c);
}
`

/** The empty sheet, the sky with its gradients by hand, and the title. */
export const ground = createProgram({
  fragment: `${PRINTING}
in vec2 at;
uniform vec2 size;
uniform float edge;  // where the sheet begins on the stage, for the one that slides in

float inside(vec2 p, vec2 low, vec2 high) {
  vec2 d = min(p - low, high - p);
  return min(d.x, d.y);
}

void main() {
  vec2 page = camera.xy + (at - size * .5 - vec2(edge, 0)) / camera.z / vec2(camera.w, 1);
  if (edge > 0.) {
    // Torn by hand, with a soft shadow on the print below.
    float torn = (noise(vec2(at.y / size.y * 42., 3.)) + noise(vec2(at.y / size.y * 190., 7.)) * .4) * .012;
    float reach = (at.x - edge) / camera.z + .05 - torn;
    if (reach < 0.) {
      color = vec4(0, 0, 0, .5 * exp(reach * 22.));
      return;
    }
    feel(page);
    vec3 c = sheet();
    c.x += mix(.03, .14, night) * smoothstep(.010, 0., reach);
    color = vec4(finish(c), 1);
    return;
  }
  feel(page);
  vec3 c = sheet();
  float rough = (touch.b - .3) * .0012 + (cloudy - .5) * .001;
  vec2 p = page + slips[4];
  float frame = inside(p, vec2(0), WHOLE) + rough;
  float pixel = 1. / camera.z;
  if (pressed[4] >= 0.) {
    float cloud = clamp((texture(colors, p / WHOLE).b - .5) * max(1., 2.6 * camera.z / 1373.) + .5, 0., 1.);
    float horizon = smoothstep(.40, .76, p.y + (cloudy - .5) * .05 + touch.g * .02);
    float top = smoothstep(.30, -.04, p.y + (cloudy - .5) * .04);
    float ink = take(1., 4) * smoothstep(0., pixel, frame);
    lay(c, SKY, ink, .35, 4);
    lay(c, CLOUD, ink * cloud * (.32 + top * .4), .55, 4);
    lay(c, GLOW, ink * horizon * horizon * mix(.95, .8, night), .55, 4);
  }
  // Foam lights up the night around it.
  if (night > .5 && pressed[6] > 0.) {
    vec2 q = page / WHOLE;
    float halo = textureLod(layers, q, 5.).r * step(q.x, .62) + textureLod(layers, q + vec2(.02, .01), 6.).r * step(q.x, .62) * .8;
    c = mix(c, mix(FOAM, GLOW, .45), clamp(halo * .20, 0., .5) * smoothstep(0., pixel, frame) * smoothstep(0., .5, pressed[6]) * smoothstep(.66, .52, q.x));
  }
  if (page.x < .16 && page.y < .34 && page.y > .04) {
    float title = take(texture(colors, (page + slips[5]) / WHOLE).g, 5);
    lay(c, SEAL, title, .2, 5);
    lay(c, mix(OUTLINE, KEY, title), take(texture(blues, (page + slips[0]) / WHOLE).r, 0), .1, 0);
  }
  float line = abs(inside(page + slips[0], vec2(0), WHOLE)) + rough;
  lay(c, OUTLINE, smoothstep(.0022 + pixel, .0022, line) * step(0., pressed[0]), .2, 0);
  color = vec4(finish(c), 1);
}`,
})

/** One layer of the picture, on a fine net that the sea can move. */
export const layer = createProgram({
  vertex: `${CAMERA}${MOTION}
uniform int depth;
uniform vec4 bounds;
uniform vec2 cells;
out vec2 spot;
out vec2 page;
void main() {
  int cell = gl_VertexID / 6, columns = int(cells.x);
  int corner = gl_VertexID % 6;
  ivec2 step = ivec2(corner == 1 || corner == 2 || corner == 4, corner == 2 || corner == 4 || corner == 5);
  vec2 share = vec2(ivec2(cell % columns, cell / columns) + step) / cells;
  spot = mix(bounds.xy, bounds.zw, share);
  page = spot + move(depth, spot);
  gl_Position = place(page);
}`,
  fragment: `${PRINTING}
uniform highp int depth;
in vec2 spot;
in vec2 page;

void main() {
  vec2 uv = spot / WHOLE;
  vec3 where = texture(layers, uv).rgb;
  // A strip where the boat in the middle lies, because it shares its channel.
  bool low = uv.x > .4 && uv.y > min(.74 + (uv.x - .4) * .4, .83);
  float mine = depth == 0 || depth == 5 ? where.b : depth == 3 ? where.g : where.r;
  if (depth == 2 && low || depth == 4 && !low) discard;
  if (depth == 5 && uv.x < .8 && uv.y < .85) discard;
  float alpha = clamp((mine - .5) * max(1., 1.6 * camera.z / 686.) + .5, 0., 1.);
  if (alpha < .01) discard;
  // Behind something that has moved away there is plain ink.
  float hidden = depth == 0 ? max(where.g, where.r)
    : depth == 3 ? (low ? where.r : 0.)
    : depth == 4 ? where.b : depth == 5 ? 0. : where.g;
  hidden = step(.5, hidden);
  // At the left border foam runs into foam, without a line in between.
  if (depth == 2 && uv.x < .026) hidden = 0.;

  feel(page);
  vec3 c = sheet();
  // Thin lines stay thin on a large stage and stay visible on a small one.
  float fine = mix(-.05, .10, smoothstep(300., 1000., camera.z));
  float key = take(texture(blues, uv + slips[0]).r - fine, 0) * (1. - hidden);
  float deep = take(max(texture(blues, uv + slips[3]).g, hidden), 3);
  float body = take(max(texture(blues, uv + slips[2]).b, hidden), 2);
  float light = take(texture(colors, uv + slips[1]).r, 1) * (1. - hidden);
  float boat = take(texture(colors, uv + slips[5]).g, 5) * (1. - hidden);
  // Where the front water has sunk, pale water comes to light behind it.
  bool below = depth == 3 && where.b > .5 && (uv.x > .72 || uv.y > .82);
  if (below) {
    key = deep = body = boat = 0.;
    light = take(1., 1);
  }
  if (depth == 1 && hidden > .5) { boat = take(1., 5); deep = body = 0.; }

  // White from crushed shells is never quite even.
  float milky = smoothstep(.35, .8, noise(page * vec2(2.2, 4.6) + 5.)) * .16 + touch.g * .07;
  lay(c, mix(FOAM, LIGHT, milky), take(1., 6), mix(.16, .08, night), 6);
  lay(c, LIGHT, light, .3, 1);
  lay(c, BODY, body, .28, 2);
  lay(c, DEEP, deep, .30, 3);
  lay(c, BOAT, boat, .3, 5);
  float covered = max(max(take(1., 6), light), max(body, boat));
  lay(c, mix(OUTLINE, KEY, covered), key, .12, 0);
  color = vec4(finish(c), 1) * alpha;
}`,
})

/** Foam that has come off: every drop is a small quad on its way down. */
export const spray = createProgram({
  vertex: `${CAMERA}${NOISE}${MOTION}
uniform float flow;
out vec2 corner;
out vec2 page;
out float radius;
flat out float seed;
void main() {
  float id = float(gl_InstanceID);
  seed = hash(vec2(id, 1.7));
  float a = hash(vec2(id, 5.1)), b = hash(vec2(id, 9.3)), c = hash(vec2(id, 13.9));
  float life = 2.6 + b * 1.8;
  float turnOf = flow / life + a;
  float age = fract(turnOf);
  float round = floor(turnOf);
  float d = hash(vec2(id, 21. + round)), e = hash(vec2(id, 37. + round));
  vec2 root = tips[gl_InstanceID % CLAWS];
  // A drop follows its claw until it has let go.
  vec2 from = root + move(2, root) * smoothstep(.35, 0., age) + (vec2(d, e) - .5) * vec2(.10, .06);
  float t = age * life;
  vec2 speed = vec2(mix(-.03, .115, d * d), mix(-.05, .03, e));
  page = from + speed * t + vec2(0, .5 * .062) * t * t;
  float large = pow(c, 5.);
  radius = mix(.0017, .0072, large) * smoothstep(0., .08, age) * smoothstep(1., .82, age);
  corner = vec2[6](vec2(-1), vec2(1, -1), vec2(-1, 1), vec2(-1, 1), vec2(1, -1), vec2(1))[gl_VertexID % 6] * 1.5;
  gl_Position = place(page + corner * radius);
}`,
  fragment: `${PRINTING}
in vec2 corner;
in vec2 page;
in float radius;
flat in float seed;
void main() {
  // Cut with a knife, so no drop is quite round.
  float angle = atan(corner.y, corner.x);
  float shape = 1. + .10 * sin(angle * 2. + seed * 40.) + .04 * sin(angle * 5. + seed * 90.);
  float away = (shape - length(corner)) * radius * camera.z;
  float body = clamp(away + .5, 0., 1.);
  float rim = radius * camera.z > 3.4 ? clamp(1.7 * camera.z / 1080. - away + .5, 0., 1.) : 0.;
  feel(page + corner * radius);
  float there = body * max(take(1., 6), take(1., 4));
  color = vec4(finish(mix(FOAM, KEY, rim * .85)), 1) * there;
}`,
})
