import * as T from 'three'
import * as BGU from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { rng } from './kit'
import { vesti } from './isla'

/** Figuras de juguete del valle: todo se modela aquí, redondo y con relieve, sin archivos aparte. */
type G = T.BufferGeometry
type V3 = [number, number, number]
/** Acabado de cada parte: decide relieve y brillo en el material. */
export const LISO = 0, HOJA = 1, CORTEZA = 2, PIEDRA = 3, LANA = 4, METAL = 5, GUIJARRO = 3.3
const K = new T.Color(), K2 = new T.Color(), v = new T.Vector3(), nor = (g: G) => { for (const q of Object.keys(g.attributes)) if (q !== 'position') g.deleteAttribute(q); const m = BGU.mergeVertices(g, 1e-4); m.computeVertexNormals(); return m }
/** Color y acabado por vértice. `sombra` oscurece hacia abajo, como la luz que no llega al pie. */
export const tinte = (g: G, c: number, t = LISO, sombra = 0) => {
  const x = g.index ? g.toNonIndexed() : g, p = x.attributes.position, n = p.count, a = new Float32Array(n * 3), b = new Float32Array(n).fill(t); if (!x.attributes.normal) x.computeVertexNormals()
  K.set(c); x.computeBoundingBox(); const y0 = x.boundingBox!.min.y, h = Math.max(.001, x.boundingBox!.max.y - y0)
  for (let i = 0; i < n; i++) { const k = 1 - sombra * (1 - Math.min(1, (p.getY(i) - y0) / h * 1.5)); a.set([K.r * k, K.g * k, K.b * k], i * 3) }
  x.setAttribute('color', new T.BufferAttribute(a, 3)); x.setAttribute('aT', new T.BufferAttribute(b, 1)); for (const q of Object.keys(x.attributes)) if (!['position', 'normal', 'color', 'aT'].includes(q)) x.deleteAttribute(q); return x
}
export const junta = (l: G[]) => BGU.mergeVertices(BGU.mergeGeometries(l.map(g => g.index ? g.toNonIndexed() : g))!, 1e-4)
/** Bola deformable con normales suaves. */
export const bola = (r: number, d = 2, f?: (p: T.Vector3) => void) => { const g = new T.IcosahedronGeometry(r, d); if (!f) return g; const p = g.attributes.position; for (let i = 0; i < p.count; i++) { f(v.fromBufferAttribute(p, i)); p.setXYZ(i, v.x, v.y, v.z) } return nor(g) }
export const caja = (x: number, y: number, z: number, r = .08) => new RoundedBoxGeometry(x, y, z, 1, r)
/** Tubo por puntos, con grosor variable. */
export const tubo = (pts: V3[], r0: number, r1 = r0, lados = 8, seg = pts.length * 4) => { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), g = new T.TubeGeometry(c, seg, 1, lados), p = g.attributes.position; for (let i = 0; i <= seg; i++) { const o = c.getPointAt(i / seg), r = r0 + (r1 - r0) * i / seg; for (let j = 0; j <= lados; j++) { const k = i * (lados + 1) + j; v.fromBufferAttribute(p, k).sub(o).multiplyScalar(r).add(o); p.setXYZ(k, v.x, v.y, v.z) } } g.computeVertexNormals(); return g }
/** Roca blanda: bola con lomas, base plana. */
const canto = (rx: number, ry: number, rz: number, s: number, d = 4) => bola(1, d, p => { const k = 1 + .13 * Math.sin(p.x * 2.6 + s) * Math.cos(p.z * 2.9 - s * 2) + .08 * Math.sin(p.y * 5 + p.x * 3 + s * 3) + .05 * Math.sin(p.z * 7 + s); p.multiplyScalar(k); p.set(p.x * rx, Math.max(-.35, p.y) * ry, p.z * rz) })
// ---------- Copas de hojas encimadas
const hoja = (out: { p: number[], n: number[], c: number[] }, o: T.Vector3, d: T.Vector3, L: number, w: number, giro: number, c: T.Color) => {
  const t = new T.Vector3(0, -1, 0).addScaledVector(d, d.y); if (t.lengthSq() < .05) t.set(Math.cos(giro), 0, Math.sin(giro)).addScaledVector(d, -d.dot(t)); t.normalize().applyAxisAngle(d, Math.sin(giro * 7) * .45)
  const s = new T.Vector3().crossVectors(d, t), q = (a: number, b: number, h: number) => o.clone().addScaledVector(t, a * L).addScaledVector(s, b * w).addScaledVector(d, h * L)
  const B = q(-.45, 0, -.05), M = q(.05, 0, .17), I = q(-.12, -.92, .02), D = q(-.12, .92, .02), I2 = q(.32, -.74, .1), D2 = q(.32, .74, .1), P = q(.62, 0, .16), nn = (a: number, b: number) => d.clone().addScaledVector(s, a).addScaledVector(t, b).normalize()
  const nB = nn(0, -.3), nM = nn(0, 0), nI = nn(-.7, 0), nD = nn(.7, 0), nP = nn(0, .45)
  for (const [A, X, Z, a, x, z, ka, kx, kz] of [[B, I, M, nB, nI, nM, .6, .8, 1], [B, M, D, nB, nM, nD, .6, 1, .8], [I, I2, M, nI, nI, nM, .8, 1, 1], [M, D2, D, nM, nD, nD, 1, 1, .8], [I2, P, M, nI, nP, nM, 1, 1.22, 1], [M, P, D2, nM, nP, nD, 1, 1.22, 1]] as [T.Vector3, T.Vector3, T.Vector3, T.Vector3, T.Vector3, T.Vector3, number, number, number][])
    for (const [e, m, k] of [[A, a, ka], [X, x, kx], [Z, z, kz]] as [T.Vector3, T.Vector3, number][]) { out.p.push(e.x, e.y, e.z); out.n.push(m.x, m.y, m.z); out.c.push(c.r * k, c.g * k, c.b * k) }
}
const cierra = (o: { p: number[], n: number[], c: number[] }) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(o.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(o.c, 3)); g.setAttribute('aT', new T.Float32BufferAttribute(new Float32Array(o.p.length / 3).fill(HOJA), 1)); return g }
type Tono = [number, number, number]
/** Densidad de hojas: 1 normal, menos en equipos modestos. */
export const DET = { v: 1 }
/** Racimo redondo: un corazón oscuro cubierto de hojas. Se omiten las que quedarían dentro de otro racimo. */
const copa = (bolas: [number, number, number, number][], L: number, [osc, med, cla]: Tono, R: () => number) => {
  const o = { p: [], n: [], c: [] } as { p: number[], n: number[], c: number[] }, yM = Math.max(...bolas.map(b => b[1] + b[3])), ym = Math.min(...bolas.map(b => b[1] - b[3]))
  bolas.forEach(([x, y, z, r], bi) => { const n = Math.round(15.5 * DET.v * r * r / (L * L)); for (let i = 0; i < n; i++) { const h = 1 - 2 * (i + .5) / n; if (h < -.62) break; const a = i * 2.39996 + bi, s = Math.sqrt(1 - h * h), d = new T.Vector3(Math.cos(a) * s, h, Math.sin(a) * s), q = new T.Vector3(x, y, z).addScaledVector(d, r); if (bolas.some((b, j) => j !== bi && Math.hypot(q.x - b[0], q.y - b[1], q.z - b[2]) < b[3] * .88)) continue; const k = Math.min(1, Math.max(0, (q.y - ym) / (yM - ym) * 1.05 + (R() - .5) * .35)); K.set(osc).lerp(K2.set(med), Math.min(1, k * 2)); if (k > .5) K.lerp(K2.set(cla), k * 2 - 1); hoja(o, q, d, L * (.85 + R() * .35), L * .42, a, K) } })
  return [cierra(o), ...bolas.map(([x, y, z, r]) => tinte(bola(r * .95, 1), osc, HOJA).translate(x, y, z))]
}

