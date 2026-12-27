// Naturaleza de juguete para cualquier escenario: árboles de hojas encimadas, pinos, rocas con musgo, hongos con cara y pasto tupido.
// Cada función devuelve UNA geometría con color por vértice, lista para InstancedMesh; el pie queda en y=0.
import * as T from 'three'
import * as BGU from 'three/addons/utils/BufferGeometryUtils.js'
import { makeNoise, rng } from './kit'

const nz = makeNoise(23), K = new T.Color(), K2 = new T.Color(), V = new T.Vector3(), N = new T.Vector3()
const n3 = (x: number, y: number, z: number, f: number) => (nz(x * .13 + .5, y * .13 + .5, f, 3) + nz(y * .13 + .2, z * .13 + .7, f, 3) + nz(z * .13 + .9, x * .13 + .1, f, 3)) / 3
/** Pinta una geometría vértice por vértice y la deja lista para unirse con otras. */
const pinta = (g: T.BufferGeometry, f: (v: T.Vector3, n: T.Vector3, c: T.Color) => void) => {
  const o = g.index ? g.toNonIndexed() : g, P = o.attributes.position, M = o.attributes.normal, C = new Float32Array(P.count * 3)
  for (let i = 0; i < P.count; i++) { f(V.fromBufferAttribute(P, i), N.fromBufferAttribute(M, i), K); C.set([K.r, K.g, K.b], i * 3) }
  o.setAttribute('color', new T.BufferAttribute(C, 3)); for (const k of Object.keys(o.attributes)) if (!['position', 'normal', 'color'].includes(k)) o.deleteAttribute(k); return o
}
const liso = (g: T.BufferGeometry, c: T.ColorRepresentation) => pinta(g, (_, __, k) => k.set(c))
const une = (l: T.BufferGeometry[]) => { const g = BGU.mergeGeometries(l)!; l.forEach(x => x.dispose()); g.computeBoundingSphere(); return g }

