import type { Stage } from "./stage"

/**
 * Pictures that need a graphics card: paintings, prints, 3D. A browser allows only
 * a few WebGL canvases, so all films share one that nobody sees, and copy the
 * result onto their stage.
 */
interface Shared {
  canvas: HTMLCanvasElement
  gl: WebGL2RenderingContext
  /** Of the stage that is being painted. */
  size: [number, number]
  /** Goes up when the browser takes the memory away, so everything is made again. */
  generation: number
}

let shared: Shared | undefined

function open(): Shared {
  if (shared) return shared
  const canvas = document.createElement("canvas")
  const gl = canvas.getContext("webgl2")
  if (!gl) throw new Error("This browser has no WebGL 2")
  const opened: Shared = { canvas, gl, size: [0, 0], generation: 0 }
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault()
    opened.generation++
  })
  return (shared = opened)
}

/** Remembers something that lives on the graphics card. */
function keep<T>(make: (gl: WebGL2RenderingContext) => T) {
  let made: { value: T; generation: number } | undefined
  return () => {
    const { gl, generation } = open()
    if (made?.generation !== generation) made = { value: make(gl), generation }
    return made.value
  }
}

/** Draws with WebGL. Whatever `draw` does ends up on the stage. */
export function paint({ ctx, width, height }: Stage, draw: () => void) {
  const current = open()
  const { canvas, gl } = current
  current.size = [width, height]
  // It only ever grows, because every change of its size is expensive.
  if (canvas.width < width) canvas.width = width
  if (canvas.height < height) canvas.height = height
  gl.viewport(0, 0, width, height)
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
  draw()
  const top = canvas.height - height
  ctx.drawImage(canvas, 0, top, width, height, 0, 0, width, height)
}

/** A picture or a video that a shader can read, with (0, 0) at its top left. */
export interface Texture {
  source: TexImageSource
  bind: (unit: number) => void
  /** The source shows something new, as a video does all the time. */
  update: () => void
}

export function createTexture(
  source: TexImageSource,
  { repeat = false, mipmaps = false } = {}
): Texture {
  let isStale = true
  const texture = keep((gl) => {
    isStale = true
    return gl.createTexture()
  })
  return {
    source,
    update: () => {
      isStale = true
    },
    bind(unit) {
      const { gl } = open()
      const made = texture()
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, made)
      if (!isStale) return
      isStale = false
      const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE
      const set = (name: number, value: number) =>
        gl.texParameteri(gl.TEXTURE_2D, name, value)
      set(gl.TEXTURE_WRAP_S, wrap)
      set(gl.TEXTURE_WRAP_T, wrap)
      set(gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      set(gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        source
      )
      if (mipmaps) gl.generateMipmap(gl.TEXTURE_2D)
    },
  }
}

/** Fetches a picture for a shader. */
export async function loadTexture(
  url: URL | string,
  options?: Parameters<typeof createTexture>[1]
) {
  const file = await (await fetch(url)).blob()
  const picture = await createImageBitmap(file, {
    colorSpaceConversion: "none",
    premultiplyAlpha: "none",
  })
  return createTexture(picture, options)
}

/** One triangle that covers the whole stage. `at` counts pixels from the top left. */
const WHOLE_STAGE = `
uniform vec2 size;
out vec2 at;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.;
  at = vec2(corner.x, 1. - corner.y) * size;
  gl_Position = vec4(corner * 2. - 1., 0, 1);
}`

/** What the graphics card may still be compiling. */
const compiling = new Set<() => WebGLProgram>()

/**
 * Waits for all shaders. The card compiles them in the background, as long as
 * nobody asks for the result too early.
 */
export async function compiled() {
  const parallel = shared?.gl.getExtension("KHR_parallel_shader_compile")
  for (const program of compiling) {
    const isDone = () =>
      shared!.gl.getProgramParameter(
        program(),
        parallel!.COMPLETION_STATUS_KHR
      ) as boolean
    while (parallel && !isDone()) {
      await new Promise((done) => setTimeout(done, 20))
    }
    compiling.delete(program)
  }
}

type Value = number | readonly number[] | Texture

export interface Program {
  /** Sets the uniforms by name and draws. Lists of vectors are flat lists of numbers. */
  draw: (
    values: Record<string, Value>,
    options?: {
      /** How many corners, for a vertex shader that builds from gl_VertexID. */
      count?: number
      instances?: number
      /** Hides what lies behind something else. */
      depth?: boolean
      /** Lets the ground shine through. Colors have to be premultiplied. */
      blend?: boolean
    }
  ) => void
}