// ---------- Caras y manoplas
/** Hasta dónde llega una figura hacia +z en un punto de su frente. */
const frente = (g: G, x: number, y: number) => { const p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, k = (i: number) => ix ? ix.getX(i) : i; let m = -1e3; for (let i = 0; i < n; i += 3) { const a = k(i), b = k(i + 1), c = k(i + 2), ax = p.getX(a), ay = p.getY(a), bx = p.getX(b) - ax, by = p.getY(b) - ay, cx = p.getX(c) - ax, cy = p.getY(c) - ay, d = bx * cy - by * cx; if (Math.abs(d) < 1e-9) continue; const u = ((x - ax) * cy - (y - ay) * cx) / d, w = (bx * (y - ay) - by * (x - ax)) / d; if (u >= 0 && w >= 0 && u + w <= 1) m = Math.max(m, p.getZ(a) * (1 - u - w) + p.getZ(b) * u + p.getZ(c) * w) } return m < -999 ? 0 : m }
type Humor = 'feliz' | 'dormido' | 'susto' | 'necio'
const OJO = 0x15101c
/** Cara de caricatura: ojos ovalados, brillo y boca. Mira hacia +z. */
export const cara = (x: number, y: number, z: number | G, e: number, h: Humor, chapas = 0xff7a6a, alza = 0) => {
  const l: G[] = [], ap = h === 'susto' ? 1.15 : 1
  for (const s of [-1, 1]) {
    if (h === 'dormido') l.push(tinte(new T.TorusGeometry(.15, .038, 6, 12, Math.PI).rotateZ(Math.PI), OJO).translate(s * .27, .12, 0))
    else { l.push(tinte(new T.SphereGeometry(.17, 12, 8).scale(.68 * ap, 1.32 * ap, .5), OJO).translate(s * .25, .14, 0), tinte(new T.SphereGeometry(.05, 6, 4).scale(1, 1.25, .5), 0xffffff).translate(s * .25 + .035, .26, .075)); if (h === 'necio') l.push(tinte(new T.CapsuleGeometry(.05, .22, 2, 6).rotateZ(Math.PI / 2 + s * .42), 0x3a2a30).translate(s * .26, .42, .05)) }
    if (chapas) l.push(tinte(new T.SphereGeometry(.1, 8, 5).scale(1.2, .75, .3), chapas).translate(s * .46, -.12, -.03))
  }
  if (h === 'feliz') l.push(tinte(new T.SphereGeometry(.24, 14, 5, 0, 6.283, Math.PI / 2, Math.PI / 2).scale(1.05, 1, .42), 0x3a1018).translate(0, -.13, .01), tinte(new T.SphereGeometry(.13, 8, 5).scale(1.1, .6, .5), 0xff5a6e).translate(0, -.27, .045), tinte(caja(.34, .07, .05, .02), 0xffffff).translate(0, -.155, .09))
  else if (h === 'susto') l.push(tinte(new T.SphereGeometry(.15, 10, 7).scale(.85, 1.2, .5), 0x3a1018).translate(0, -.28, 0))
  else if (h === 'dormido') l.push(tinte(new T.SphereGeometry(.07, 10, 8).scale(1, .9, .5), 0x3a1018).translate(.03, -.2, .02))
  else l.push(tinte(new T.TorusGeometry(.17, .04, 6, 12, Math.PI), OJO).translate(0, -.32, .02))
  return l.map(g => { g.scale(e, e, e).rotateX(-alza); if (typeof z === 'number') return g.translate(x, y, z); g.computeBoundingBox(); const c = g.boundingBox!.getCenter(new T.Vector3()); return g.translate(x, y, frente(z, x + c.x, y + c.y) - .015 * e) })
}
/** Brazo delgado con manopla tejida. */
const manopla = (de: V3, por: V3, a: V3, e: number, c: number, piel = 0x3a2a24) => { const s = Math.sign(a[0] - de[0]) || 1; return [tinte(tubo([de, por, a], .055 * e, .05 * e, 5, 6), piel, CORTEZA), ...[tinte(bola(.24, 2, p => { p.y *= 1.2; p.z *= .75 }), c, LANA).translate(0, .2, 0), tinte(bola(.1, 1).scale(1, 1.5, .9).rotateZ(-s * -.9), c, LANA).translate(-s * .24, .16, .02), tinte(new T.TorusGeometry(.16, .075, 6, 10).rotateX(Math.PI / 2), 0xfff4e2, LANA).translate(0, -.06, 0)].map(g => g.scale(e, e, e).rotateZ(-s * .35).translate(...a))] }
const bufanda = (y: number, r: number, c: number, c2: number) => [tinte(new T.TorusGeometry(r, r * .3, 6, 14).rotateX(Math.PI / 2).scale(1, .9, 1), c, LANA).translate(0, y, 0), tinte(caja(r * .55, r * 1.35, r * .24, r * .1).rotateZ(-.18), c, LANA).translate(r * .55, y - r * .72, r * .95), tinte(caja(r * .57, r * .24, r * .27, r * .08).rotateZ(-.18), c2, LANA).translate(r * .47, y - r * 1.12, r * .95)]

