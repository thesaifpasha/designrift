/** The print is this wide when it is 1 high. */
export const ASPECT = 1.4919

/** Places in the print, measured on a picture of it that is 1568 wide. */
const at = (x: number, y: number) =>
  `vec2(${((x - 2.4) / 1047.5).toFixed(4)}, ${((y - 1.6) / 1047.5).toFixed(4)})`

/** Where each claw of foam bends, and where it ends. */
const CLAWS = [
  [753, 175, 774, 190],
  [767, 214, 784, 234],
  [865, 271, 885, 287],
  [897, 328, 924, 356],
  [885, 395, 908, 421],
  [865, 435, 881, 458],
  [849, 433, 845, 460],
  [837, 429, 820, 442],
  [877, 403, 873, 423],
  [761, 393, 763, 419],
  [747, 391, 725, 409],
  [792, 377, 794, 397],
  [719, 360, 717, 381],
  [690, 356, 674, 370],
]

const list = (points: string[]) =>
  `vec2[${points.length}](${points.join(", ")})`

/**
 * GLSL: how far every spot of a layer has moved. Each layer is a sheet of its own, and
 * things made of wood move in one piece, so nothing ever stretches like rubber.
 */
export const MOTION = `
const int CLAWS = ${CLAWS.length};
const vec2 roots[CLAWS] = ${list(CLAWS.map(([x, y]) => at(x, y)))};
const vec2 tips[CLAWS] = ${list(CLAWS.map(([, , x, y]) => at(x, y)))};
uniform float sea;    // seconds since the sea woke up
uniform float swell;  // how strongly it moves, from 0 to 1

vec2 turn(vec2 p, vec2 pivot, float angle) {
  vec2 q = p - pivot;
  return q * cos(angle) + vec2(-q.y, q.x) * sin(angle) - q;
}

// The wave draws back slowly and then falls forward.
float lean() {
  return sin(sea * 2.1 - .9 + .55 * sin(sea * 2.1 - .9)) + .62;
}

vec2 moveWave(vec2 p) {
  float height = clamp((.74 - p.y) / .66, 0., 1.);
  float reach = smoothstep(.05, .85, p.x);
  float push = lean();
  vec2 d = vec2(.026 * push, .007 * push) * height * height * reach;
  d.y -= .010 * sin(sea * 2.1 + 2.4 - p.x * 2.) * smoothstep(0., .3, p.x) * smoothstep(0., .4, height);
  // The whole crest rolls over around the inside of the curl.
  float crest = smoothstep(.60, .84, p.x) * smoothstep(.62, .40, p.y);
  d += turn(p, ${at(690, 250)}, .085 * sin(sea * 2.1 - 1.5) * crest);
  // Small ripples run up the face and out into the foam.
  float along = dot(p, vec2(24., -31.)) - sea * 5.;
  d += vec2(.0022, -.0022) * sin(along) * smoothstep(0., .1, p.x);
  for (int i = 0; i < CLAWS; i++) {
    vec2 root = roots[i], tip = tips[i];
    float size = length(tip - root) * 1.35;
    float near = smoothstep(size, size * .35, length(p - mix(root, tip, .75)));
    float side = i > 9 ? -1. : 1.;
    d += turn(p, root, side * near * (.10 + .42 * sin(sea * 3.4 - float(i) * .75)));
  }
  return d;
}

// The water in the middle: its two crests rise and fall one after the other.
vec2 moveWater(vec2 p) {
  float peak = exp(-pow((p.x - .53) / .24, 2.));
  float swellRight = smoothstep(.75, 1.35, p.x);
  float y = -.016 * peak * (sin(sea * 2.1 + .4) + .5);
  y += -.017 * swellRight * sin(sea * 1.9 - 1.1);
  y += .0035 * sin(p.x * 13. - sea * 3.);
  float x = .006 * sin(sea * 2.1 - .5 - p.y * 4.) * (peak + swellRight * .6);
  return vec2(x, y) * mix(1., .35, smoothstep(.75, 1., p.y));
}

// The water in front goes along and swells on top of that. It only ever rises, so
// nothing opens up behind it.
vec2 moveFront(vec2 p) {
  float rise = .5 + .5 * sin(sea * 1.7 + .2);
  return moveWater(p) - vec2(.004, .024) * rise;
}

// A boat follows the water under its bow and under its stern, and rocks a little more.
vec2 ride(vec2 p, vec2 bow, vec2 stern, float angle) {
  vec2 keel = stern - bow;
  float along = dot(p - bow, keel) / dot(keel, keel);
  return mix(moveWater(bow), moveWater(stern), along) + turn(p, (bow + stern) * .5, angle);
}

vec2 move(int layer, vec2 p) {
  vec2 d = vec2(0);
  if (layer == 1) d = ride(p, ${at(930, 785)}, ${at(1400, 590)}, .010 * sin(sea * 1.9 - .4));
  if (layer == 2) {
    vec2 seat = ${at(250, 690)};
    d = moveWave(p);
    vec2 stiff = moveWave(seat) + vec2(0, -.010 * sin(sea * 2.1)) + turn(p, seat, .022 * sin(sea * 2.1 + .8));
    vec2 q = turn(p, seat, -.55) + p - seat;
    float wood = smoothstep(1.35, .8, length(q / vec2(.24, .075)));
    d = mix(d, stiff, wood);
  }
  if (layer == 3) d = moveWater(p);
  if (layer == 4) d = ride(p, ${at(690, 880)}, ${at(1230, 950)}, .018 * sin(sea * 2.1 - .2)) + vec2(0, -.006 * sin(sea * 2.1));
  if (layer == 5) d = moveFront(p);
  // The border of the print stays where it is.
  vec2 rim = smoothstep(vec2(0), vec2(.09, .06), min(p, vec2(${ASPECT}, 1) - p));
  return d * swell * rim;
}
`
