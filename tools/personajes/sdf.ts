// Modelado por distancias: cada pieza es un volumen redondeado que luego se convierte en malla.
export type V = [number, number, number]
type F = (x: number, y: number, z: number) => number
export interface S { d: F, a: V, b: V }
const G = 1.75, caja = (a: V, b: V, k = 0): [V, V] => [[a[0] - k, a[1] - k, a[2] - k], [b[0] + k, b[1] + k, b[2] + k]]
const hy = Math.hypot, mn = Math.min, mx = Math.max
export const S = (d: F, a: V, b: V): S => ({ d, a, b })
/** Rotación en orden X, Y, Z. */
const mat = ([rx, ry, rz]: V) => { const [a, b, c, d, e, f] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)]; return [c * e, b * d * e - a * f, a * d * e + b * f, c * f, b * d * f + a * e, a * d * f - b * e, -d, b * c, a * c] }
/** Coloca una pieza hecha en el origen. */
export const pon = (s: S, p: V, r?: V): S => {
  if (!r) return S((x, y, z) => s.d(x - p[0], y - p[1], z - p[2]), [s.a[0] + p[0], s.a[1] + p[1], s.a[2] + p[2]], [s.b[0] + p[0], s.b[1] + p[1], s.b[2] + p[2]])
  const m = mat(r), a: V = [1e9, 1e9, 1e9], b: V = [-1e9, -1e9, -1e9]
  for (let i = 0; i < 8; i++) { const x = i & 1 ? s.b[0] : s.a[0], y = i & 2 ? s.b[1] : s.a[1], z = i & 4 ? s.b[2] : s.a[2], q = [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z]; for (let k = 0; k < 3; k++) { a[k] = mn(a[k], q[k] + p[k]); b[k] = mx(b[k], q[k] + p[k]) } }
  return S((x, y, z) => { x -= p[0]; y -= p[1]; z -= p[2]; return s.d(m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z) }, a, b)
}
export const esf = (p: V, r: number | V, rot?: V): S => {
  if (typeof r === 'number') return S((x, y, z) => hy(x - p[0], y - p[1], z - p[2]) - r, ...caja(p, p, r))
  const [a, b, c] = r, e = S((x, y, z) => { const k0 = hy(x / a, y / b, z / c), k1 = hy(x / a / a, y / b / b, z / c / c); return k1 < 1e-6 ? -mn(a, b, c) : k0 * (k0 - 1) / k1 }, [-a, -b, -c], [a, b, c]); return pon(e, p, rot)
}
/** Cápsula que cambia de grosor. */
export const cap = (p: V, q: V, r0: number, r1 = r0): S => { const [bx, by, bz] = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = bx * bx + by * by + bz * bz || 1e-9, R = mx(r0, r1); return S((x, y, z) => { const X = x - p[0], Y = y - p[1], Z = z - p[2], h = mx(0, mn(1, (X * bx + Y * by + Z * bz) / l)); return hy(X - bx * h, Y - by * h, Z - bz * h) - r0 - (r1 - r0) * h }, [mn(p[0], q[0]) - R, mn(p[1], q[1]) - R, mn(p[2], q[2]) - R], [mx(p[0], q[0]) + R, mx(p[1], q[1]) + R, mx(p[2], q[2]) + R]) }
export const bloque = (p: V, h: V, r = .02, rot?: V): S => pon(S((x, y, z) => { const a = Math.abs(x) - h[0] + r, b = Math.abs(y) - h[1] + r, c = Math.abs(z) - h[2] + r; return hy(mx(a, 0), mx(b, 0), mx(c, 0)) + mn(mx(a, b, c), 0) - r }, [-h[0], -h[1], -h[2]], h), p, rot)
/** Cilindro o cono parado sobre Y. */
export const cil = (p: V, r0: number, r1: number, h: number, r = .015, rot?: V): S => { const R = mx(r0, r1), pend = 1 / Math.sqrt(1 + ((r1 - r0) / (2 * h)) ** 2); return pon(S((x, y, z) => { const t = (y + h) / (2 * h), a = (hy(x, z) - (r0 + (r1 - r0) * t)) * pend + r, b = Math.abs(y) - h + r; return hy(mx(a, 0), mx(b, 0)) + mn(mx(a, b), 0) - r }, [-R, -h, -R], [R, h, R]), p, rot) }
export const aro = (p: V, R: number, r: number, rot?: V, plano = 1): S => pon(S((x, y, z) => hy(hy(x, z) - R, y / plano) - r, [-R - r, -r * plano, -R - r], [R + r, r * plano, R + r]), p, rot)
const cat = (l: V[], t: number): V => { const n = l.length - 1, i = mn(n - 1, Math.floor(t * n)), u = t * n - i, P = (k: number) => l[mx(0, mn(n, k))], [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; return [0, 1, 2].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3)) as V }
/** Tubo a lo largo de una curva; el grosor va de r0 a r1 o lo da una función. */
export const curva = (l: V[], r: number | ((t: number) => number), r1?: number, n = l.length * 5): S => { const R = typeof r === 'function' ? r : (t: number) => r + ((r1 ?? r) - r) * t, c = Array.from({ length: n }, (_, i) => cap(cat(l, i / n), cat(l, (i + 1) / n), R(i / n), R((i + 1) / n))); return une(.0, ...c) }
const juntaB = (l: S[]): [V, V] => [[0, 1, 2].map(k => mn(...l.map(s => s.a[k]))) as V, [0, 1, 2].map(k => mx(...l.map(s => s.b[k]))) as V]
/** Une fundiendo los bordes con radio k. */
export const une = (k: number, ...l: S[]): S => { const [a, b] = juntaB(l); return S((x, y, z) => { let d = l[0].d(x, y, z); for (let i = 1; i < l.length; i++) { const e = l[i].d(x, y, z); if (k) { const h = mx(0, k - Math.abs(d - e)) / k; d = mn(d, e) - h * h * k * .25 } else if (e < d) d = e } return d }, ...caja(a, b, k * .25)) }
export const resta = (k: number, s: S, ...l: S[]): S => S((x, y, z) => { let d = s.d(x, y, z); for (const q of l) { const e = -q.d(x, y, z), h = k ? mx(0, k - Math.abs(d - e)) / k : 0; d = mx(d, e) + h * h * k * .25 } return d }, s.a, s.b)
/** Lo que comparten las dos. */
export const corta = (k: number, s: S, ...l: S[]): S => { const a = [...s.a] as V, b = [...s.b] as V; for (const q of l) for (let i = 0; i < 3; i++) { a[i] = mx(a[i], q.a[i]); b[i] = mn(b[i], q.b[i]) } return S((x, y, z) => { let d = s.d(x, y, z); for (const q of l) { const e = q.d(x, y, z), h = k ? mx(0, k - Math.abs(d - e)) / k : 0; d = mx(d, e) + h * h * k * .25 } return d }, a, b) }
export const infla = (s: S, k: number): S => S((x, y, z) => s.d(x, y, z) - k, ...caja(s.a, s.b, k))
/** Copia al otro lado. */
export const par = (s: S): S => { const m = mx(Math.abs(s.a[0]), Math.abs(s.b[0])); return S((x, y, z) => s.d(Math.abs(x), y, z), [-m, s.a[1], s.a[2]], [m, s.b[1], s.b[2]]) }
/** Lámina curva: la piel de un volumen inflado, con grosor g. */
export const lamina = (s: S, k: number, g: number): S => S((x, y, z) => Math.abs(s.d(x, y, z) - k) - g, ...caja(s.a, s.b, k + g))
export const tramo = (y0: number, y1: number, ang?: [number, number, number]): S => { const f = (_x: number, y: number) => Math.abs(y - (y0 + y1) / 2) - (y1 - y0) / 2, s = S(f, [-G, y0, -G], [G, y1, G]); return ang ? pon(S(f, [-G, y0, -G], [G, y1, G]), [0, 0, 0], ang) : s }
/** Medio espacio: se queda lo que está hacia -n. */
export const lado = (n: V, w: number): S => { const l = hy(...n); return S((x, y, z) => (x * n[0] + y * n[1] + z * n[2]) / l - w, [-G, -.3, -G], [G, 3.6, G]) }
/** Bulto con ruido para pelo, musgo y roca. */
export const ruido = (s: S, amp: number, fr: number, est: V = [1, 1, 1]): S => S((x, y, z) => { const a = x * fr * est[0], b = y * fr * est[1], c = z * fr * est[2]; return s.d(x, y, z) - amp * (Math.sin(a + 1.3 * Math.sin(b * .7 + 2)) * Math.sin(b + 1.1 * Math.sin(c * .8)) * Math.sin(c + 1.2 * Math.sin(a * .9 + 1))) }, ...caja(s.a, s.b, amp))
/** Forma plana (contorno en XY) con grosor, para alas y emblemas. */
export const recorte = (l: number[][], g: number, r = .012, p: V = [0, 0, 0], rot?: V, comba?: (x: number, y: number) => number): S => { const xs = l.map(q => q[0]), ys = l.map(q => q[1]), n = l.length, z0 = comba ? .6 : 0; return pon(S((x, y, z) => { let d = 1e9, s = 1; for (let i = 0, j = n - 1; i < n; j = i++) { const ex = l[j][0] - l[i][0], ey = l[j][1] - l[i][1], wx = x - l[i][0], wy = y - l[i][1], t = mx(0, mn(1, (wx * ex + wy * ey) / (ex * ex + ey * ey))); d = mn(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2); const c1 = y >= l[i][1], c2 = y < l[j][1], c3 = ex * wy > ey * wx; if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s } const a = s * Math.sqrt(d) + r, b = Math.abs(z - (comba ? comba(x, y) : 0)) - g + r; return (hy(mx(a, 0), mx(b, 0)) + mn(mx(a, b), 0) - r) * (comba ? .8 : 1) }, [mn(...xs), mn(...ys), -g - z0], [mx(...xs), mx(...ys), g + z0]), p, rot) }

