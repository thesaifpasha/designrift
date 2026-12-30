import { NOISE, createProgram } from "../../film/gl"

/** How many lights can fly at once. */
export const MOST_SPARKS = 12

/** What a spark is: a ball of light, the trail of a shot, a burst, or lightning. */
export const SPARK = { orb: 0, trail: 1, burst: 2, arc: 3 }

/**
 * Light that flies through the hall and is gone again: shots, bolts, bursts,
 * lightning. Nothing here needs a picture, and all of it only adds light.
 */
export const sparks = createProgram({
  vertex: `
uniform vec2 size;
uniform vec4 at[${MOST_SPARKS}], how[${MOST_SPARKS}], tint[${MOST_SPARKS}];
out vec2 uv;
flat out vec4 is, ink;
const vec2 CORNERS[6] = vec2[6](vec2(-1), vec2(1, -1), vec2(-1, 1), vec2(-1, 1), vec2(1, -1), vec2(1));
void main() {
  vec4 a = at[gl_InstanceID];
  is = how[gl_InstanceID];
  ink = tint[gl_InstanceID];
  uv = CORNERS[gl_VertexID];
  float turn = is.x;
  vec2 turned = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * (uv * a.zw);
  vec2 spot = a.xy + turned * vec2(size.y / size.x, 1);
  gl_Position = vec4(spot.x * 2. - 1., 1. - spot.y * 2., 0, 1);
}`,
  fragment: `
uniform float glare;
in vec2 uv;
flat in vec4 is, ink;
out vec4 color;
${NOISE}
void main() {
  float far = length(uv), life = is.y, seed = is.w, light = 0.;
  if (is.z < .5) {
    // A ball: a hot heart in a wide glow.
    light = exp(-far * far * 14.) * 1.6 + exp(-far * 4.5) * .5;
    float rays = pow(abs(cos(atan(uv.y, uv.x) * 3. + seed)), 24.);
    light += rays * exp(-far * 5.) * .8;
    light *= smoothstep(1., .6, far);
  } else if (is.z < 1.5) {
    // A trail: thin, brightest at its head, which runs from one end to the other.
    float head = life * 2.6 - 1.3;
    float along = smoothstep(head - 1.5, head, uv.x) * smoothstep(head + .12, head, uv.x);
    light = along * (exp(-uv.y * uv.y * 90.) * 1.4 + exp(-abs(uv.y) * 7.) * .25) * smoothstep(1., .9, abs(uv.x));
  } else if (is.z < 2.5) {
    // A burst: a flash, a ring that runs outwards, and sparks along its rays.
    float angle = atan(uv.y, uv.x);
    float ray = hash(vec2(floor(angle * 9.5 + seed * 7.), seed));
    float reach = life * (.35 + .65 * ray);
    float spark = smoothstep(.07, 0., abs(far - reach)) * step(.55, ray) * smoothstep(.02, 0., abs(fract(angle * 9.5 + seed * 7.) - .5) - .12);
    float ring = smoothstep(.05, 0., abs(far - life * .85)) * (1. - life) * .7;
    float burn = exp(-far * far * (6. + 60. * life)) * (1. - life) * 3.;
    light = (burn + ring + spark * 2.2 * (1. - life * life)) * smoothstep(1., .85, far);
  } else {
    // Lightning: a line that jumps, with a thinner twin.
    float fade = smoothstep(1., .82, abs(uv.x)) * (1. - life);
    float wave = (noise(vec2(uv.x * 5. + seed * 31., floor(life * 9.) + seed)) - .5) * 1.1
      + (noise(vec2(uv.x * 17., floor(life * 14.) + seed * 3.)) - .5) * .35;
    wave *= 1. - uv.x * uv.x;
    float gap = abs(uv.y - wave);
    light = (smoothstep(.09, 0., gap) * 1.6 + exp(-gap * 9.) * .3 + smoothstep(.05, 0., abs(uv.y + wave * .7)) * .5) * fade * smoothstep(1., .45, abs(uv.y));
  }
  vec3 glow = 1. - exp(-ink.rgb * light * ink.a * glare);
  color = vec4(pow(glow, vec3(1. / 2.2)), 0);
}`,
})