/** Hojas encimadas como tejas: cada punto da lugar, normal y tamaño. La punta cuelga hacia afuera. */
const tejas = (pts: { p: T.Vector3, n: T.Vector3, e: number, k: number }[], base: T.ColorRepresentation, luz: T.ColorRepresentation, R: () => number, ancho = .56) => {
  const n = pts.length, P = new Float32Array(n * 54), M = new Float32Array(n * 54), C = new Float32Array(n * 54), a = new T.Color(base), b = new T.Color(luz), q = new T.Vector3(), lado = new T.Vector3(), baja = new T.Vector3(), AR = new T.Vector3(0, 1, 0)
  pts.forEach((h, i) => {
    baja.copy(AR).multiplyScalar(-1).addScaledVector(h.n, h.n.y); if (baja.lengthSq() < .01) baja.set(R() - .5, 0, R() - .5); baja.normalize(); lado.crossVectors(h.n, baja).normalize(); const gi = (R() - .5) * .7; baja.applyAxisAngle(h.n, gi); lado.applyAxisAngle(h.n, gi)
    const e = h.e * (.85 + R() * .3), pt = (l: number, d: number, s: number) => q.copy(h.p).addScaledVector(lado, l * e * ancho).addScaledVector(baja, d * e).addScaledVector(h.n, s * e).toArray(), t = R() * .35
    const B = pt(0, -.45, .02), I = pt(-.92, -.02, .08), I2 = pt(-.72, .5, .14), D = pt(.92, -.02, .08), D2 = pt(.72, .5, .14), F = pt(0, .92, .2), X = pt(0, .15, .3), tri = [B, I, X, I, I2, X, I2, F, X, X, F, D2, X, D2, D, X, D, B], som = [0, .4, .7, .4, .8, .7, .8, 1, .7, .7, 1, .8, .7, .8, .4, .7, .4, 0]
    tri.forEach((v, j) => { const o = i * 54 + j * 3; P.set(v, o); const s = j < 9 ? -1 : 1; N.copy(h.n).addScaledVector(lado, s * .38).addScaledVector(AR, .15).normalize(); M.set([N.x, N.y, N.z], o); const u = Math.min(1, som[j] * .7 * h.k + t * h.k + (h.k - .5) * .5); K.copy(a).multiplyScalar(.5 + h.k * .5).lerp(b, Math.max(0, u)); C.set([K.r, K.g, K.b], o) })
  })
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(M, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); return g
}
const corteza = (c: T.ColorRepresentation, c2: T.ColorRepresentation) => (v: T.Vector3, _: T.Vector3, k: T.Color) => { const a = Math.atan2(v.z, v.x), s = nz((a / 6.283 + 1) % 1, v.y * .12 + .3, 14, 3); k.set(c).lerp(K2.set(c2), Math.min(1, Math.max(0, (s - .36) * 2.6))).multiplyScalar(.75 + Math.min(1, v.y * .3) * .25) }
/** Tronco con raíces que se abren y surcos a lo largo. */
const tronco = (alto: number, r0: number, r1: number, dobla: number, c: T.ColorRepresentation, c2: T.ColorRepresentation, seg = 14) => {
  const g = new T.CylinderGeometry(1, 1, alto, seg, 7).translate(0, alto / 2, 0), P = g.attributes.position
  for (let i = 0; i < P.count; i++) { const y = P.getY(i) / alto, a = Math.atan2(P.getZ(i), P.getX(i)), m = Math.hypot(P.getX(i), P.getZ(i)), pie = Math.max(0, 1 - y * 4.5) ** 2, r = m * (T.MathUtils.lerp(r0, r1, y) * (1 + Math.sin(a * 7) * .06 + Math.sin(a * 3 + 1) * .05) + pie * r0 * (.55 + Math.max(0, Math.sin(a * 5)) * .75)); P.setXYZ(i, Math.cos(a) * r + Math.sin(y * 2.4) * dobla, P.getY(i), Math.sin(a) * r) }
  g.computeVertexNormals(); return pinta(g, corteza(c, c2))
}
/** Ojos ovalados con brillo y sonrisa, mirando a +z. `b` abre la boca con dientes. */
export const cara = (x: number, y: number, z: number, e: number, b = false) => {
  const l: T.BufferGeometry[] = []
  for (const s of [-1, 1]) { l.push(liso(new T.SphereGeometry(.13, 14, 12).scale(.72, 1.45, .4).translate(s * .2, .12, 0), 0x0d0a10), liso(new T.SphereGeometry(.036, 8, 6).translate(s * .2 + .035, .2, .05), 0xffffff)) }
  const c = new T.CatmullRomCurve3([[-.24, -.16], [-.12, -.27], [0, -.31], [.12, -.27], [.24, -.16]].map(([u, w]) => new T.Vector3(u, w, .01)))
  if (b) { const m = new T.Shape(); m.moveTo(-.26, -.13); m.quadraticCurveTo(0, -.2, .26, -.13); m.quadraticCurveTo(.2, -.46, 0, -.46); m.quadraticCurveTo(-.2, -.46, -.26, -.13); l.push(liso(new T.ExtrudeGeometry(m, { depth: .03, bevelEnabled: false, curveSegments: 8 }), 0x3a0a12), liso(new T.BoxGeometry(.36, .07, .02).translate(0, -.2, .04), 0xffffff), liso(new T.SphereGeometry(.1, 10, 8).scale(1.1, .7, .3).translate(0, -.4, .03), 0xff5a6a)) } else l.push(liso(new T.TubeGeometry(c, 12, .022, 6), 0x0d0a10))
  return une(l).scale(e, e, e).translate(x, y, z)
}

