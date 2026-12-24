import { CatmullRomCurve3, Vector3 } from 'three'
/** Trazado de cada circuito: puntos de control [x, z, altura]. No se cruza consigo mismo. */
const T: [number, number, number][][] = [
  [[0, 0, 0], [55, -2, 1], [104, 0, 4], [134, 22, 7], [128, 54, 8], [92, 62, 6], [66, 84, 3], [84, 116, 2], [70, 146, 3], [34, 142, 6], [18, 108, 9], [-14, 92, 10], [-34, 118, 7], [-70, 130, 3], [-104, 106, 1], [-98, 68, 0], [-64, 50, 0], [-84, 20, 1], [-60, -3, 1]],
  [[0, 0, 0], [60, 0, 0], [118, 2, 0], [136, 22, 0], [132, 62, 2], [108, 74, 4], [70, 68, 6], [48, 84, 6], [54, 116, 4], [40, 138, 2], [6, 136, 0], [-10, 110, 0], [-10, 74, 0], [-32, 56, 0], [-54, 76, 2], [-58, 118, 5], [-84, 136, 6], [-116, 118, 5], [-120, 70, 2], [-116, 24, 0], [-94, 2, 0], [-50, 0, 0]],
  [[0, 0, 3], [50, 2, 5], [90, -10, 9], [126, 4, 13], [130, 40, 15], [100, 54, 13], [62, 44, 10], [40, 64, 8], [62, 92, 8], [104, 94, 10], [122, 122, 12], [96, 152, 12], [50, 144, 9], [10, 120, 6], [-6, 84, 5], [-40, 76, 6], [-60, 104, 9], [-96, 112, 12], [-120, 82, 11], [-104, 46, 8], [-66, 36, 5], [-76, 6, 3], [-44, -8, 2]],
]
export const ANCHO = 13, MURO = ANCHO / 2 + 3.2
export interface Punto { x: number, y: number, z: number, tx: number, tz: number, py: number, k: number }
export const trazar = (n: number) => {
  // Se suaviza hasta que ninguna curva sea más cerrada que lo que un kart puede tomar
  const E = [1.05, 1.2, 1.2][n]; let V = new CatmullRomCurve3(T[n].map(([x, z, y]) => new Vector3(x * E, y, z * E)), true, 'centripetal').getSpacedPoints(180).slice(0, 180)
  for (let v = 0; v < 900; v++) {
    const m = V.length, w = new Float32Array(m); let mal = false
    for (let i = 0; i < m; i++) { const a = V[(i + m - 2) % m], b = V[i], d = V[(i + 2) % m], A = Math.hypot(b.x - a.x, b.z - a.z), B = Math.hypot(d.x - b.x, d.z - b.z), C = Math.hypot(d.x - a.x, d.z - a.z), S = Math.abs((b.x - a.x) * (d.z - a.z) - (b.z - a.z) * (d.x - a.x)) / 2; if (S > 1e-6 && A * B * C / (4 * S) < 17) { mal = true; for (let k = -7; k <= 7; k++) { const q = (i + k + m) % m; w[q] = Math.max(w[q], 1 - Math.abs(k) / 8) } } }
    if (!mal) break; V = V.map((p, i) => { const q = V[(i + m - 1) % m].clone().add(V[(i + 1) % m]).multiplyScalar(.5); return p.clone().lerp(q, w[i] * .5) })
  }
  const c = new CatmullRomCurve3(V.filter((_, i) => i % 3 === 0), true, 'centripetal'); c.arcLengthDivisions = 1200; const L = c.getLength(), N = Math.round(L / 1.6), P: Punto[] = []
  for (let i = 0; i < N; i++) { const p = c.getPointAt(i / N), t = c.getTangentAt(i / N), h = Math.hypot(t.x, t.z); P.push({ x: p.x, y: p.y, z: p.z, tx: t.x / h, tz: t.z / h, py: t.y / h, k: 0 }) }
  for (let i = 0; i < N; i++) { const a = P[(i + N - 3) % N], b = P[(i + 3) % N]; P[i].k = Math.asin(Math.max(-1, Math.min(1, a.tz * b.tx - a.tx * b.tz))) / (6 * L / N) }
  const paso = L / N
  const en = (s: number) => { s = ((s % L) + L) % L; const f = s / paso, i = Math.floor(f) % N, u = f - Math.floor(f), a = P[i], b = P[(i + 1) % N], m = (p: number, q: number) => p + (q - p) * u; return { x: m(a.x, b.x), y: m(a.y, b.y), z: m(a.z, b.z), tx: m(a.tx, b.tx), tz: m(a.tz, b.tz), py: m(a.py, b.py), k: m(a.k, b.k) } }
  /** Proyección sobre la pista cerca de `s`. lat > 0 es la derecha. */
  const proy = (x: number, z: number, s: number, r = 9) => { const i0 = Math.round((((s % L) + L) % L) / paso); let m = 1e9, bi = i0; for (let d = -r; d <= r; d++) { const i = (i0 + d + N * 2) % N, q = P[i], e = (x - q.x) ** 2 + (z - q.z) ** 2; if (e < m) { m = e; bi = i } } const q = P[bi], dx = x - q.x, dz = z - q.z, al = dx * q.tx + dz * q.tz; return { s: ((bi * paso + al) % L + L) % L, lat: -dx * q.tz + dz * q.tx, i: bi } }
  return { L, N, P, paso, en, proy }
}
export type Trazo = ReturnType<typeof trazar>