/**
 * Both sources start after the version and precision lines. Without a vertex shader
 * the fragment shader runs once for every pixel and gets `in vec2 at`. A uniform
 * `vec2 size` always holds the size of the stage.
 */
export function createProgram({
  vertex = WHOLE_STAGE,
  fragment,
}: {
  vertex?: string
  fragment: string
}): Program {
  const started = keep((gl) => {
    const program = gl.createProgram()
    const sources = [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const
    for (const [type, source] of sources) {
      const shader = gl.createShader(type)!
      const head = "#version 300 es\nprecision highp float;\n"
      gl.shaderSource(shader, head + source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    return program
  })
  started()
  compiling.add(started)

  const ready = keep((gl) => {
    const program = started()
    const works = gl.getProgramParameter(program, gl.LINK_STATUS) as boolean
    if (!works && !gl.isContextLost()) {
      const shaders = gl.getAttachedShaders(program) ?? []
      const said = shaders.map((shader) => gl.getShaderInfoLog(shader))
      throw new Error([gl.getProgramInfoLog(program), ...said].join("\n"))
    }
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number
    const uniforms = Array.from({ length: count }, (_, index) => {
      const { name, type } = gl.getActiveUniform(program, index)!
      return {
        name: name.replace("[0]", ""),
        type,
        place: gl.getUniformLocation(program, name),
      }
    })
    return { program, uniforms }
  })

  return {
    draw(
      values,
      { count = 3, instances = 1, depth = false, blend = false } = {}
    ) {
      const { gl, size } = open()
      const { program, uniforms } = ready()
      gl.useProgram(program)
      let unit = 0
      for (const { name, type, place } of uniforms) {
        const value = name === "size" ? size : values[name]
        if (value === undefined) continue
        if (typeof value === "object" && "bind" in value) {
          value.bind(unit)
          gl.uniform1i(place, unit++)
          continue
        }
        const list = typeof value === "number" ? [value] : value
        if (type === gl.FLOAT) gl.uniform1fv(place, list)
        else if (type === gl.FLOAT_VEC2) gl.uniform2fv(place, list)
        else if (type === gl.FLOAT_VEC3) gl.uniform3fv(place, list)
        else if (type === gl.FLOAT_VEC4) gl.uniform4fv(place, list)
        else gl.uniform1iv(place, list)
      }
      if (depth) gl.enable(gl.DEPTH_TEST)
      else gl.disable(gl.DEPTH_TEST)
      if (blend) gl.enable(gl.BLEND)
      else gl.disable(gl.BLEND)
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      gl.drawArraysInstanced(gl.TRIANGLES, 0, count, instances)
    },
  }
}

/** A color of the theme for a shader: red, green and blue from 0 to 1. */
export const rgb = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16) / 255,
  parseInt(hex.slice(3, 5), 16) / 255,
  parseInt(hex.slice(5, 7), 16) / 255,
]

/** GLSL: mixes colors the way eyes see them. `toLab(rgb)` and `fromLab(lab)`. */
export const LAB = `
vec3 toLab(vec3 c) {
  c = mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c));
  vec3 lms = pow(max(vec3(0), mat3(.4122214708, .2119034982, .0883024619,
    .5363325363, .6806995451, .2817188376, .0514459929, .1073969566, .6299787005) * c), vec3(1. / 3.));
  return mat3(.2104542553, 1.9779984951, .0259040371, .7936177850, -2.4285922050,
    .7827717662, -.0040720468, .4505937099, -.8086757660) * lms;
}
vec3 fromLab(vec3 c) {
  vec3 lms = mat3(1, 1, 1, .3963377774, -.1055613458, -.0894841775,
    .2158037573, -.0638541728, -1.2914855480) * c;
  vec3 light = mat3(4.0767416621, -1.2684380046, -.0041960863, -3.3077115913,
    2.6097574011, -.7034186147, .2309699292, -.3413193965, 1.7076147010) * (lms * lms * lms);
  light = clamp(light, 0., 1.);
  return mix(light * 12.92, 1.055 * pow(light, vec3(1. / 2.4)) - .055, step(.0031308, light));
}`

/** GLSL: chance that always comes out the same. `hash(p)`, `noise(p)` and `fbm(p)`. */
export const NOISE = `
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
    mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) {
  float sum = 0., part = .5;
  for (int i = 0; i < 5; i++) {
    sum += part * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    part *= .5;
  }
  return sum;
}`
