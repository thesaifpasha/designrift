import { STEPS } from "./shapes"

/** How many things stand in the studio, and from which one on they are only stands. */
export const COUNT = 8
export const FIRST_STAND = 5

/**
 * GLSL: a photo studio with three softboxes. Everything in it is turned on a wheel,
 * so its silhouette is enough to know where shadows and mirror images fall.
 */
export const STUDIO = `
const int COUNT = ${COUNT};
const int STEPS = ${STEPS};
uniform vec4 spots[COUNT];        // across, deep, height of its foot, own height
uniform float shapes[COUNT * STEPS];
uniform vec4 tints[COUNT];        // color, largest radius
uniform vec4 unders[COUNT];       // color of its lower part, and where that ends
uniform vec3 lamps[3];
uniform vec3 lampSides[3];        // half its width
uniform vec3 lampUps[3];          // half its height
uniform vec3 glows[3];
uniform vec3 airs[2];             // light from below and from above
uniform vec3 grounds[3];          // the backdrop in light, in shade, and behind the subject
uniform vec3 eye;

float radiusAt(int i, float v) {
  float along = clamp(v, 0., 1.) * float(STEPS - 1);
  int k = int(min(along, float(STEPS - 2)));
  return mix(shapes[i * STEPS + k], shapes[i * STEPS + k + 1], along - float(k));
}

// The part of a lamp from -1 to 1 that lies left of x, with soft ends.
float covered(float x) {
  x = clamp(x, -1., 1.);
  return x * (.75 - .25 * x * x);
}

/** How much of a lamp can be seen from p. Looks at it in rows, which gives real penumbras. */
float shadow(vec3 p, int lamp, int self, int rows) {
  vec3 way = lamps[lamp] - p;
  float away = length(way.xz);
  vec2 ahead = way.xz / away;
  float wide = length(lampSides[lamp]) / away;
  float tall = length(lampUps[lamp]) / away;
  float light = 1.;
  for (int i = 0; i < COUNT; i++) {
    if (i == self) continue;
    vec4 spot = spots[i];
    vec2 to = spot.xy - p.xz;
    float deep = dot(to, ahead);
    if (deep <= 0. || deep > away) continue;
    float side = dot(to, vec2(-ahead.y, ahead.x));
    float near = smoothstep(0., tints[i].w * .7, deep);
    // Wide and low things block where the ray enters them, not at their axis.
    float into = sqrt(max(tints[i].w * tints[i].w - side * side, 0.));
    deep = max(deep - .8 * into, 0.);
    float reach = deep * wide + .004;
    if (abs(side) > reach + tints[i].w) continue;
    float hidden = 0.;
    float blur = deep * tall * 2. / float(rows) / spot.w + .004;
    for (int j = 0; j < rows; j++) {
      float slope = way.y / away + tall * ((float(j) + .5) / float(rows) * 2. - 1.);
      float v = (p.y + deep * slope - spot.z) / spot.w;
      float inside = clamp((1. - v) / blur + .5, 0., 1.) * clamp(v / blur + .5, 0., 1.);
      // Little light passes under a belly, so the shadow starts right at the foot.
      float r = radiusAt(i, max(v, .3));
      hidden += inside * (covered((side + r) / reach) - covered((side - r) / reach));
    }
    light *= 1. - hidden / float(rows) * near;
  }
  return light;
}

vec3 edge(vec3 a, vec3 b) {
  float x = dot(a, b), y = abs(x);
  float v = (.8543985 + (.4965155 + .0145206 * y) * y) / (3.4175940 + (4.1616724 + y) * y);
  return cross(a, b) * (x > 0. ? v : .5 * inversesqrt(max(1. - x * x, 1e-7)) - v);
}

/** Light from a whole rectangle, not from a point. This makes the soft falloff. */
float reaching(vec3 p, vec3 n, int lamp) {
  vec3 c = lamps[lamp] - p, s = lampSides[lamp], u = lampUps[lamp];
  vec3 v0 = normalize(c - s - u), v1 = normalize(c + s - u);
  vec3 v2 = normalize(c + s + u), v3 = normalize(c - s + u);
  vec3 sum = edge(v0, v1) + edge(v1, v2) + edge(v2, v3) + edge(v3, v0);
  if (dot(sum, c) < 0.) sum = -sum;
  // A softbox is black behind, and its cloth hardly shines sideways.
  vec3 facing = normalize(cross(s, u));
  facing *= sign(dot(facing, lamps[lamp] - vec3(0, .8, 0)));
  float front = smoothstep(0., .7, dot(facing, normalize(c)));
  float size = length(sum);
  return front * max((size * size + dot(sum, n)) / (size + 1.), 0.);
}

/** Bright parts settle at exactly the color of the theme and never burn out. */
vec3 settle(vec3 light) { return light / pow(1. + light * light * light, vec3(1. / 3.)); }

/** Light that comes back from the paper has its color. */
vec3 rising() { return airs[0] * grounds[0] / max(grounds[0].r, max(grounds[0].g, grounds[0].b)); }

/** How much the neighbors close in on a point, and the color they throw at it. */
float crowded(vec3 p, vec3 n, int self, out vec3 bounce) {
  float open = 1.;
  bounce = vec3(0);
  for (int i = 0; i < COUNT; i++) {
    if (i == self) continue;
    vec4 spot = spots[i];
    vec2 to = spot.xy - p.xz;
    float away = length(to);
    float above = max(spot.z + spot.w - p.y, 0.);
    float v = (p.y - spot.z) / spot.w;
    float r = max(radiusAt(i, v), .82 * radiusAt(i, v + .3));
    float gap = max(away - r, 0.);
    float hidden = .5 * r / (r + gap) * above / (above + gap * 1.6 + .02);
    hidden *= clamp(.75 + .6 * dot(n.xz, to) / max(away, .01) , 0., 1.4);
    // Right where it stands, hardly any light gets in at all.
    float base = shapes[i * STEPS] + .02;
    hidden += .42 * exp(-max(away - base, 0.) / .05 - abs(p.y - spot.z) / .03);
    // Little light finds its way under a belly that hangs low.
    hidden += .62 * (1. - smoothstep(base, max(base, tints[i].w) * 1.12, away)) * step(p.y, spot.z + .01) / (1. + 1.6 * spot.w);
    hidden = min(hidden, .92);
    open *= 1. - hidden;
    bounce += mix(unders[i].rgb, tints[i].rgb, smoothstep(-.3, .3, v + .25 - unders[i].w)) * hidden;
  }
  return open;
}

/** A softbox as a mirror sees it: hot in the middle, with a soft frame. */
vec3 lampSeen(vec3 p, vec3 d, float blur, int lamp) {
  vec3 c = lamps[lamp] - p, s = lampSides[lamp], u = lampUps[lamp];
  vec3 facing = normalize(cross(s, u));
  float t = dot(c, facing) / dot(d, facing);
  if (t < 0.) return vec3(0);
  vec3 hit = d * t - c;
  vec2 at = abs(vec2(dot(hit, s) / dot(s, s), dot(hit, u) / dot(u, u)));
  vec2 soft = blur * t / vec2(length(s), length(u)) + .05;
  vec2 q = max(at - vec2(.86) , 0.);
  float far = length(q) - .14;
  float frame = max(soft.x, soft.y);
  float shape = 1. - smoothstep(-frame, frame, far);
  return glows[lamp] * shape * max(1.9 - .45 * dot(at, at), .6);
}

/** What a shiny surface at p shows when it is looked at from the other end of d. */
vec3 mirrored(vec3 p, vec3 d, float blur, int self) {
  float behind = 1. - smoothstep(-.7, .5, d.z);
  vec3 wall = mix(airs[1] * .35, mix(grounds[0], grounds[2], .5) * (self < 0 ? .9 : .5), behind);
  vec3 seen = wall;
  for (int i = 0; i < 3; i++) seen += lampSeen(p, d, blur, i) * (self < 0 ? .012 : 1.);
  float nearest = 1e3;
  if (d.y < 0.) {
    float t = -p.y / d.y;
    float dark = 1. - .6 * exp(-t * 2.5);
    seen = mix(seen, grounds[0] * dark * (self < 0 ? 1. : .45), smoothstep(0., .12 + blur, -d.y));
    nearest = t;
  }
  float level = max(length(d.xz), 1e-3);
  vec2 ahead = d.xz / level;
  float rise = d.y / level;
  for (int i = 0; i < COUNT; i++) {
    if (i == self) continue;
    vec4 spot = spots[i];
    vec2 to = spot.xy - p.xz;
    float top = spot.z + spot.w;
    if (i >= ${FIRST_STAND} && d.y < 0. && p.y > top - .001) {
      float t = (top - p.y) / d.y;
      float inside = tints[i].w - length(p.xz + d.xz * t - spot.xy);
      float cover = smoothstep(-blur * t - .01, blur * t + .01, inside);
      seen = mix(seen, tints[i].rgb * (.95 - .6 * exp(-t * 4.)), cover);
      if (cover > .5) nearest = t;
      continue;
    }
    float deep = dot(to, ahead);
    float side = dot(to, vec2(-ahead.y, ahead.x));
    if (deep < 0. || abs(side) > tints[i].w + blur * deep + .02) continue;
    // Walks through the space the piece can fill and keeps the place where it is closest.
    float chord = sqrt(max(tints[i].w * tints[i].w - side * side, 0.)) + .01;
    float t = 0., best = -1e3, last = -1e3, was = 0.;
    for (int j = 0; j < 7; j++) {
      float s = max(deep - chord + chord * 1.5 * float(j) / 6., 0.);
      float y = p.y + rise * s - spot.z;
      float into = min(radiusAt(i, y / spot.w) - length(vec2(s - deep, side)), min(y, spot.w - y));
      if (best < 0. && into > best) {
        t = into > 0. && j > 0 ? mix(was, s, last / (last - into)) : s;
        best = into;
      }
      best = max(best, into);
      last = into;
      was = s;
    }
    if (t * length(vec2(1, rise)) > nearest) continue;
    float soft = blur * deep * 2. + .015;
    float cover = smoothstep(-soft, soft, best);
    if (cover <= 0.) continue;
    float v = (p.y + rise * t - spot.z) / spot.w;
    vec3 hit = vec3(p.xz + ahead * t - spot.xy, 0.).xzy;
    vec3 n = normalize(hit + vec3(0, .1, 0));
    vec3 toKey = normalize(lamps[0] - p);
    float lit = .2 + .85 * max(dot(n, toKey), 0.);
    vec3 tint = mix(unders[i].rgb, tints[i].rgb, smoothstep(-.03, .03, v - unders[i].w));
    seen = mix(seen, tint * lit * min(1., glows[0].g * .12), cover);
  }
  return seen;
}

/** From light to screen, with a soft shoulder and a trace of film grain against banding. */
vec3 developed(vec3 light, vec2 pixel) {
  vec3 over = max(light - .9, 0.);
  light = min(light, .9) + .1 * (1. - exp(-over * 6.));
  vec3 c = mix(light * 12.92, 1.055 * pow(max(light, 1e-5), vec3(1. / 2.4)) - .055,
    step(.0031308, light));
  float grain = hash(pixel) + hash(pixel + 71.7) - 1.;
  return c + grain * (.006 + .01 * (1. - c.g));
}`