const VERDE: Tono = [0x1f6a1e, 0x4fae24, 0xa6de3c], PINO: Tono = [0x0f4f3a, 0x1f8a55, 0x6fce6a], FUEGO: Tono = [0xa8300f, 0xf0641a, 0xffb53a], ORO: Tono = [0xb8690c, 0xf7ae18, 0xffe564], MORA: Tono = [0x8a1f3a, 0xe0405a, 0xff9a7a]
const troncoG = (h: number, r: number, c: number, s: number) => { const g = new T.CylinderGeometry(r * .72, r, h, 14, 6).translate(0, h / 2, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h, a = Math.atan2(p.getZ(i), p.getX(i)), pie = Math.pow(1 - y, 5), k = 1 + pie * (.5 + .4 * Math.cos(a * 5 + s)) + .05 * Math.sin(a * 4 + y * 5 + s); p.setX(i, p.getX(i) * k + Math.sin(y * 2.4 + s) * r * .22 * y); p.setZ(i, p.getZ(i) * k) } return tinte(nor(g), c, CORTEZA, .3) }
const arbol = (s: number, t: Tono, h: Humor | null) => { const R = rng(s), l: G[] = [troncoG(3.1, .42, 0x8a5a34, s)], b: [number, number, number, number][] = [[0, 4.75, 0, 1.55]]; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + s, r = 1.02 + R() * .3; b.push([Math.cos(a) * 1.35, 3.75 + R() * .5, Math.sin(a) * 1.25, r]) } b.push([.3, 5.75, -.1, 1.1]); l.push(...copa(b, .52 / Math.sqrt(DET.v), t, R)); for (const q of [1, -1]) l.push(tinte(tubo([[0, 1.9, 0], [q * .5, 2.5, .1], [q * .95, 3.1, .15]], .17, .1), 0x8a5a34, CORTEZA)); if (h) { l.push(...cara(.02, 1.6, l[0], .78, h, 0xe8825a), ...manopla([.3, 1.35, .1], [.85, 1.05, .3], [1.15, 1.55, .45], .95, 0xe2403a), ...manopla([-.3, 1.35, .1], [-.85, 1.15, .3], [-1.2, 1.75, .4], .95, 0xe2403a)) } return junta(l) }
/** Pino de faldones: hojas gordas y caídas en pisos. */
const pino = (s: number, t: Tono, h: Humor | null, alto = 5.9, ancho = 1.85) => {
  const R = rng(s), o = { p: [], n: [], c: [] } as { p: number[], n: number[], c: number[] }, l: G[] = [troncoG(1.6, .34, 0x7a4a2c, s)], N = 5, y0 = h ? 1.35 : 1
  for (let k = 0; k < N; k++) { const f = k / (N - 1), r = ancho * (1 - f * .74), y = y0 + (alto - y0) * (k / N) * .98, H = (alto - y0) / N * 1.75
    const HC = k === N - 1 ? H * .72 : H; l.push(tinte(new T.ConeGeometry(r * .84, HC, 14).translate(0, y + HC / 2, 0), t[0], HOJA))
    for (let j = 0; j < 3; j++) { const q = j / 3, rr = r * (1 - q * (k === N - 1 ? .85 : .62)), n = Math.max(7, Math.round(rr * 8 * Math.sqrt(DET.v))); for (let i = 0; i < n; i++) { const a = (i + j * .5) / n * 6.283 + k, d = new T.Vector3(Math.cos(a), .62, Math.sin(a)).normalize(), p = new T.Vector3(Math.cos(a) * rr * .93, y + H * q * .62 + .08, Math.sin(a) * rr * .93); K.set(t[0]).lerp(K2.set(t[1]), .45 + q * .5 + R() * .25); if (R() < .25 + f * .3) K.lerp(K2.set(t[2]), .55); hoja(o, p, d, r * .3 + .3, .19 + r * .06, a, K) } } }
  l.push(cierra(o)); if (h) l.push(...cara(0, 2.05, ancho * .84, .82, h), ...bufanda(1.32, .5, 0xe2403a, 0xfff0d8), ...manopla([1.05, 1.8, .7], [1.6, 1.5, 1], [1.85, 2.05, 1.1], 1, 0xffb52e), ...manopla([-1.05, 1.8, .7], [-1.6, 1.55, 1], [-1.85, 1.75, 1.15], 1, 0xffb52e)); return junta(l)
}
const seco = (s: number, h: Humor | null, alto = 4.4) => { const l: G[] = [troncoG(alto * .62, .42, 0x8d7f9a, s)], y = alto * .58, r = (de: V3, m: V3, a: V3, g: number) => l.push(tinte(tubo([de, m, a], g, g * .35, 8), 0x8d7f9a, CORTEZA), tinte(bola(g * .5, 1), 0xa99bb8, CORTEZA).translate(...a)); const q = Math.sin(s) * .2; r([0, y, 0], [.7, y + .6, .1], [1.25, y + 1.35 + q, .2], .24); r([0, y, 0], [-.6, y + .8, -.1], [-.85, y + 1.8 + q, 0], .26); r([.75, y + .62, .1], [1.25, y + .6, .3], [1.6, y + .95, .3], .12); r([-.65, y + .9, 0], [-1.15, y + 1, .2], [-1.5, y + 1.45, .3], .13); r([0, y, 0], [.12, y + .9, -.2], [.25, y + 1.7, -.3], .2)
  l.push(...[[.1, 1.3, -.42], [-.4, .5, .15]].map(([x, yy, z]) => tinte(new T.SphereGeometry(.24, 12, 6, 0, 6.283, 0, 1.6).scale(1.2, .55, 1), 0x7fe0d8).translate(x, yy, z))); if (h) l.push(...cara(.03, alto * .36, l[0], .82, h, 0x9a78c8)); return junta(l) }
