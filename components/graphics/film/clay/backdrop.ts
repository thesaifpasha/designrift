import { LAB, NOISE, createProgram } from "../gl"
import { STUDIO } from "./light"

/** A roll of paper that runs from the wall down over the floor, without a horizon. */
export const backdrop = createProgram({
  vertex: `
out vec2 at;
void main() {
  at = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.;
  gl_Position = vec4(at, .99999, 1);
}`,
  fragment: `${LAB}${NOISE}${STUDIO}
in vec2 at;
uniform vec3 view[3];
uniform vec2 lens;
uniform vec3 papers[3];  // the same three grounds, as the screen wants them
uniform float polish;
uniform float exposure;
uniform vec3 halo;       // where the backdrop glows, and how much
out vec4 color;

const float BEND = 3.4;  // radius of the curve
const float BACK = -2.;  // where it starts

void main() {
  vec3 d = normalize(view[2] + view[0] * at.x / lens.x + view[1] * at.y / lens.y);
  vec3 p, n = vec3(0, 1, 0);
  float t = -eye.y / d.y;
  p = eye + d * t;
  if (d.y >= 0. || p.z < BACK) {
    vec2 o = eye.yz - vec2(BEND, BACK), e = d.yz;
    float a = dot(e, e), b = dot(o, e);
    t = (-b + sqrt(max(b * b - a * (dot(o, o) - BEND * BEND), 0.))) / a;
    p = eye + d * t;
    n = vec3(0, (vec2(BEND, BACK) - p.yz) / BEND);
    if (p.y > BEND) {
      t = (BACK - BEND - eye.z) / d.z;
      p = eye + d * t;
      n = vec3(0, 0, 1);
    }
  }

  vec3 bounce;
  float open = crowded(p, n, -1, bounce);
  vec3 direct = vec3(0), whole = vec3(0);
  for (int i = 0; i < 3; i++) {
    float part = reaching(p, n, i);
    whole += glows[i] * part;
    direct += glows[i] * part * shadow(p, i, -1, i == 0 ? 9 : 6);
  }
  // Compared with the same spot in an empty studio, so no shadow drowns in light.
  vec3 share = (direct + airs[1] * open) / (whole + airs[1]);
  vec3 light = settle((whole + airs[1]) * exposure) * share * mix(1., open, .8);
  float lit = dot(light, vec3(.3, .5, .2));

  // Shade is a deeper step of the same color, never just less of it.
  float glow = halo.z * exp(-dot(p.xy - halo.xy, p.xy - halo.xy) * .28) * (1. - smoothstep(-4., 0., p.z));
  vec3 paper = mix(toLab(papers[1]), toLab(papers[0]), clamp(lit, 0., 1.));
  paper = mix(paper, toLab(papers[2]), glow);
  vec3 c = fromLab(paper);
  c = mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c));
  // Colored lamps leave their color on the paper.
  c *= mix(vec3(1), light / max(lit, .01), .5);
  c += bounce * (.25 + .5 * lit) * .22 * (.3 + c);

  float facing = max(dot(-d, n), 0.);
  float shine = polish * (.05 + .95 * pow(1. - facing, 5.)) * smoothstep(BACK, BACK + 1.6, p.z);
  if (shine > .002) c = mix(c, mirrored(p, reflect(d, n), .1, -1), shine);
  color = vec4(developed(c, gl_FragCoord.xy), 1);
}`,
})
