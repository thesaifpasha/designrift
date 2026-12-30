/**
 * GLSL: what stands behind the mountains. An enormous moon with its seas, a pale
 * sun by day, thin clouds that catch its light, and stars. `p` counts in heights
 * of the picture from its top left. Needs NOISE.
 */
export const SKY = `
uniform vec3 skyTop;
uniform vec3 skyLow;
uniform vec3 moonTint;
uniform vec3 starTint;
uniform vec4 moon;     // where it is, its radius, and how much of a sun it is

vec3 backdrop(vec2 p, float t) {
  vec2 d = p - moon.xy;
  float r = length(d) / moon.z;
  float up = clamp(1. - p.y, 0., 1.);
  vec3 c = mix(skyLow, skyTop, smoothstep(.2, .95, up));

  float veil = noise(vec2(p.x * 1.3 + t * .012, p.y * 5. - t * .004)) * .7
    + noise(vec2(p.x * 4. + t * .02, p.y * 13.)) * .3;
  veil = smoothstep(.42, .85, veil);

  vec2 grid = p * 95.;
  vec2 cell = floor(grid);
  float seed = hash(cell);
  vec2 off = fract(grid) - .5 - (vec2(hash(cell + 3.1), hash(cell + 7.7)) - .5) * .6;
  float star = step(.955, seed) * smoothstep(.2, 0., length(off)) * (.45 + .55 * hash(cell + 1.3));
  star *= .6 + .4 * sin(t * (1. + seed * 3.) + seed * 40.);
  c += starTint * star * (1. - moon.w) * (1. - veil) * smoothstep(1., 1.7, r) * smoothstep(.3, .6, up);

  float disc = smoothstep(1., .985, r);
  vec2 on = d / moon.z;
  float seas = noise(on * 2.1 + 4.) * .55 + noise(on * 5.3 + 9.) * .3 + noise(on * 13. + 2.) * .15;
  float limb = sqrt(max(1. - r * r, 0.));
  vec3 face = moonTint * (.5 + .5 * limb) * (1. - .5 * smoothstep(.42, .62, seas) * (1. - moon.w));
  float out_ = max(r - 1., 0.);
  float halo = exp(-out_ * 5.) * .3 + exp(-out_ * 1.5) * mix(.05, .5, moon.w);
  c += moonTint * halo * (.8 + 1.4 * veil);
  c = mix(c, face * (1. + moon.w), disc * (1. - .3 * veil));
  return c;
}`