const roca = (s: number, rx: number, ry: number, rz: number, h: Humor | null, c = 0xa8a8ae) => { const l: G[] = [tinte(canto(rx, ry, rz, s), c, PIEDRA, .35), tinte(canto(rx * .42, ry * .45, rz * .42, s + 2, 3), 0x94949c, PIEDRA, .35).translate(rx * .85, 0, rz * .45)]; l.push(); if (h) l.push(...cara(-rx * .05, ry * .56, l[0], .8 * Math.min(1.35, rx), h, 0xe89aa8, .5)); return junta(l) }
const hongoG = (e: number, c: number) => [tinte(new T.CylinderGeometry(.1, .15, .5, 12).translate(0, .25, 0), 0xfff0d6), tinte(new T.SphereGeometry(.34, 14, 7, 0, 6.283, 0, 1.75).scale(1, .82, 1).translate(0, .44, 0), c), ...[[0, 0], [1, .8], [2.6, .85], [4.3, .8], [5.4, .9]].map(([a, r]) => tinte(new T.SphereGeometry(.07, 6, 3).scale(1, .5, 1).rotateZ(-r).translate(Math.sin(r) * .32, .44 + Math.cos(r) * .275, 0).rotateY(a), 0xfff6e0))].map(g => g.scale(e, e, e))
export const crearHongos = () => junta([...hongoG(1, 0x3f8cff), ...hongoG(.66, 0x7a5cff).map(g => g.rotateZ(.16).translate(.42, 0, .15)), ...hongoG(.5, 0x3f8cff).map(g => g.rotateZ(-.2).translate(-.32, 0, .24))])
export const crearFlor = () => junta([tinte(new T.CylinderGeometry(.014, .018, .34, 5).translate(0, .17, 0), 0x4f9a2a), ...[0, 1, 2, 3, 4, 5].map(i => tinte(new T.SphereGeometry(.07, 5, 3).scale(1.25, .35, .75).translate(.1, .35, 0).rotateY(i * 1.047), 0xffffff)), tinte(new T.SphereGeometry(.06, 6, 4).scale(1, .7, 1).translate(0, .37, 0), 0xffc21a)])

