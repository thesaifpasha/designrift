/** Lights in the night sky: x, y and radius. The first one is the moon. */
const LIGHTS = [
  [1385, 118, 195],
  [78, 246, 112],
  [690, 92, 112],
  [1030, 418, 100],
  [352, 566, 118],
  [905, 640, 82],
  [1800, 395, 95],
  [395, 62, 70],
  [1225, 520, 64],
]

/**
 * GLSL: a moon and stars, each a whirl of short strokes from the picture `lights`.
 * It has the moon on the left and two different stars on the right. `starsAt(p,
 * squeeze, grain)` gives how much paint there is, how high it stands and its shade.
 * `grain` is the size of a pixel in the painting.
 */
export const STARS = `
const vec3 LIGHTS[${LIGHTS.length}] = vec3[](${LIGHTS.map((light) => `vec3(${light.join()})`).join()});

vec3 starsAt(vec2 p, float squeeze, float grain) {
  for (int i = 0; i < LIGHTS.length(); i++) {
    // The view is a little squeezed, but the lights stay round.
    vec2 away = (p - LIGHTS[i].xy) / vec2(1, squeeze) / LIGHTS[i].z;
    if (dot(away, away) > .98) continue;
    float seed = float(i);
    float sway = .16 * sin(TURN + seed * 1.7) + (i == 0 ? -.35 : seed * 2.4);
    away = mat2(cos(sway), sin(sway), -sin(sway), cos(sway)) * away * (.98 + .02 * sin(TURN * 2. + seed * 2.));
    vec2 place = i == 0 ? 200. + away * 200. : vec2(500, 100 + 200 * (i & 1)) + away * 100.;
    // Only a fixed level is safe here, because neighbors may see another light.
    float level = log2(grain * (i == 0 ? 200. : 100.) / LIGHTS[i].z);
    vec3 dab = textureLod(lights, place / vec2(600, 400), level).rgb;
    return vec3(dab.r, dab.g - .5, dab.b * 2. - 1.);
  }
  return vec3(0);
}`