export interface OpArbol { base?: number, luz?: number, semilla?: number, hojas?: number, cara?: boolean }
/** Árbol redondo de unos 6 m, con copas de hojas grandes. */
export const arbol = ({ base = 0x2f6d17, luz = 0xa6d63a, semilla = 1, hojas = 300, cara: conCara = false }: OpArbol = {}) => {
  const R = rng(semilla * 97), l = [tronco(2.7, .36, .24, .22, 0x4a2c18, 0x9a6a3c)], copas: [number, number, number, number][] = [[.1, 4.2, 0, 1.55], [-1.05, 3.35, .35, 1.02], [1.12, 3.2, -.2, 1.1], [.15, 3.1, 1, .92]].slice(0, semilla % 2 ? 4 : 3) as never, tot = copas.reduce((a, c) => a + c[3] ** 2, 0)
  for (const [x, y] of [[-.9, 3], [1, 2.9]]) { const c = new T.CatmullRomCurve3([new T.Vector3(.14, 1.7, 0), new T.Vector3(x * .5, 2.2, .05), new T.Vector3(x, y, .1)]); l.push(pinta(new T.TubeGeometry(c, 5, .12, 7), corteza(0x4a2c18, 0x8a5c34))) }
  const pts: Parameters<typeof tejas>[0] = []
  for (const [x, y, z, r] of copas) {
    l.push(liso(new T.IcosahedronGeometry(r * .93, 2).scale(1, .86, 1).translate(x, y, z), K2.set(base).multiplyScalar(.5).getHex())); const n = Math.round(hojas * r * r / tot)
    for (let i = 0; i < n; i++) { const h = 1 - (i + .5) / n * 1.86, a = i * 2.39996 + semilla, m = Math.sqrt(Math.max(0, 1 - h * h)), nn = new T.Vector3(Math.cos(a) * m, h, Math.sin(a) * m), rr = r * (.93 + n3(nn.x * 3 + x, nn.y * 3, nn.z * 3 + z, 5) * .2), p = new T.Vector3(x + nn.x * rr, y + nn.y * rr * .86, z + nn.z * rr); if (copas.some(c => c[0] !== x && Math.hypot(p.x - c[0], (p.y - c[1]) / .86, p.z - c[2]) < c[3] * .8)) continue; pts.push({ p, n: nn, e: r * 3.1 / Math.sqrt(n), k: Math.max(0, Math.min(1, .3 + (h + 1) * .24 + (p.y - 3) * .16)) }) }
  }
  l.push(tejas(pts, base, luz, R)); if (conCara) l.push(cara(.05, 1.25, .37, .85)); return une(l)
}
/** Pino gordito de faldas encimadas, de unos 5.5 m. */
export const pino = ({ base = 0x12502f, luz = 0x5fae4a, semilla = 1, hojas = 260, cara: conCara = false }: OpArbol = {}) => {
  const R = rng(semilla * 131), l = [tronco(1.5, .34, .26, 0, 0x3f2616, 0x8a5a34, 11)], pisos = [[1.0, 1.75, 1.75], [2.15, 1.42, 1.6], [3.25, 1.05, 1.4], [4.2, .66, 1.25]], pts: Parameters<typeof tejas>[0] = [], tot = pisos.reduce((a, p) => a + p[1] * p[2], 0)
  for (const [y, r, h] of pisos) {
    const co = new T.ConeGeometry(r * .9, h, 14, 1).translate(0, y + h / 2, 0); l.push(liso(co, K2.set(base).multiplyScalar(.5).getHex())); const n = Math.round(hojas * r * h / tot)
    for (let i = 0; i < n; i++) { const t = 1 - Math.sqrt((i + .5) / n), a = i * 2.39996 + y, ra = r * (1 - t) * (1 + Math.sin(a * 3 + y) * .04), nn = new T.Vector3(Math.cos(a) * h, r * .8, Math.sin(a) * h).normalize(); pts.push({ p: new T.Vector3(Math.cos(a) * ra, y + t * h, Math.sin(a) * ra), n: nn, e: Math.sqrt(r * h * 5.2 / n), k: Math.min(1, .32 + t * .4 + y * .08) }) }
  }
  l.push(tejas(pts, base, luz, R, .5)); if (conCara) l.push(cara(0, 1.75, 1.42, 1)); return une(l)
}
/** Roca lisa y porosa de 1 m de radio, con musgo arriba. */
export const roca = ({ color = 0x9a9c9f, musgo = 0x8fc42e, semilla = 1, detalle = 3 }: { color?: number, musgo?: number | null, semilla?: number, detalle?: number } = {}) => {
  let g: T.BufferGeometry = new T.IcosahedronGeometry(1, detalle * 3); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = BGU.mergeVertices(g, 1e-3); const P = g.attributes.position, s = semilla * 3.7
  for (let i = 0; i < P.count; i++) { V.fromBufferAttribute(P, i); const plano = Math.max(Math.abs(V.x * .8 + V.z * .6), Math.abs(V.z * .8 - V.x * .6), Math.abs(V.y) * 1.05), k = (1 / T.MathUtils.lerp(1, plano, .34)) * (.66 + n3(V.x * 2 + s, V.y * 2 + s, V.z * 2, 5) * .62) + (n3(V.x * 7 + s, V.y * 7, V.z * 7, 6) - .5) * .16; P.setXYZ(i, V.x * k, Math.max(-.3, V.y * k * .8), V.z * k) }
  g.translate(0, .3, 0); g.computeVertexNormals(); const mu = musgo == null ? null : new T.Color(musgo)
  return une([pinta(g, (v, n, k) => { const r = n3(v.x * 6, v.y * 6, v.z * 6 + s, 6); k.set(color).multiplyScalar(.62 + r * .62 + Math.min(0, n.y) * .25); if (mu) { const m = T.MathUtils.smoothstep(n.y + (r - .5) * 1.5, .62, .8); k.lerp(K2.copy(mu).multiplyScalar(.25 + r * .95), m) } })])
}
/** Hongo de sombrero con lunares, de 1 m de alto. */
export const hongo = ({ color = 0xf0452a, lunar = 0xffd84a, cara: conCara = true, semilla = 1 } = {}) => {
  const pie = new T.LatheGeometry([[0, 0], [.2, 0], [.24, .06], [.2, .25], [.155, .5], [.15, .64]].map(([x, y]) => new T.Vector2(x, y)), 20), som = new T.LatheGeometry([[.12, .62], [.36, .56], [.5, .53], [.555, .57], [.54, .66], [.44, .82], [.27, .94], [.12, .99], [0, 1]].map(([x, y]) => new T.Vector2(x, y)), 26), R = rng(semilla * 7)
  const l = [pinta(pie, (v, _, k) => k.set(0xf6dfb0).multiplyScalar(.78 + v.y * .34)), pinta(som, (v, n, k) => { if (n.y < -.2) k.set(0xffe2b8).multiplyScalar(.72 + Math.sin(Math.atan2(v.z, v.x) * 26) * .12); else k.set(color).multiplyScalar(.72 + v.y * .36) })]
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + semilla, h = i ? .3 + (i % 3) * .24 : .04, r = .54 * Math.sin(h * 1.75), y = .6 + .4 * Math.cos(h * 1.6), n = new T.Vector3(Math.cos(a) * r, (y - .42) * .9, Math.sin(a) * r).normalize(), g = new T.SphereGeometry(.05 + R() * .055, 10, 8).scale(1, 1, .4); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 0, 1), n)).translate(Math.cos(a) * r, y, Math.sin(a) * r); l.push(liso(g, lunar)) }
  if (conCara) l.push(cara(0, .32, .205, .36)); return une(l)
}
/** Mata de pasto grueso: hojas curvas con la punta clara. */
export const mata = (hojas = 7, alto = .5) => {
  const l: T.BufferGeometry[] = [], R = rng(5)
  for (let i = 0; i < hojas; i++) { const a = i / hojas * 6.283 + R() * .5, h = alto * (.7 + R() * .5), w = .055 * alto * 2, c = .22 + R() * .2, X = Math.cos(a), Z = Math.sin(a), p: number[] = [], n: number[] = [], k: number[] = [], q = (t: number, s: number) => { const d = .05 + c * h * t * t * 1.6; p.push(X * d - Z * s * w * (1 - t * t), h * t * (1 - t * .18), Z * d + X * s * w * (1 - t * t)); n.push(X * .35, .93, Z * .35); const g = .5 + t * .62; k.push(g, g, g * .9) }; for (let j = 0; j < 3; j++) { const t0 = j / 3, t1 = (j + 1) / 3; q(t0, -1); q(t0, 1); q(t1, 1); q(t0, -1); q(t1, 1); q(t1, -1) } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(k, 3)); l.push(g) }
  return une(l)
}
/** Margarita de 5 pétalos; el color de la instancia tiñe solo los pétalos si el material usa color por vértice. */
export const flor = (petalo = 0xffffff, fina = true) => { const R = 6, [a, b] = fina ? [8, 6] : [5, 4]; return une([liso(new T.CylinderGeometry(.014, .018, .34, 5).translate(0, .17, 0), 0x4d8a22), ...Array.from({ length: R }, (_, i) => liso(new T.SphereGeometry(.075, a, b).scale(1.25, .35, .72).translate(.095, 0, 0).rotateZ(.25).rotateY(i / R * 6.283).translate(0, .35, 0), petalo)), liso(new T.SphereGeometry(.055, a + 2, b + 1).scale(1, .7, 1).translate(0, .375, 0), 0xffc21f)]) }

