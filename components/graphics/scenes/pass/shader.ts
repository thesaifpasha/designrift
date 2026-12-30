import { NOISE, createProgram } from "../../film/gl"

import { AIR } from "./air"
import { ASPECT, AT, BOX, NEARNESS, RATIO } from "./render"
import { SKY } from "./sky"

const vec2 = (list: number[], from = 0) =>
  `vec2(${list[from]}, ${list[from + 1]})`

/**
 * Puts the pass together. Every light has its own gray plate, so the picture is
 * their sum, each in the color and strength of this moment. Fog comes by depth,
 * the skeleton is a layer of its own that can shake, breathe and fall to dust.
 */
export const pass = createProgram({
  fragment: `${NOISE}${SKY}${AIR}
in vec2 at;
uniform vec2 size;
uniform sampler2D far;
uniform sampler2D near;
uniform sampler2D bones;
uniform sampler2D glow;
uniform float time;
uniform vec3 view;       // the middle of what is seen, and pixels per height of the render
uniform vec2 look;
uniform vec3 lamps[5];   // moon, sky, fire in the ribs, braziers, spell
uniform vec2 flicker;    // left and right brazier
uniform vec3 fogTint;
uniform vec3 mistTint;
uniform vec4 fog;        // per metre, where it starts, the most of it, glow around the moon
uniform vec3 ramp[3];    // the grade: shade, middle, light
uniform float grade;
uniform vec2 film;        // exposure, and how deep the shades sink
uniform float floorShade; // how much the near ground sinks into the dark
uniform vec4 body;       // shake, breath, how much has turned to dust
uniform vec4 nod;        // the head moves by this, the view jolts by that
uniform vec4 ring;       // a shock: middle, radius, strength
uniform vec4 bolt;       // a spell on its way: head, how far it is, strength
uniform vec4 beam;       // the great spell: where it comes down, strength, width
uniform vec4 heat;       // fire in the ribs, in the eyes, frost at the edges, snowfall
out vec4 color;

const vec2 ASPECT = vec2(${ASPECT}, 1);
const vec4 BOX = vec4(${BOX.join(", ")});
const vec2 CORE = ${vec2(AT.core)};
const vec2 SKULL = ${vec2(AT.skull)};
const vec2 HERO = ${vec2(AT.hero)};
const vec3 OWN = vec3(${RATIO.slice(0, 3).join(", ")});
const vec2 OWN_GLOW = ${vec2(RATIO, 3)};
const float FOCUS = ${NEARNESS.skeleton};   // the skeleton stays put when the view moves

vec2 shift(float nearness) {
  return look * (nearness - FOCUS) * vec2(.013, .008);
}

float glint(vec2 d, float radius) {
  return exp(-dot(d, d) / (radius * radius));
}

/** A soft line: 1 where x is 0, gone a few widths away. */
float line(float x, float width) {
  x /= width;
  return exp(-x * x);
}

void main() {
  vec2 m = (at - size * .5) / (view.z * ASPECT) + view.xy + nod.zw;
  vec2 p = m * ASPECT;
  vec2 away = p - ring.xy;
  float wave = ring.w * line(length(away) - ring.z, .04);
  m += normalize(away + 1e-4) * wave * .007 / ASPECT;

  vec2 q = m - shift(texture(near, m).b);
  q = m - shift(texture(near, q).b);
  vec4 A = texture(far, q);
  vec4 N = texture(near, q);
  A *= A;
  float cover = N.g, nearness = N.b;
  float sway = mix(flicker.x, flicker.y, smoothstep(.35, .65, q.x));
  // The fires light a tight pool that falls off faster than in the render.
  // Where nothing stands, the moon plate holds only haze, and that stays thin.
  vec3 lit = pow(A.r, 1.25) * mix(.3, 1.3, cover) * lamps[0] + A.g * lamps[1] + pow(A.b, 1.2) * lamps[2] + pow(A.a, 1.45) * mix(.35, 1., cover) * lamps[3] * sway + N.r * N.r * lamps[4];

  vec2 toMoon = p - moon.xy;
  vec3 haze = fogTint + moonTint * fog.w * exp(-length(toMoon) * 3.);
  float metres = 4. / max(nearness, .004);
  float thick = min(1. - exp(-max(metres - fog.y, 0.) * fog.x), fog.z);
  // Mist lies low between the skeleton and the gate, and the moon shines through it.
  float low = smoothstep(.5, .77, q.y) * smoothstep(.86, .78, q.y) * smoothstep(11., 24., metres);
  low *= .35 + .9 * noise(vec2(p.x * 2.2 + time * .05, p.y * 9.));
  haze += moonTint * low * fog.w * 1.6;
  thick = max(thick, low * .7) * cover;
  vec3 c = backdrop((m - shift(0.)) * ASPECT, time) * (1. - cover) + lit * (1. - thick) + haze * thick;

  // The cold fire burns behind the ribs.
  vec2 inRibs = (p - CORE * ASPECT) / vec2(.075, .1);
  float ember = max(1. - dot(inRibs, inRibs), 0.);
  if (ember > 0.) {
    float lick = noise(vec2(inRibs.x * 2.4, inRibs.y * 2. + time * 1.7)) * .7 + noise(inRibs * 5. + vec2(0, time * 3.1)) * .3;
    float fire = smoothstep(.25, .95, ember * (.55 + lick));
    c += (lamps[2] * 2.2 + dot(lamps[2], vec3(.5)) * fire) * fire * heat.x * .016;
  }

  // The skeleton, bent a little where it breathes and where the head moves.
  vec2 s = m - body.xy;
  vec2 fromChest = (s - CORE) * ASPECT;
  s -= fromChest / ASPECT * body.z * exp(-dot(fromChest, fromChest) / .03);
  vec2 fromSkull = (s - SKULL) * ASPECT;
  float head = exp(-dot(fromSkull, fromSkull) / .022);
  s -= nod.xy * head;
  // What is left of him sinks as he falls to dust.
  s.y -= body.w * body.w * .05 * (.4 + noise(s * 30.));
  vec2 t = (s - BOX.xy) / BOX.zw;
  float there = 0.;
  if (t.x > 0. && t.x < 1. && t.y > 0. && t.y < 1.) {
    vec3 B = texture(bones, t).rgb;
    vec3 G = texture(glow, t).rgb;
    B *= B;
    float grain = noise(t * vec2(70, 78)) * .45 + noise(t * vec2(190, 210)) * .35 + noise(t * vec2(23, 26)) * .2;
    float order = mix(grain, 1.15 - length((s - CORE) * ASPECT) * 2.6, .5);
    float edge = body.w * 1.25 - .2;
    float kept = smoothstep(edge, edge + .05, order);
    float rim = kept * (1. - smoothstep(edge + .05, edge + .2, order)) * step(.001, body.w);
    B *= OWN;
    vec2 lent = G.rg * G.rg * OWN_GLOW;
    vec3 bone = B.r * lamps[0] * 1.6 + B.g * lamps[1] + B.b * lamps[2] + lent.x * lamps[3] * sway * .42 + lent.y * lamps[4] * .55;
    there = G.b * kept;
    c = c * (1. - there) + (bone + (lamps[2] + mistTint * 8.) * rim * .6) * there;
  }

  // Fire in the sockets. It moves with the head.
  vec3 eyes = vec3(0);
  for (int i = 0; i < 3; i++) {
    vec2 socket = i == 0 ? ${vec2(AT.eyes, 0)} : i == 1 ? ${vec2(AT.eyes, 2)} : ${vec2(AT.eyes, 4)};
    vec2 d = (s - socket) * ASPECT;
    float size_ = i == 2 ? .011 : .014;
    float lick = flame(vec2(d.x, -d.y) / (size_ * 3.4) + vec2(0, .12), time * 1.3, float(i) * 3.7);
    eyes += lamps[2] * (glint(d, size_) * 2. + lick * 2.2 + glint(d, size_ * 5.) * .12) * (i == 2 ? .5 : 1.);
  }
  c += eyes * heat.y * .02 * (1. - smoothstep(.5, .9, body.w));

  // Snow that drifts along the ground, lit by whatever is near.
  float drift = N.a * N.a * (.5 + noise(vec2(p.x * 3. - time * .16, p.y * 16. + time * .03)));
  c = c * (1. - min(drift * .5, .7)) + (mistTint + lit * .3) * drift;

  // The braziers.
  for (int i = 0; i < 2; i++) {
    vec2 foot = i == 0 ? ${vec2(AT.flames, 0)} : ${vec2(AT.flames, 2)};
    float tall = i == 0 ? .2 : .115;
    foot += shift(i == 0 ? ${NEARNESS.flames[0]} : ${NEARNESS.flames[1]});
    vec2 d = (m - foot) * ASPECT / tall;
    d.y = .55 - d.y;
    float level = i == 0 ? flicker.x : flicker.y;
    float f = flame(d, time + float(i) * 5., float(i) * 11.) * level;
    float spark = sparks(d - vec2(0, .7), time, float(i) * 3.);
    vec3 tint = lamps[3] / max(dot(lamps[3], vec3(.333)), 1e-4);
    c += tint * (f * f * f * 7. + f * f * 2. + f * .4 + spark * 1.6 + glint(d - vec2(0, .35), 1.6) * .08 * level);
  }

  // A spell flies from the mage to where it lands.
  if (bolt.w > 0.) {
    vec2 goal = bolt.xy * ASPECT, from = HERO * ASPECT;
    vec2 headAt = mix(from, goal, min(bolt.z, 1.));
    vec2 way = normalize(goal - from);
    vec2 d = p - headAt;
    float along = dot(d, way), across = dot(d, vec2(-way.y, way.x));
    float tail = smoothstep(-.42, 0., along) * step(along, 0.) * line(across, .004 + .012 * smoothstep(-.42, 0., along));
    float flying = step(bolt.z, 1.);
    float burst = max(bolt.z - 1., 0.);
    float flash = (1. - flying) * exp(-burst * 5.);
    float circle = line(length(p - goal) - burst * .16, .012) * flash;
    c += lamps[4] / max(dot(lamps[4], vec3(.333)), 1e-4) * bolt.w * (flying * (tail * .9 + glint(d, .022) * 2.4) + glint(p - goal, .07 + burst * .1) * flash * 1.6 + circle);
  }
  // The great spell comes down from the stars.
  if (beam.z > 0.) {
    float shaft = line(p.x - beam.x, beam.w) * smoothstep(beam.y + .05, beam.y - .1, p.y) + glint(p - vec2(beam.x, beam.y), beam.w * 3.) * 1.4;
    c += lamps[4] / max(dot(lamps[4], vec3(.333)), 1e-4) * shaft * beam.z;
  }
  c += (lamps[2] + fogTint) * wave * .12;

  // Snow in the air, in four depths.
  vec3 flakeTint = mistTint * 5. + lit * .5;
  float veil = max(nearness, there * FOCUS);
  float fall = time * (1. + heat.w);
  c += flakeTint * snow(p, 70., fall, 1., .35) * .5 * step(veil, .12);
  c += flakeTint * snow(p, 38., fall, 2., .3) * .7 * step(veil, .3);
  c += flakeTint * snow(p, 17., fall, 3., .2) * .8 * step(veil, .62);
  c = mix(c, flakeTint * .8, snow(p, 6., fall, 4., .05) * .22);

  // Frost creeps in from the edges when the mage is hit.
  vec2 rim = abs(at / size - .5) * 2.;
  float frost = pow(max(rim.x, rim.y), 3.) * (.6 + .8 * noise(at / size.y * 9.));
  c += (lamps[2] * .03 + mistTint) * frost * heat.z * 3.;

  // The film: a soft shoulder, the shades of the theme, darker corners.
  c = pow(1. - exp(-c * film.x), vec3(film.y));
  float light = dot(c, vec3(.3, .55, .15));
  vec3 toned = light < .5 ? mix(ramp[0], ramp[1], light * 2.) : mix(ramp[1], ramp[2], light * 2. - 1.);
  c = mix(c, toned, grade);
  c *= (1. - .15 * dot(rim, rim)) * (1. - floorShade * smoothstep(.66, 1., m.y));
  c = pow(max(c, 0.), vec3(1. / 2.2));
  color = vec4(c + (hash(at + fract(time) * 61.) - .5) / 255., 1);
}`,
})