// ---------- Construcciones
const tocon = () => { const t0 = troncoG(1, .72, 0x9a6438, 2), l: G[] = [t0, tinte(new T.CylinderGeometry(.56, .56, .05, 20).translate(.1, 1, 0), 0xf0cc92), ...[.14, .28, .42].map(r => tinte(new T.TorusGeometry(r, .02, 5, 20).rotateX(Math.PI / 2), 0xb98548).translate(.1, 1.025, 0)), ...cara(0, .55, t0, .68, 'dormido', 0xe8825a), ...hongoG(.6, 0xff5a3a).map(g => g.translate(.95, 0, .3))]; return junta(l) }
/** Lo que queda de un árbol talado. */
export const crearTocon = (c: number) => junta([troncoG(.5, .42, c, 3), tinte(new T.CylinderGeometry(.31, .31, .05, 16).translate(0, .5, 0), 0xf5d199), ...[.1, .2].map(r => tinte(new T.TorusGeometry(r, .016, 4, 14).rotateX(Math.PI / 2), 0xc98f50).translate(0, .525, 0))])
/** Bocado: un panecillo relleno de moras. */
export const crearBocado = () => junta([tinte(bola(.19, 2).scale(1.15, .8, 1), 0xe8a24a, LANA), tinte(new T.TorusGeometry(.17, .045, 6, 14).rotateX(Math.PI / 2).scale(1.15, 1, 1), 0xff3d5a).translate(0, .01, 0), ...[0, 2, 4].map(a => tinte(new T.SphereGeometry(.05, 8, 6), 0xff2f52).translate(Math.cos(a) * .08, .15, Math.sin(a) * .08))]).scale(1.6, 1.6, 1.6)
const carpa = (c: number) => { const l: G[] = [], g = new T.CylinderGeometry(.1, 1.75, 3.1, 40, 14, true).translate(0, 1.55, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 3.1, a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + .09 * Math.cos(a * 8) * (1 - y) - .16 * Math.sin(y * Math.PI); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k) } const t = tinte(nor(g), 0xffffff, LANA, .2), q = t.attributes.position, k = t.attributes.color; for (let i = 0; i < q.count; i += 3) { const a = Math.atan2(q.getZ(i) + q.getZ(i + 1) + q.getZ(i + 2), q.getX(i) + q.getX(i + 1) + q.getX(i + 2)); K.set(Math.floor((a + 3.1416) / 6.2832 * 8) % 2 ? c : 0xffefd2); for (let j = 0; j < 3; j++) { const m = k.getX(i + j); k.setXYZ(i + j, K.r * m, K.g * m, K.b * m) } }
  l.push(t, tinte(new T.SphereGeometry(.75, 18, 12).scale(.8, 1.25, .5), 0x2a1822).translate(0, .75, 1.28), ...[-1, 1].map(s => tinte(bola(.34, 2).scale(.55, 2.1, .5).rotateZ(s * .3), c, LANA).translate(s * .62, .75, 1.52)), tinte(bola(.19, 2), 0xffc53a, METAL).translate(0, 3.2, 0), ...[.4, 2, 3.6, 5.2].map(a => tinte(tubo([[Math.cos(a) * .95, 1.4, Math.sin(a) * .95], [Math.cos(a) * 2.05, .08, Math.sin(a) * 2.05]], .025, .025, 5), 0xf0d8a8)), tinte(caja(.5, .42, .05, .02).rotateX(-.36).rotateY(.9), 0x4fb0e0, LANA).translate(.88, 1.35, .72)); return junta(l) }