/** Césped visto de cerca: miles de hojitas con luz y sombra. Gris para teñirse con el color del suelo. Trae su relieve. */
let cesped: { map: T.CanvasTexture, normal: T.DataTexture } | null = null
export const pastoTupido = () => {
  if (cesped) return cesped; const z = 1024, c = document.createElement('canvas'); c.width = c.height = z; const g = c.getContext('2d')!, R = rng(12); g.fillStyle = '#7d8268'; g.fillRect(0, 0, z, z); g.lineCap = 'round'
  for (let i = 0; i < 15000; i++) { const f = i / 15000, x = R() * z, y = R() * z, a = -Math.PI / 2 + (R() - .5) * 2.1 + Math.sin(x / z * 12.566) * .4, l = 9 + R() * 17, u = 92 + f * 116 + R() * 46, cx = Math.cos(a), sy = Math.sin(a); g.strokeStyle = `rgb(${u},${u + 8},${u * .8})`; g.lineWidth = 1.6 + R() * 2; for (const ox of x < 30 ? [0, z] : x > z - 30 ? [0, -z] : [0]) for (const oy of y < 30 ? [0, z] : y > z - 30 ? [0, -z] : [0]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.quadraticCurveTo(x + ox + cx * l * .5, y + oy + sy * l * .6, x + ox + cx * l * 1.1, y + oy + sy * l * .9); g.stroke() } }
  const d = g.getImageData(0, 0, z, z).data, n = 512, al = (x: number, y: number) => d[(((y + n) % n) * 2 * z + ((x + n) % n) * 2) * 4], D = new Uint8Array(n * n * 4)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = (al(x - 1, y) - al(x + 1, y)) / 110, dy = (al(x, y - 1) - al(x, y + 1)) / 110, L = Math.hypot(dx, dy, 1); D.set([(dx / L * .5 + .5) * 255, (-dy / L * .5 + .5) * 255, (1 / L * .5 + .5) * 255, 255], (y * n + x) * 4) }
  const map = new T.CanvasTexture(c), normal = new T.DataTexture(D, n, n); map.colorSpace = T.SRGBColorSpace; normal.magFilter = T.LinearFilter; normal.minFilter = T.LinearMipmapLinearFilter; normal.generateMipmaps = true; normal.needsUpdate = true
  for (const t of [map, normal]) { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8 } return cesped = { map, normal }
}
