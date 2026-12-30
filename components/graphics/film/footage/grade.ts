import { LAB, NOISE } from "../gl"

/**
 * Develops the film in two colors. The original tells what is what: the water is blue,
 * the bell is gold, its canals are red, and the tentacles are pale and thin.
 */
export const GRADE = `${LAB}${NOISE}
in vec2 at;
uniform vec2 size;
uniform float grain; // another number for every picture
uniform float dark;
uniform vec3 sea;
uniform vec3 lantern;
uniform vec3 ink;
uniform sampler2D film;
out vec4 color;

const vec2 FILM = vec2(960, 540);

/** Four reads that blur a coarse level of the film without showing its squares. Far
    away from the original, only whole levels are really smooth. */
vec3 soft(vec2 uv, float lod) {
  vec2 scale = max(vec2(1), floor(FILM / exp2(lod)));
  vec2 p = uv * scale - .5, i = floor(p), f = p - i, g = 1. - f;
  vec2 a = g * g * g / 6., d = f * f * f / 6.;
  vec2 b = 2. / 3. - f * f + 3. * d, c = 1. - a - b - d;
  vec2 low = (i - .5 + b / (a + b)) / scale, high = (i + 1.5 + d / (c + d)) / scale;
  vec2 share = c + d;
  return mix(
    mix(textureLod(film, low, lod), textureLod(film, vec2(high.x, low.y), lod), share.x),
    mix(textureLod(film, vec2(low.x, high.y), lod), textureLod(film, high, lod), share.x),
    share.y).rgb;
}

/** The file holds the dark parts brighter than they are, which saves them from noise. */
vec3 original(vec3 stored) {
  return toLab(pow(max(stored, 0.), vec3(1.54)));
}

/** A color of the theme at another lightness. Close to black and white it fades. */
vec3 shade(vec3 base, float light) {
  float room = min(light / max(base.x, .05), (1. - light) / max(1. - base.x, .05));
  return vec3(light, base.yz * min(1., pow(max(room, 0.), .6)));
}

/** Another hue on the way to a second color, without turning gray. */
vec3 toward(vec3 one, vec3 other, float share) {
  vec3 c = mix(one, other, share);
  float vivid = mix(length(one.yz), length(other.yz), share);
  return vec3(c.x, c.yz * vivid / max(length(c.yz), .004));
}

void main() {
  // Fills the frame. The camera kept the bell in the middle and rather high.
  float fit = max(size.x / FILM.x, size.y / FILM.y);
  vec2 focus = vec2(.5, .4);
  vec2 uv = focus + (at / size - focus) * size / fit / FILM;

  // A small stage reads a smaller film, or the tentacles would flicker.
  float small = max(0., -log2(fit));
  vec3 stored = soft(uv, small);
  vec3 near = soft(uv, small + 1.6), body = soft(uv, 3.);
  vec3 wide = soft(uv, 4.), region = soft(uv, 6.);
  stored += (stored - near) * .8;
  vec3 seen = original(stored), around = original(wide);

  // The tips of the tentacles are as white as the lights in the bell, so only warm
  // surroundings count as bell.
  float gold = smoothstep(-.012, .035, seen.z) * smoothstep(-.1, .06, body.r - body.b);
  gold = max(gold, smoothstep(.6, .8, seen.x) * smoothstep(-.02, .1, body.r - body.b));
  float red = smoothstep(.03, .09, seen.y) * gold;
  float thin = smoothstep(.03, .34 / (1. + small * .5), seen.x - around.x) * (1. - gold);
  float shine = smoothstep(.3, .95, seen.x);
  float bell = smoothstep(.16, .92, seen.x);
  // The camera drew dark lines around everything bright. The blurred film fills them,
  // but only as far as the water around is bright itself.
  float fill = min(around.x, original(region).x * mix(.75, 1.05, dark));
  float water = smoothstep(.09, .34, max(seen.x, fill));
  float ground = smoothstep(-.01, -.036, original(body).y);

  vec3 seaLab = toLab(sea), lanternLab = toLab(lantern), inkLab = toLab(ink);
  vec3 floorLab = toward(seaLab, lanternLab, .22);
  vec3 c;
  if (dark > .5) {
    c = shade(mix(seaLab, floorLab, ground), mix(.11, .47, water * water * .6 + water * .4));
    c = mix(c, shade(toward(seaLab, lanternLab, .5), mix(.62, .97, shine)), thin);
    c = mix(c, shade(lanternLab, mix(lanternLab.x * .5, .985, pow(bell, .7))), gold);
    c = mix(c, shade(seaLab, mix(.32, .62, bell)), red);
  } else {
    c = shade(mix(seaLab, floorLab, ground), mix(.9, .985, water));
    c.yz *= .72;
    c = mix(c, mix(shade(inkLab, inkLab.x + .22), inkLab, shine), pow(thin, .7));
    c = mix(c, shade(lanternLab, mix(.3, .93, bell)), gold);
    c = mix(c, shade(seaLab, mix(.28, .5, bell)), red);
  }
  vec3 picture = fromLab(c);

  // Halation: the lantern spreads in the film, and lights up the water. Water has no
  // red at all, so red alone tells how much light there is.
  float halo = smoothstep(.08, .75, soft(uv, 5.).r) * .8 + smoothstep(.03, .5, region.r) * .9;
  halo = min(halo, 1.) * (1. - gold * .5);
  vec3 light = fromLab(shade(lanternLab, max(lanternLab.x, .6)));
  picture = mix(picture, 1. - (1. - picture) * (1. - light * halo * .75), dark);
  picture *= mix(mix(vec3(1), light, halo * .3), vec3(1), dark);

  vec2 off = (at / size - .5) * vec2(1, .9);
  picture *= 1. - dot(off, off) * mix(.12, .75, dark);
  float speck = hash(at + grain) + hash(at * 1.31 + grain + 7.) - 1.;
  picture += speck * mix(.022, .03, dark) * (1.2 - picture);
  color = vec4(clamp(picture, 0., 1.), 1);
}`