const columna = (s: number) => { const g = new T.CylinderGeometry(.3, .34, 1.3, 32, 8).translate(0, .8, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 - .07 * Math.abs(Math.cos(a * 6)); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); if (p.getY(i) > 1.4) p.setY(i, p.getY(i) + Math.sin(a * 2 + s) * .22) } return junta([tinte(nor(g), 0xf2ead8, PIEDRA, .2), tinte(caja(.95, .2, .95, .07).translate(0, .1, 0), 0xe0d4bc, PIEDRA), tinte(new T.TorusGeometry(.35, .07, 8, 22).rotateX(Math.PI / 2).translate(0, .26, 0), 0xf2ead8, PIEDRA)]) }
const cajas = () => { const una = (e: number, c: number) => [tinte(caja(e, e, e, .1), c, CORTEZA), ...[-1, 1].flatMap(s => [tinte(caja(e * 1.06, e * .16, e * .1, .03).translate(0, s * e * .42, e * .5), 0xe8b06a, CORTEZA), tinte(caja(e * .16, e * .9, e * .1, .03).translate(s * e * .42, 0, e * .5), 0xe8b06a, CORTEZA), tinte(caja(e * .1, e * .16, e * 1.06, .03).translate(s * e * .5, e * .42, 0), 0xe8b06a, CORTEZA)]), tinte(caja(e * .15, e * 1, e * .08, .03).rotateZ(.75).translate(0, 0, e * .49), 0xe8b06a, CORTEZA)]; return junta([...una(1.1, 0xb87a40).map(g => g.rotateY(.1).translate(-.6, .55, 0)), ...una(1, 0xa86a38).map(g => g.rotateY(-.25).translate(.62, .5, .1)), ...una(.9, 0xc4884a).map(g => g.rotateY(.35).translate(-.05, 1.52, 0))]) }
const ladrillos = (R: () => number, r: number, y0: number, n: number, c: number[], cond: (a: number, y: number) => boolean) => { const l: G[] = []; for (let f = 0; f < n; f++) { const m = 18; for (let i = 0; i < m; i++) { const a = (i + f % 2 * .5) / m * 6.283, y = y0 + f * .46; if (!cond(a, y)) continue; l.push(tinte(caja(r * 6.283 / m * .97, .44, .5, .09), c[Math.floor(R() * c.length)], PIEDRA).rotateX(0).translate(0, y, r).rotateY(a)) } } return l }
/** Casa redonda en ruinas, con la puerta en +z. */
const ruina = (s: number) => { const R = rng(s), l: G[] = ladrillos(R, 2.5, .22, 8, [0xf0d9ae, 0xe4c593, 0xf7e6c4], (a, y) => !(Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < .36 && y < 2.3) && y < 1.7 + 2.1 * (.5 + .5 * Math.cos(a - 2.6)) + Math.sin(a * 5) * .35); l.push(tinte(new T.CylinderGeometry(2.45, 2.45, .1, 28).translate(0, .06, 0), 0xc99a68, PIEDRA), ...[[1, 1.9, 0], [.5, 2.7, .3], [-.2, 3.2, .1]].map(([x, y, a]) => tinte(new T.CylinderGeometry(.14, .16, 3.6, 10).rotateZ(1.35 + a * .3).rotateY(.6), 0x9a6238, CORTEZA).translate(x, y - .2, -1)), ...[[-1.8, 2.7], [2.6, 2.2], [3, .8]].map(([x, z], i) => tinte(caja(.7, .44, .5, .1).rotateY(i * 1.3), 0xe4c593, PIEDRA).translate(x, .2, z))); return junta(l) }
const torre = () => { const R = rng(8), g = new T.CylinderGeometry(1.45, 2.05, 5.6, 32, 10).translate(0, 2.8, 0), l: G[] = [tinte(g, 0xfbeed2, PIEDRA, .2), ...ladrillos(R, 1.98, .22, 2, [0xb9a6c0, 0xa592b0], a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) > .32)]
  l.push(...copa([[0, 5.4, 0, 1.75]], .5, [0xa82f1c, 0xe8492a, 0xff8a4a], R), tinte(bola(.24, 2), 0xffc53a, METAL).translate(0, 7.55, 0), tinte(new T.CylinderGeometry(.62, .62, .3, 24, 1, false, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2).translate(0, 1.4, 1.75), 0x9a5c30, CORTEZA), tinte(caja(1.24, 1.4, .3, .05).translate(0, .7, 1.82), 0x9a5c30, CORTEZA), tinte(bola(.08, 1), 0xffc53a, METAL).translate(.36, .85, 2.02), ...cara(0, 3.15, 1.73, 1.35, 'susto', 0xff9a8a)); return junta(l) }
/** Aspas aparte, para que giren. Van en el eje z. */
export const crearAspas = () => junta([tinte(bola(.32, 2), 0xffc53a, METAL), ...[0, 1, 2, 3].flatMap(i => [tinte(caja(.16, 3.3, .14, .05).translate(0, 1.7, 0), 0x9a5c30, CORTEZA), tinte(caja(.95, 2.3, .07, .03).translate(.42, 2.1, .02), i % 2 ? 0xffefd2 : 0x4fb0e0, LANA), ...[1.1, 1.85, 2.6].map(y => tinte(caja(1, .08, .11, .03).translate(.42, y, .03), 0x9a5c30, CORTEZA))].map(g => g.rotateZ(i * Math.PI / 2)))])
const suaviza = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Cueva con cara: la boca es la entrada de la mina, mira a +z. */
const mina = () => { const mole = canto(4.3, 5, 4.4, 1.3, 9).translate(0, .4, -.6), pp = mole.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i), t = 3 - y * .2, k = suaviza(3.4, 2.5, Math.abs(x)); if (z > .2 && y < 5.2) pp.setZ(i, z + ((z > 1.2 ? t : z) - z) * k) } mole.computeVertexNormals(); const l: G[] = [tinte(mole, 0xa5a3aa, PIEDRA, .35), tinte(canto(1.8, 2.1, 1.6, 4, 4), 0x908e98, PIEDRA, .35).translate(3.6, .2, 1.4), tinte(canto(1.5, 1.6, 1.4, 6, 4), 0xa5a3aa, PIEDRA, .35).translate(-3.7, .1, 1.8)]
  l.push(tinte(new T.SphereGeometry(1.5, 24, 16).scale(1.12, 1.15, .7), 0x1c1226).translate(0, 1.15, 2.5), tinte(new T.TorusGeometry(1.62, .3, 10, 28, Math.PI).scale(1.06, 1.12, 1), 0x9a6238, CORTEZA).rotateX(-.12).translate(0, 1.15, 3.05), ...[-1, 1].map(s => tinte(new T.CylinderGeometry(.3, .34, 1.3, 12), 0x9a6238, CORTEZA).translate(s * 1.72, .6, 3.1)), ...[-.9, -.32, .32, .9].map(x => tinte(caja(.5, .55, .24, .11), 0xfff6e4).translate(x, 2.42 - Math.abs(x) * .45, 3.3)))
  for (const s of [-1, 1]) l.push(tinte(new T.SphereGeometry(.72, 20, 16).scale(.85, 1.15, .55), 0xffffff).rotateX(-.3).translate(s * .95, 4.05, 2.35), tinte(new T.SphereGeometry(.4, 16, 12).scale(.8, 1.25, .5), OJO).rotateX(-.3).translate(s * .95 + .06, 4.05, 2.66), tinte(new T.SphereGeometry(.11, 8, 6), 0xffffff).translate(s * .95 + .16, 4.36, 2.78), tinte(caja(.12, .1, 4, .04), 0xa8b2c8, METAL).translate(s * .5, .12, 5)); for (let i = 0; i < 5; i++) l.push(tinte(caja(1.6, .12, .3, .05), 0x9a6238, CORTEZA).translate(0, .05, 3.6 + i * .75))
  l.push(); return junta(l) }
