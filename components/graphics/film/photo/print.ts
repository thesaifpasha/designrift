import { LAB, NOISE } from "../gl"

/** How many pairs of inks the panels take turns with. */
export const PAIRS = 8

/**
 * A sheet of 4 by 4 panels, printed with a flat field, a second ink and a dark key.
 * The dots belong to the stage and not to the panels, so they stay as large as they
 * are and never move, whatever the camera does.
 */
export const PRINT = `${LAB}${NOISE}
in vec2 at;
uniform vec2 size;
uniform float time;
uniform vec3 camera; // the panels in view: left, top, how many across
uniform float photo; // counts up, twelve in a second
uniform vec3 fields[${PAIRS}];
uniform vec3 seconds[${PAIRS}];
uniform vec3 paper;
uniform vec3 key;
uniform vec3 pale; // breeches
uniform float dark;
uniform sampler2D gallop;
out vec4 color;

const vec2 ATLAS = vec2(2560, 2512), TILE = vec2(640, 432), CLOTH = vec2(160, 176);
// Of one photograph, in shares: the ground, and where the jockey has his window.
const float GROUND = .957;
const vec4 WINDOW = vec4(.3385, .037, .3333, .5432);
// When a wave of new colors starts at the upper left, and how long one panel takes.
const float WAVES[4] = float[4](.8, 2.95, 4.95, 6.1);
const float WIPE = .42;

/** Enlarged edges come out round, and not made of little steps. */
float soft(vec2 p, float lod) {
  if (lod > 0.) return textureLod(gallop, p / ATLAS, lod).r;
  vec2 q = p - .5, i = floor(q), f = q - i, g = 1. - f;
  vec2 a = g * g * g / 6., d = f * f * f / 6.;
  vec2 b = 2. / 3. - f * f + 3. * d, c = 1. - a - b - d;
  vec2 low = (i - .5 + b / (a + b)) / ATLAS, high = (i + 1.5 + d / (c + d)) / ATLAS;
  vec2 share = c + d;
  return mix(
    mix(textureLod(gallop, low, 0.).r, textureLod(gallop, vec2(high.x, low.y), 0.).r, share.x),
    mix(textureLod(gallop, vec2(low.x, high.y), 0.).r, textureLod(gallop, high, 0.).r, share.x),
    share.y);
}

/** The figure without its tones, sharp at any size. */
float outline(vec2 q, float index, float lod) {
  vec2 rim = vec2(1.5 * exp2(max(0., lod)));
  if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return 0.;
  vec2 p = clamp(q * TILE, rim, TILE - rim);
  return soft(p + TILE * vec2(mod(index, 4.), floor(index / 4.)), lod);
}

/** Light and shadow on it, at half the size. */
float tones(vec2 q, float index, float lod) {
  vec2 p = clamp(q, .02, .98) * TILE * .5;
  return soft(p + TILE * vec2(mod(index, 8.) * .5, 4. + floor(index / 8.) * .5), lod - 1.);
}

float cloth(vec2 q, float index, float row, float lod) {
  vec2 p = (q - WINDOW.xy) / WINDOW.zw;
  if (p.x < .02 || p.y < .02 || p.x > .98 || p.y > .98) return 0.;
  return soft(p * CLOTH + vec2(index * CLOTH.x, TILE.y * 5. + row * CLOTH.y), lod - 1.);
}

/** Round dots that grow with the share of ink and melt together. */
float dots(vec2 p, float angle, float cell, float ink) {
  float s = sin(angle), c = cos(angle);
  vec2 turned = mat2(c, s, -s, c) * p * 6.2831853 / cell;
  float hill = .5 + .25 * (cos(turned.x) + cos(turned.y));
  float edge = 1.15 / cell;
  return smoothstep(-edge, edge, hill - 1. + mix(-edge, 1. + edge, ink));
}

/** Dust that comes around again after 32 steps, which is one round of the film. */
float streaks(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  float left = mod(i.x, 32.), right = mod(i.x + 1., 32.);
  return mix(mix(hash(vec2(left, i.y)), hash(vec2(right, i.y)), f.x),
    mix(hash(vec2(left, i.y + 1.)), hash(vec2(right, i.y + 1.)), f.x), f.y);
}

float inside(vec2 p, vec2 low, vec2 high) {
  vec2 d = min(p - low, high - p);
  return clamp(min(d.x, d.y) + .5, 0., 1.);
}

void main() {
  float less = min(size.x, size.y);
  float cell = max(4.2, less * .0125);
  float shift = max(.7, less * .0026);
  vec2 board = camera.xy + at / size * camera.z;
  vec2 panel = clamp(floor(board), 0., 3.);
  vec2 whole = size / camera.z;
  vec2 p = (board - panel) * whole;
  float unit = min(whole.x, whole.y);

  // Rough fibers eat into every edge a little.
  float fiber = fbm(at * 1.4 * max(1., 700. / less)) - .5;
  vec2 rough = vec2(fiber, noise(at * .37) - .5) * less * .0016;

  // The colors arrive with the squeegee, from left to right.
  float turns = 0.;
  for (int i = 0; i < 4; i++) {
    float pull = (time - WAVES[i] - (panel.x + panel.y) * .11) / WIPE;
    pull = clamp(pull, 0., 1.);
    pull = pull * pull * (3. - 2. * pull);
    turns += step(p.x + rough.x * 3., pull * (whole.x + 2.) - 1.);
  }
  int pair = int(mod(panel.x * 3. + panel.y * 5. + turns * 2., ${PAIRS}.));
  vec3 field = fields[pair], second = seconds[pair];
  // By day the inks are clear and add up. By night they cover black paper.
  vec3 both = field * mix(mix(second, vec3(.45), .55), vec3(.5), dark);

  // Every ink has its own small mistake.
  vec2 slip = vec2(hash(panel + 3.1), hash(panel + 7.7)) - .5;
  vec2 pSecond = p + (vec2(-1., .75) + slip * .7) * shift + rough;
  vec2 pKey = p + (vec2(.85, -.5) - slip * .6) * shift + rough * .6;
  vec2 pField = p + rough;

  // Where the horse runs.
  float wide = min(whole.y * .87 * TILE.x / TILE.y, whole.x * 1.04);
  vec2 frame = vec2(wide, wide * TILE.y / TILE.x);
  float spare = whole.y - frame.y * .93;
  float ground = whole.y - max(whole.y * .115, spare * .3);
  vec2 corner = vec2((whole.x - wide) * .5, ground - frame.y * GROUND);
  float lod = log2(TILE.x / wide);
  float index = mod(photo + panel.x + panel.y * 4., 16.);

  float crisp = clamp(.2 * TILE.x / wide, .04, .4);
  float figure = smoothstep(.5 - crisp, .5 + crisp, outline((pKey - corner) / frame, index, lod));
  float shape = smoothstep(.5 - crisp, .5 + crisp, outline((pSecond - corner) / frame, index, lod));
  float breeches = smoothstep(.5 - crisp, .5 + crisp, cloth((pSecond - corner) / frame, index, 0., lod));
  float silk = smoothstep(.5 - crisp, .5 + crisp, cloth((pKey - corner) / frame, index, 1., lod));
  float legs = smoothstep(.5 - crisp, .5 + crisp, cloth((pKey - corner) / frame, index, 0., lod));

  // The sun: bare paper with dots that get heavier towards the horizon.
  // A tall sheet has room for a larger one, and for a sky.
  float tall = smoothstep(.25, .5, spare / whole.y);
  float radius = mix(frame.y * .43, whole.x * .46, tall);
  vec2 middle = vec2(whole.x * .5, ground - frame.y * .5 - (radius - frame.y * .43) * 1.7);
  float sun = clamp(radius - length(pField - middle) + .5, 0., 1.);
  float height = (pSecond.y - middle.y) / radius;
  float disc = clamp(radius - length(pSecond - middle) + .5, 0., 1.);
  float weight = dark > .5 ? 1.05 - height * .55 : .36 + height * .5;
  float glow = dots(at, .2618, cell * 1.5, clamp(weight, 0., 1.)) * disc;
  glow = max(glow, dots(at, .2618, cell * 1.5, (.55 - p.y / ground * 1.3) * tall) * (1. - sun));

  float gap = max(1., unit * .02);
  float sheet = inside(pField, vec2(gap), whole - gap);
  float sheetSecond = inside(pSecond, vec2(gap), whole - gap);
  float land = clamp(pSecond.y - ground + .5, 0., 1.) * sheetSecond;
  float above = clamp(ground - pField.y + .5, 0., 1.);
  // The track rushes by.
  float rush = streaks(vec2(p.x / whole.x * 2.2 + photo / 3. + panel.y * 9., (p.y - ground) / cell / 2.2));
  float dust = dots(at, 1.309, cell, smoothstep(.55, 1., rush) * .7) * clamp((p.y - ground) / unit * 40., 0., 1.);

  float inkField = sheet * (1. - sun * above);
  float inkSecond = max(max(glow * above * sheetSecond, land * (1. - dust)), shape * sheetSecond);
  inkSecond *= 1. - breeches;
  // The silk needs the color that the sun or moon behind it does not have.
  float shirt = silk * max(dark, step(.86, toLab(second).x));
  inkSecond *= 1. - shirt;
  inkField = max(inkField * (1. - shape * (1. - land)), shirt);

  // Light on the coat stays open, everything else is solid.
  float light = tones((pKey - corner) / frame, index, lod);
  float ink = 1. - smoothstep(.1, .95, light) * mix(1.05, .6, clamp(lod, 0., 1.));
  ink = mix(ink, .62 - light * 1.3, silk);
  ink = mix(ink, .42 - light * .5, legs);
  float inkKey = dots(at, .7854, cell, clamp(ink, 0., 1.)) * figure;

  // A squeegee never lays the ink down quite evenly.
  float worn = smoothstep(.24, .42, fiber) * .5 + fiber * .16;
  inkField *= 1. - clamp(worn, 0., 1.);
  inkSecond *= 1. - clamp(worn * .8, 0., 1.);
  inkKey *= 1. - clamp(worn * .5, 0., 1.);

  vec3 c = toLab(paper);
  c.x += fiber * mix(.09, .05, dark) - mix(.012, 0., dark);
  c = mix(c, toLab(pale), breeches * dark);
  c = mix(c, toLab(field), inkField);
  c = mix(c, toLab(inkField > .5 ? both : second), inkSecond);
  c = mix(c, toLab(key), inkKey);
  color = vec4(fromLab(c), 1);
}`
