// El ojo de los bots de Garabato: una red pequeña que mira los trazos y dice a qué se parecen. Se entrena con tools/garabatos.py.
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
const N = 14, O = 4
interface Datos { h: number, W1: Int8Array, s1: Float32Array, b1: Float32Array, W2: Int8Array, s2: Float32Array, b2: Float32Array, m: number[][][][] }
let D: Datos | null = null
export const datos = () => {
  if (D) return D
  const f = [path.join(process.cwd(), 'data/garabatos.json.gz'), path.join(__dirname, '../data/garabatos.json.gz')].find(p => fs.existsSync(p))!, j = JSON.parse(zlib.gunzipSync(fs.readFileSync(f)).toString())
  const b = (s: string) => { const x = Buffer.from(s, 'base64'); return x.buffer.slice(x.byteOffset, x.byteOffset + x.length) as ArrayBuffer }
  return D = { h: j.h, W1: new Int8Array(b(j.w1)), s1: new Float32Array(b(j.s1)), b1: new Float32Array(b(j.b1)), W2: new Int8Array(b(j.w2)), s2: new Float32Array(b(j.s2)), b2: new Float32Array(b(j.b2)), m: j.m }
}
/** Tinta por orientación en una rejilla de 14x14, centrada y a escala. Cada trazo es [x, y, x, y…]. */
export const rasgos = (d: number[][]) => {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const s of d) for (let i = 0; i < s.length; i += 2) { x0 = Math.min(x0, s[i]); x1 = Math.max(x1, s[i]); y0 = Math.min(y0, s[i + 1]); y1 = Math.max(y1, s[i + 1]) }
  const k = (N - 2) / Math.max(x1 - x0, y1 - y0, 1e-6), ox = N / 2 - (x0 + x1) / 2 * k, oy = N / 2 - (y0 + y1) / 2 * k, g = new Float32Array(O * N * N)
  for (const s of d) for (let i = 2; i < s.length; i += 2) {
    const X = s[i - 2] * k + ox, Y = s[i - 1] * k + oy, dx = s[i] * k + ox - X, dy = s[i + 1] * k + oy - Y, L = Math.hypot(dx, dy); if (!L) continue
    const n = Math.max(1, Math.ceil(L / .35)), w = L / n, a = ((Math.atan2(dy, dx) / Math.PI * O) % O + O) % O, a0 = Math.floor(a), fa = a - a0
    for (let q = 0; q < n; q++) { const px = X + dx * (q + .5) / n - .5, py = Y + dy * (q + .5) / n - .5, fx = Math.floor(px), fy = Math.floor(py), ux = px - fx, uy = py - fy; for (let e = 0; e < 8; e++) { const x = fx + (e & 1), y = fy + (e >> 1 & 1); if (x < 0 || x >= N || y < 0 || y >= N) continue; g[((a0 + (e >> 2)) % O) * N * N + y * N + x] += w * (e & 1 ? ux : 1 - ux) * (e & 2 ? uy : 1 - uy) * (e & 4 ? fa : 1 - fa) } }
  }
  let t = 0; for (let i = 0; i < g.length; i++) { g[i] = Math.min(1.5, g[i]); t += g[i] * g[i] } t = Math.sqrt(t) + 1e-6; for (let i = 0; i < g.length; i++) g[i] = g[i] / t * 10
  return g
}
/** Parecido con cada palabra de DIBUJOS (sin normalizar). */
export const mira = (d: number[][]) => {
  const { h, W1, s1, b1, W2, s2, b2 } = datos(), x = rasgos(d), n = x.length, m = b2.length, a = new Float32Array(h), o = new Float32Array(m)
  for (let i = 0; i < h; i++) { let v = 0; for (let j = 0; j < n; j++) v += x[j] * W1[i * n + j]; a[i] = Math.max(0, v * s1[i] + b1[i]) }
  for (let i = 0; i < m; i++) { let v = 0; for (let j = 0; j < h; j++) v += a[j] * W2[i * h + j]; o[i] = v * s2[i] + b2[i] }
  return o
}