const pico = (s: number, r: number, h: number, hu: Humor) => { const g = bola(1, 6, p => { const y = (p.y + 1) / 2, k = (1 - y * .52) * (1 + .1 * Math.sin(p.x * 4 + s) + .09 * Math.cos(p.z * 5 + y * 6)); p.set(p.x * r * k * 1.1, Math.max(0, y - .12) * h * 1.12 + .2 * Math.sin(p.x * 3 + s) * y, p.z * r * k * 1.1) }); return junta([tinte(g, 0xb0aeb4, PIEDRA, .3), tinte(canto(r * .5, h * .33, r * .5, s, 4), 0x9a98a0, PIEDRA, .35).translate(-r * .8, 0, r * .55), ...cara(0, h * .5, g, 1.9, hu, 0xe89aa8, .3)]) }
const gemas = () => { const l: G[] = [tinte(canto(1.05, .75, .95, 3, 4), 0x94929c, PIEDRA, .35)]; for (const [x, z, h, a, b, c] of [[0, 0, 1.7, .05, 0, 0x4fd8ff], [.5, .2, 1.2, -.35, .15, 0x7ae6ff], [-.5, .1, 1.3, .34, .1, 0x3fb4ff], [.1, .5, .9, 0, .45, 0x9af0ff], [-.25, -.45, 1.1, .15, -.35, 0x5ac8ff]]) l.push(tinte(new T.CylinderGeometry(.13, .25, h, 6).toNonIndexed(), c, METAL).translate(0, h / 2, 0).rotateX(b).rotateZ(a).translate(x, .35, z), tinte(new T.ConeGeometry(.13, .22, 6).toNonIndexed(), 0xd8faff, METAL).translate(0, h + .11, 0).rotateX(b).rotateZ(a).translate(x, .35, z)); return junta(l) }

/** Cada cosa del mapa: variantes, tamaño del modelo que reemplaza y si tiene cara (entonces mira a la cámara). */
export interface Pieza { f: (() => G)[], e: number, cara?: boolean[], viento?: number, gira?: boolean }
export const PIEZAS: Record<string, Pieza> = {
  tree_single_A: { e: 8.2, viento: .012, f: [() => arbol(1, VERDE, null), () => arbol(2, FUEGO, null), () => arbol(3, VERDE, 'feliz'), () => arbol(4, ORO, null), () => arbol(5, MORA, 'dormido')], cara: [false, false, true, false, true] },
  tree_pine_orange_large: { e: .8, viento: .014, f: [() => pino(1, PINO, null), () => pino(2, FUEGO, null), () => pino(3, PINO, 'feliz'), () => pino(4, PINO, null)], cara: [false, false, true, false] },
  tree_pine_yellow_medium: { e: .76, viento: .014, f: [() => pino(5, ORO, null, 4.3, 1.5), () => pino(6, PINO, null, 4.4, 1.5), () => pino(7, FUEGO, 'susto', 4.4, 1.5)], cara: [false, false, true] },
  tree_dead_medium: { e: 1.1, viento: .006, f: [() => seco(1, null), () => seco(2, 'necio'), () => seco(4, null)], cara: [false, true, false] }, tree_dead_large: { e: 1, f: [() => seco(3, 'susto', 5)], cara: [true] },
  rock_single_C: { e: 8, f: [() => roca(1, 1.35, 1.5, 1.2, null), () => roca(2, 1.35, 1.45, 1.2, 'dormido')], cara: [false, true] }, rock_single_D: { e: 7.5, f: [() => roca(3, 1.05, 1.2, .95, null), () => roca(4, 1.05, 1.2, .95, 'necio'), () => roca(8, 1.1, .95, 1, null, 0xa99ab4)], cara: [false, true, false] }, rock_single_E: { e: 8.6, f: [() => roca(5, 1.75, 1.5, 1.35, null)] },
  mountain_A: { e: 3.4, f: [() => pico(2, 2.7, 4.9, 'dormido')], cara: [true] }, mountain_B: { e: 3.2, f: [() => pico(5, 2.6, 5.8, 'necio')], cara: [true] }, resource_stone: { e: 6, f: [gemas] }, tent: { e: 7, f: [() => carpa(0xe2503a), () => carpa(0x3f8ce0)], cara: [true, true] }, trunk_large_A: { e: 1, f: [tocon], cara: [true] }, column: { e: 1, f: [() => columna(1), () => columna(4)] }, crates_stacked: { e: .8, f: [cajas], cara: [true] },
  building_mine_yellow: { e: 5.4, f: [mina], cara: [true] }, building_destroyed: { e: 5.3, f: [() => ruina(3), () => ruina(9)], cara: [true, true] }, building_windmill_yellow: { e: 6.4, f: [torre], cara: [true], gira: true },
}