// ---------- Malla
export interface Malla { p: number[], n: number[], i: number[] }
export const grad = (s: S, x: number, y: number, z: number, e = .0015): V => { const a = s.d(x + e, y - e, z - e), b = s.d(x - e, y - e, z + e), c = s.d(x - e, y + e, z - e), d = s.d(x + e, y + e, z + e), g: V = [a - b - c + d, -a - b + c + d, -a + b - c + d], l = hy(...g) || 1; return [g[0] / l, g[1] / l, g[2] / l] }
/** Redes de superficie con salto de zonas vacías y ajuste fino de cada vértice. */
export const malla = (s: S, h: number): Malla => {
  const a = s.a.map(v => v - h * 1.6), N = [0, 1, 2].map(k => Math.ceil((s.b[k] - s.a[k] + h * 3.2) / h) + 1), [X, Y, Z] = N, D = new Float32Array(X * Y * Z).fill(1), id = (i: number, j: number, k: number) => i + X * (j + Y * k), B = 4
  for (let k = 0; k < Z; k += B) for (let j = 0; j < Y; j += B) for (let i = 0; i < X; i += B) { const m = B / 2, c = s.d(a[0] + (i + m) * h, a[1] + (j + m) * h, a[2] + (k + m) * h), lej = Math.abs(c) > h * B * 1.45; for (let w = k; w < mn(Z, k + B); w++) for (let v = j; v < mn(Y, j + B); v++) for (let u = i; u < mn(X, i + B); u++) D[id(u, v, w)] = lej ? c : s.d(a[0] + u * h, a[1] + v * h, a[2] + w * h) }
  const idx = new Int32Array(X * Y * Z).fill(-1), M: Malla = { p: [], n: [], i: [] }
  for (let k = 0; k < Z - 1; k++) for (let j = 0; j < Y - 1; j++) for (let i = 0; i < X - 1; i++) {
    const v = [D[id(i, j, k)], D[id(i + 1, j, k)], D[id(i, j + 1, k)], D[id(i + 1, j + 1, k)], D[id(i, j, k + 1)], D[id(i + 1, j, k + 1)], D[id(i, j + 1, k + 1)], D[id(i + 1, j + 1, k + 1)]]; let m = 0; for (let q = 0; q < 8; q++) if (v[q] < 0) m++; if (!m || m === 8) continue
    let x = 0, y = 0, z = 0, n = 0; for (let q = 0; q < 8; q++) for (const b of [1, 2, 4]) if (!(q & b)) { const A = v[q], C = v[q | b]; if ((A < 0) !== (C < 0)) { const t = A / (A - C); x += (q & 1) + (b === 1 ? t : 0); y += (q >> 1 & 1) + (b === 2 ? t : 0); z += (q >> 2 & 1) + (b === 4 ? t : 0); n++ } }
    x = a[0] + (i + x / n) * h; y = a[1] + (j + y / n) * h; z = a[2] + (k + z / n) * h; for (let r = 0; r < 3; r++) { const g = grad(s, x, y, z), d = mx(-h * .5, mn(h * .5, s.d(x, y, z))); x -= g[0] * d * .85; y -= g[1] * d * .85; z -= g[2] * d * .85 }
    idx[id(i, j, k)] = M.p.length / 3; M.p.push(x, y, z); M.n.push(...grad(s, x, y, z, h * .22))
  }
  const cara = (A: number, b: number, c: number, d: number, f: boolean) => { if (mn(A, b, c, d) < 0) return; f ? M.i.push(A, b, c, A, c, d) : M.i.push(A, c, b, A, d, c) }
  for (let k = 1; k < Z - 1; k++) for (let j = 1; j < Y - 1; j++) for (let i = 1; i < X - 1; i++) { const o = D[id(i, j, k)] < 0, I = (x: number, y: number, z: number) => idx[id(x, y, z)]; if (o !== D[id(i + 1, j, k)] < 0) cara(I(i, j - 1, k - 1), I(i, j, k - 1), I(i, j, k), I(i, j - 1, k), o); if (o !== D[id(i, j + 1, k)] < 0) cara(I(i - 1, j, k - 1), I(i - 1, j, k), I(i, j, k), I(i, j, k - 1), o); if (o !== D[id(i, j, k + 1)] < 0) cara(I(i - 1, j - 1, k), I(i, j - 1, k), I(i, j, k), I(i - 1, j, k), o) }
  return M
}
