import * as T from 'three'
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js'

const gl = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const cache = new Map<string, Promise<GLTF>>()
export const loadGlb = (n: string) => {
  let p = cache.get(n)
  if (!p) { p = gl.loadAsync(`/m/${n}.glb`); cache.set(n, p); p.catch(() => cache.delete(n)) }
  return p
}
const env = new Map<string, Promise<T.DataTexture>>()
export const loadEnv = (n: string) => {
  let p = env.get(n)
  if (!p) {
    p = new EXRLoader().loadAsync(`/env/${n}.exr`).then(t => { t.mapping = T.EquirectangularReflectionMapping; return t })
    env.set(n, p); p.catch(() => env.delete(n))
  }
  return p
}

/** Generador pseudoaleatorio con semilla: mismo escenario para todos los jugadores. */
export const rng = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

export const canvasTex = (size: number, draw: (g: CanvasRenderingContext2D, s: number) => void, srgb = true, repeat = 1) => {
  const c = document.createElement('canvas'); c.width = c.height = size
  draw(c.getContext('2d')!, size)
  const t = new T.CanvasTexture(c)
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = 4
  if (srgb) t.colorSpace = T.SRGBColorSpace
  return t
}

/** Mapa de altura (0..1, periódico) a textura de normales. */
export const normalTex = (size: number, h: (x: number, y: number) => number, strength = 2, repeat = 1) => {
  const H = new Float32Array(size * size)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) H[y * size + x] = h(x / size, y / size)
  const d = new Uint8Array(size * size * 4), at = (x: number, y: number) => H[((y + size) % size) * size + ((x + size) % size)]
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (at(x - 1, y) - at(x + 1, y)) * strength, dy = (at(x, y - 1) - at(x, y + 1)) * strength
    const l = Math.hypot(dx, dy, 1), i = (y * size + x) * 4
    d[i] = (dx / l * .5 + .5) * 255; d[i + 1] = (dy / l * .5 + .5) * 255; d[i + 2] = (1 / l * .5 + .5) * 255; d[i + 3] = 255
  }
  const t = new T.DataTexture(d, size, size); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repeat, repeat)
  t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true
  return t
}

/** Ruido de valor periódico con octavas. */
export const makeNoise = (seed = 1, P = 32) => {
  const r = rng(seed), g = Float32Array.from({ length: P * P }, () => r())
  const n = (x: number, y: number, p: number) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi
    const s = (a: number) => a * a * (3 - 2 * a), m = (a: number) => ((a % p) + p) % p
    const v = (a: number, b: number) => g[(m(b) % P) * P + (m(a) % P)]
    const u = s(fx), w = s(fy)
    return (v(xi, yi) * (1 - u) + v(xi + 1, yi) * u) * (1 - w) + (v(xi, yi + 1) * (1 - u) + v(xi + 1, yi + 1) * u) * w
  }
  return (x: number, y: number, freq = 4, oct = 4) => {
    let a = .5, s = 0, t = 0
    for (let o = 0; o < oct; o++) { s += a * n(x * freq, y * freq, freq); t += a; a *= .5; freq *= 2 }
    return s / t
  }
}

export const isMobile = matchMedia('(pointer: coarse)').matches
export type Quality = 'baja' | 'media' | 'alta'
export const quality = (): Quality => (localStorage.getItem('calidad') as Quality) || (isMobile ? 'media' : 'alta')

export const disposeScene = (s: T.Object3D, keep: Set<unknown> = new Set()) => s.traverse(o => {
  const m = o as T.Mesh
  if (m.geometry && !keep.has(m.geometry)) m.geometry.dispose()
})

/** Sistema de partículas ligero en una sola llamada de dibujo. */
export class Particles {
  pts: T.Points; private i = 0
  private pos: Float32Array; private vel: Float32Array; private col: Float32Array; private life: Float32Array; private max: Float32Array; private size: Float32Array; private grow: Float32Array; private g: Float32Array
  constructor(private n: number, additive = true) {
    this.pos = new Float32Array(n * 3).fill(-999); this.vel = new Float32Array(n * 3); this.col = new Float32Array(n * 4)
    this.life = new Float32Array(n); this.max = new Float32Array(n).fill(1); this.size = new Float32Array(n); this.grow = new Float32Array(n); this.g = new Float32Array(n)
    const b = new T.BufferGeometry()
    b.setAttribute('position', new T.BufferAttribute(this.pos, 3)); b.setAttribute('aCol', new T.BufferAttribute(this.col, 4)); b.setAttribute('aSize', new T.BufferAttribute(this.size, 1))
    this.pts = new T.Points(b, new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending,
      uniforms: { h: { value: innerHeight } },
      vertexShader: `attribute vec4 aCol;attribute float aSize;varying vec4 c;uniform float h;void main(){c=aCol;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(aSize*h*projectionMatrix[1][1]*.5/max(.1,-m.z),0.,400.);}`,
      fragmentShader: `varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.0,d);if(a*c.a<.004)discard;gl_FragColor=vec4(c.rgb,c.a*a*a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
    }))
    this.pts.frustumCulled = false
  }
  emit(p: { x: number, y: number, z: number }, o: { v?: [number, number, number], spread?: number, color?: T.ColorRepresentation, a?: number, size?: number, grow?: number, life?: number, g?: number, n?: number, jitter?: number }) {
    const c = new T.Color(o.color ?? 0xffffff), s = o.spread ?? 1, j = o.jitter ?? 0, R = () => Math.random() * 2 - 1
    for (let k = 0; k < (o.n ?? 1); k++) {
      const i = this.i = (this.i + 1) % this.n, v = o.v ?? [0, 0, 0]
      this.pos.set([p.x + R() * j, p.y + R() * j, p.z + R() * j], i * 3); this.vel.set([v[0] + R() * s, v[1] + R() * s, v[2] + R() * s], i * 3)
      this.col.set([c.r, c.g, c.b, o.a ?? 1], i * 4); this.max[i] = this.life[i] = (o.life ?? 1) * (.7 + Math.random() * .6)
      this.size[i] = (o.size ?? .2) * (.7 + Math.random() * .6); this.grow[i] = o.grow ?? 0; this.g[i] = o.g ?? 0
    }
  }
  update(dt: number) {
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) continue
      this.life[i] -= dt
      if (this.life[i] <= 0) { this.size[i] = 0; this.pos[i * 3 + 1] = -999; continue }
      this.vel[i * 3 + 1] -= this.g[i] * dt
      for (let k = 0; k < 3; k++) this.pos[i * 3 + k] += this.vel[i * 3 + k] * dt
      this.size[i] += this.grow[i] * dt
      const f = this.life[i] / this.max[i]
      if (f < .4) this.col[i * 4 + 3] *= Math.max(0, 1 - dt / Math.max(.05, this.life[i]))
    }
    const a = this.pts.geometry.attributes
    a.position.needsUpdate = a.aCol.needsUpdate = a.aSize.needsUpdate = true
    ;(this.pts.material as T.ShaderMaterial).uniforms.h.value = innerHeight * Math.min(devicePixelRatio, 2)
  }
}