let ruidoT: T.Data3DTexture | null = null
/** Ruido ya calculado en una textura: el relieve cuesta una lectura y no una cuenta larga por punto. */
export const texRuido = () => { if (ruidoT) return ruidoT; const R = rng(31), d = new Uint16Array(32 ** 3); for (let i = 0; i < d.length; i++) d[i] = T.DataUtils.toHalfFloat(R()); const t = new T.Data3DTexture(d, 32, 32, 32); t.format = T.RedFormat; t.type = T.HalfFloatType; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping; t.unpackAlignment = 2; t.needsUpdate = true; return ruidoT = t }
const RELIEVE = `varying float vT,vNv;varying vec3 vP,vNw;
uniform mediump sampler3D uR;float nz(vec3 x){vec3 i=floor(x),f=x-i;return texture(uR,(i+f*f*(3.-2.*f)+.5)/32.).r;}
float altoR(vec3 p,float t){ if(t<1.5||t>4.5)return 0.; if(t<2.5)return nz(vec3(p.x*9.,p.y*1.6,p.z*9.))*.07+nz(vec3(p.x*24.,p.y*4.,p.z*24.))*.02; if(t<3.5){float a=nz(p*3.),b=nz(p*11.);return a*.05+b*.022-smoothstep(.7,.8,nz(p*6.+9.))*.03;} return nz(p*22.)*.035+nz(p*9.)*.03; }`
/** Material de juguete: relieve según la parte, brillo de vinil y nieve posada donde mira al cielo. */
export const vinil = (o: { viento?: number, hueco?: boolean, simple?: boolean, fijo?: boolean } = {}) => {
  const m = vesti(new T.MeshStandardMaterial({ vertexColors: true }), { viento: o.viento, hueco: o.hueco, borde: .22 }), antes = m.onBeforeCompile, clave = m.customProgramCacheKey()
  m.onBeforeCompile = (x, r) => {
    antes.call(m, x, r)
    x.uniforms.uR = { value: texRuido() }
    x.vertexShader = x.vertexShader.replace('#include <common>', `#include <common>\nattribute float aT;${o.fijo ? '' : 'attribute float aNv;'}varying float vT,vNv;varying vec3 vP,vNw;`).replace('#include <begin_vertex>', `#include <begin_vertex>
      vT=aT;vP=position;vNv=${o.fijo ? '0.' : 'aNv'};
      #ifdef USE_INSTANCING
        vNw=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
      #else
        vNw=normalize(mat3(modelMatrix)*normal);
      #endif`)
    x.fragmentShader = x.fragmentShader.replace('#include <common>', '#include <common>\n' + RELIEVE)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float nev=0.,mus=0.; { float n=vT>.5?nz(vP*2.6):.5; if(vT>2.5&&vT<3.5) diffuseColor.rgb*=.82+.36*n; else if(vT>1.5&&vT<2.5) diffuseColor.rgb*=.72+.5*nz(vec3(vP.x*9.,vP.y*1.6,vP.z*9.)); else if(vT>3.5&&vT<4.5) diffuseColor.rgb*=.8+.4*nz(vP*18.);
        if(vT>.5) nev=smoothstep(.46,.56,normalize(vNw).y+(n-.5)*.5-(1.-vNv)*1.6); if(vT>2.5&&vT<3.1){ mus=smoothstep(.56,.62,normalize(vNw).y*.8+(nz(vP*1.1+3.)-.5)*1.1+(nz(vP*5.)-.5)*.22); diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.13,.32,.015),vec3(.42,.66,.05),nz(vP*13.)),mus); } diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.87,.97),nev); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=nev>.5?.7:vT<.5?.34:vT<1.5?.52:vT<2.5?.85:vT<3.5?.8:vT<4.5?.95:.22;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nif(vT>4.5)metalnessFactor=.45;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      ${o.simple ? '' : `if(vT>1.5&&vT<4.5){ float al=mix(mus<.99?altoR(vP,vT):0.,mus>.01?altoR(vP,4.)*1.6+.07:0.,mus)*(1.-nev*.8)+nev*.05; vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx); float de=dot(sx,r1); vec3 gr=sign(de)*(dFdx(al)*r1+dFdy(al)*r2); normal=normalize(abs(de)*normal-gr*1.5); }`}`)
  }
  m.customProgramCacheKey = () => clave + 'vinil' + JSON.stringify(o); return m
}
