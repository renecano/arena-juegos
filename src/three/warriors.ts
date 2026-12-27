import * as T from 'three'
import * as BGU from 'three/addons/utils/BufferGeometryUtils.js'
import { loadGlb, normalTex, canvasTex, makeNoise } from './kit'
import { enCelular } from './parcelas'
import { estudio } from './acabado'
import type { Ejercito } from '../../shared/catalog'

export type Tipo = 'p' | 'r' | 'n' | 'b' | 'q' | 'k'
type Mat = 'metal' | 'tela' | 'malla' | 'piel' | 'pelo' | 'brillo'
const MATS: Mat[] = ['metal', 'tela', 'malla', 'piel', 'pelo', 'brillo']

interface Base { bones: T.Bone[], inv: T.Matrix4[], idx: Map<string, number>, root: T.Object3D, body: T.BufferGeometry, eyes: T.BufferGeometry, brows: T.BufferGeometry, bodyMat: T.MeshStandardMaterial, eyeMat: T.MeshStandardMaterial }
export const viento = { value: 0 }

/** Lleva una malla con esqueleto a coordenadas de mundo en pose T, sin cuantizar. */
const aMundo = (m: T.SkinnedMesh, remap: (n: string) => number) => {
  const g = new T.BufferGeometry(), n = m.geometry.attributes.position.count
  const p = new Float32Array(n * 3), v = new T.Vector3(), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4)
  const A = m.geometry.attributes, mapa = m.skeleton.bones.map(b => Math.max(0, remap(b.name)))
  for (let i = 0; i < n; i++) {
    m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld); p.set([v.x, v.y, v.z], i * 3)
    let t = 0
    for (let k = 0; k < 4; k++) { si[i * 4 + k] = mapa[A.skinIndex.getComponent(i, k)] ?? 0; t += sw[i * 4 + k] = A.skinWeight.getComponent(i, k) }
    for (let k = 0; k < 4; k++) sw[i * 4 + k] /= t || 1
  }
  g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4))
  if (A.uv) { const u = new Float32Array(n * 2); for (let i = 0; i < n; i++) u.set([A.uv.getX(i), A.uv.getY(i)], i * 2); g.setAttribute('uv', new T.BufferAttribute(u, 2)) } else g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2))
  g.setIndex(m.geometry.index!.clone())
  // Normales suaves aunque la malla tenga costuras de UV
  const w = BGU.mergeVertices(new T.BufferGeometry().setAttribute('position', g.attributes.position.clone()).setIndex(g.index!.clone()), 1e-4)
  w.computeVertexNormals()
  const key = (x: number, y: number, z: number) => `${Math.round(x * 5000)},${Math.round(y * 5000)},${Math.round(z * 5000)}`, N = new Map<string, number>()
  for (let i = 0; i < w.attributes.position.count; i++) N.set(key(w.attributes.position.getX(i), w.attributes.position.getY(i), w.attributes.position.getZ(i)), i)
  g.computeVertexNormals()
  for (let i = 0; i < n; i++) { const k = N.get(key(p[i * 3], p[i * 3 + 1], p[i * 3 + 2])); if (k !== undefined) g.attributes.normal.setXYZ(i, w.attributes.normal.getX(k), w.attributes.normal.getY(k), w.attributes.normal.getZ(k)) }
  return g
}

const bases = new Map<string, Promise<Base>>()
const cargarBase = (n: 'hombre' | 'mujer') => {
  let p = bases.get(n)
  if (!p) bases.set(n, p = loadGlb(n).then(({ scene }) => {
    scene.updateMatrixWorld(true)
    const sk: T.SkinnedMesh[] = []; scene.traverse(o => { if ((o as T.SkinnedMesh).isSkinnedMesh) sk.push(o as T.SkinnedMesh) })
    const body = sk.find(m => /super/i.test(m.name))!, bones = body.skeleton.bones, idx = new Map(bones.map((b, i) => [b.name, i]))
    const f = (x: string) => idx.get(x) ?? -1, eyes = sk.find(m => m.name === 'Eyes')!, brows = sk.find(m => m.name === 'Eyebrows')!
    return { bones, idx, root: scene, inv: bones.map(b => b.matrixWorld.clone().invert()), body: aMundo(body, f), eyes: aMundo(eyes, f), brows: aMundo(brows, f), bodyMat: body.material as T.MeshStandardMaterial, eyeMat: eyes.material as T.MeshStandardMaterial }
  }))
  return p
}

let texs: { malla: T.Texture, tela: T.Texture, metal: T.Texture, rough: T.Texture } | null = null
const texturas = () => {
  if (texs) return texs
  const n = makeNoise(7), fr = (x: number) => x - Math.floor(x)
  return texs = {
    malla: normalTex(128, (x, y) => { let h = 0; for (const [ox, oy] of [[0, 0], [.5, .5]]) { const a = fr(x * 4 + ox) - .5, b = fr(y * 4 + oy) - .5, d = Math.hypot(a, b * 1.15); h = Math.max(h, Math.max(0, 1 - Math.abs(d - .33) * 7)) } return h }, 1.7, 26),
    tela: normalTex(128, (x, y) => .25 * (Math.sin(x * Math.PI * 64) * Math.sin(y * Math.PI * 64)) + n(x, y, 6, 4) * 1.4, 1.2, 3),
    metal: normalTex(256, (x, y) => n(x, y, 8, 5) * .5 + (n(x, y, 28, 2) > .72 ? -.12 : 0), 1.1, 2),
    rough: canvasTex(256, (g, s) => {
      const im = g.createImageData(s, s)
      for (let i = 0; i < s * s; i++) { const v = 90 + n((i % s) / s, Math.floor(i / s) / s, 6, 5) * 165; im.data.set([255, v, 255, 255], i * 4) }
      g.putImageData(im, 0, 0); g.globalAlpha = .35
      for (let i = 0; i < 90; i++) { g.strokeStyle = Math.random() > .5 ? 'rgb(255,230,255)' : 'rgb(255,70,255)'; g.lineWidth = Math.random() * 1.2; const x = Math.random() * s, y = Math.random() * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - .5) * 60, y + (Math.random() - .5) * 60); g.stroke() }
    }, false, 2),
  }
}

/** Acumula piezas de armadura ya asignadas a huesos. Todo se modela en pose T. */
class Taller {
  partes: Record<Mat, T.BufferGeometry[]> = { metal: [], tela: [], malla: [], piel: [], pelo: [], brillo: [] }
  constructor(public b: Base) {}
  /** `capa`: metros que la pieza se acerca a la cámara al medir profundidad, para que la prenda de encima nunca salga rota por la de abajo. */
  private fin(g: T.BufferGeometry, mat: Mat, color: T.ColorRepresentation, sway?: (v: T.Vector3) => number, capa = 0) {
    const n = g.attributes.position.count, c = new T.Color(color), C = new Float32Array(n * 3), S = new Float32Array(n), v = new T.Vector3()
    for (let i = 0; i < n; i++) { C.set([c.r, c.g, c.b], i * 3); if (sway) S[i] = sway(v.fromBufferAttribute(g.attributes.position as T.BufferAttribute, i)) }
    g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setAttribute('sway', new T.BufferAttribute(S, 1)); g.setAttribute('capa', new T.BufferAttribute(new Float32Array(n).fill(capa), 1))
    if (!g.attributes.uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2))
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color', 'sway', 'capa', 'skinIndex', 'skinWeight'].includes(k)) g.deleteAttribute(k)
    if (!g.index) g.setIndex([...Array(n).keys()])
    this.partes[mat].push(g)
  }
  /** Pieza rígida pegada a un hueso, o con pesos propios. */
  add(g: T.BufferGeometry, hueso: string | ((v: T.Vector3) => [string, number][]), mat: Mat, color: T.ColorRepresentation, sway?: (v: T.Vector3) => number, capa = 0) {
    const n = g.attributes.position.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), v = new T.Vector3()
    for (let i = 0; i < n; i++) {
      const w: [string, number][] = typeof hueso === 'string' ? [[hueso, 1]] : hueso(v.fromBufferAttribute(g.attributes.position as T.BufferAttribute, i))
      w.forEach(([b, p], k) => { si[i * 4 + k] = this.b.idx.get(b) ?? 0; sw[i * 4 + k] = p })
    }
    g.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4))
    this.fin(g, mat, color, sway, capa); return this
  }
  /** Extrae del cuerpo los triángulos que cumplen el filtro y los infla: armadura que se ajusta al cuerpo. */
  cuerpo(filtro: (h: string, v: T.Vector3) => boolean, inflar: number, mat: Mat, color: T.ColorRepresentation, src = this.b.body, capa = 0) {
    const P = src.attributes.position, I = src.index!, W = src.attributes.skinWeight, SI = src.attributes.skinIndex, v = new T.Vector3(), ok = new Uint8Array(P.count)
    for (let i = 0; i < P.count; i++) {
      let m = 0; for (let k = 1; k < 4; k++) if (W.getComponent(i, k) > W.getComponent(i, m)) m = k
      ok[i] = +filtro(this.b.bones[SI.getComponent(i, m)].name, v.fromBufferAttribute(P as T.BufferAttribute, i))
    }
    const map = new Map<number, number>(), ix: number[] = []
    for (let t = 0; t < I.count; t += 3) {
      const a = [I.getX(t), I.getX(t + 1), I.getX(t + 2)]
      if (ok[a[0]] + ok[a[1]] + ok[a[2]] < 2) continue
      for (const q of a) { if (!map.has(q)) map.set(q, map.size); ix.push(map.get(q)!) }
    }
    if (!ix.length) return this
    const g = new T.BufferGeometry()
    for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2], ['skinWeight', 4], ['skinIndex', 4]] as const) {
      const A = src.attributes[k], out = k === 'skinIndex' ? new Uint16Array(map.size * s) : new Float32Array(map.size * s)
      for (const [o, d] of map) for (let c = 0; c < s; c++) out[d * s + c] = A.getComponent(o, c) + (k === 'position' ? src.attributes.normal.getComponent(o, c) * inflar : 0)
      g.setAttribute(k, new T.BufferAttribute(out, s))
    }
    g.setIndex(ix); this.fin(g, mat, color, undefined, capa); return this
  }
  pegar(g: T.BufferGeometry, mat: Mat, color: T.ColorRepresentation) { this.fin(g.clone(), mat, color); return this }
  geometria() {
    const usados = MATS.filter(m => this.partes[m].length), gs = usados.map(m => BGU.mergeGeometries(this.partes[m].map(g => { const o = new T.BufferGeometry(); for (const k of ['position', 'normal', 'uv', 'color', 'sway', 'capa', 'skinIndex', 'skinWeight']) o.setAttribute(k, g.attributes[k]); o.setIndex(g.index); return o }))!)
    const g = BGU.mergeGeometries(gs, true)!; g.computeBoundingSphere(); return { g, usados }
  }
}

const geo = {
  esfera: (r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, t0 = 0, t1 = Math.PI, seg = 20) => new T.SphereGeometry(r, seg, 14, 0, Math.PI * 2, t0, t1).scale(sx, sy, sz).translate(x, y, z),
  cil: (r0: number, r1: number, h: number, x: number, y: number, z: number, seg = 20, open = false) => new T.CylinderGeometry(r0, r1, h, seg, 1, open).translate(x, y, z),
  caja: (a: number, b: number, c: number, x: number, y: number, z: number) => new T.BoxGeometry(a, b, c).translate(x, y, z),
  aro: (r: number, t: number, x: number, y: number, z: number, sx = 1, sz = 1, seg = 24) => new T.TorusGeometry(r, t, 8, seg).rotateX(Math.PI / 2).scale(sx, 1, sz).translate(x, y, z),
}
const espada = (largo: number, ancho: number, x: number, y: number, z: number) => {
  const s = new T.Shape(); s.moveTo(-ancho, 0); s.lineTo(-ancho * .8, largo * .85); s.lineTo(0, largo); s.lineTo(ancho * .8, largo * .85); s.lineTo(ancho, 0)
  const g = new T.ExtrudeGeometry(s, { depth: .004, bevelEnabled: true, bevelThickness: .006, bevelSize: ancho * .35, bevelSegments: 1 })
  return g.rotateX(Math.PI / 2).rotateZ(Math.PI / 2).translate(x, y, z + .12)
}
const escudo = (forma: 'redondo' | 'cometa' | 'torre', e: number) => {
  let g: T.BufferGeometry
  if (forma === 'redondo') g = new T.SphereGeometry(.62 * e, 28, 8, 0, Math.PI * 2, 0, .62).translate(0, -.5 * e, 0)
  else {
    const s = new T.Shape()
    if (forma === 'cometa') { s.moveTo(-.3, .32); s.quadraticCurveTo(0, .42, .3, .32); s.quadraticCurveTo(.33, -.12, 0, -.52); s.quadraticCurveTo(-.33, -.12, -.3, .32) }
    else { s.moveTo(-.34, .6); s.lineTo(.34, .6); s.lineTo(.34, -.5); s.quadraticCurveTo(0, -.66, -.34, -.5); s.lineTo(-.34, .6) }
    g = new T.ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelThickness: .012, bevelSize: .014, bevelSegments: 2, curveSegments: 14 }).scale(e, e, 1)
    const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, P.getZ(i) - P.getX(i) ** 2 * .55)
    g.computeVertexNormals(); g.rotateX(-Math.PI / 2)
  }
  return g
}

const EN = (l: string[]) => (h: string) => l.some(x => h.startsWith(x))
const construir = async (tipo: Tipo, E: Ejercito) => {
  const fem = tipo === 'q', b = await cargarBase(fem ? 'mujer' : 'hombre'), t = new Taller(b)
  const S = E.metal, C = E.tela, C2 = E.tela2, O = E.oro, cuero = 0x3b2616
  const yH = fem ? -.05 : 0, pesada = tipo === 'r' || tipo === 'n' || tipo === 'k'
  const cabeza = EN(['Head', 'neck']), manos = EN(['hand', 'index', 'middle', 'pinky', 'ring', 'thumb']), pies = EN(['foot', 'ball'])
  const torso = EN(['spine', 'clavicle', 'pelvis']), brazo = EN(['upperarm']), ante = EN(['lowerarm']), muslo = EN(['thigh']), pant = EN(['calf'])
  const l2 = ['l', 'r'] as const, sg = (s: 'l' | 'r') => s === 'l' ? 1 : -1, hx = fem ? .64 : .71, hy = fem ? 1.42 : 1.46
  // Cuerpo: piel solo donde se ve; malla y tela en lo demás
  t.cuerpo((h, v) => cabeza(h) && v.y > 1.44 + yH, 0, 'piel', 0xffffff)
  t.pegar(b.eyes, 'piel', 0xffffff)
  t.cuerpo(h => torso(h) || brazo(h) || cabeza(h) && false, .004, tipo === 'b' ? 'tela' : 'malla', tipo === 'b' ? C : 0x9aa0a8)
  t.cuerpo((h, v) => cabeza(h) && v.y < 1.56 + yH, .008, 'malla', 0x9aa0a8)
  t.cuerpo(ante, .004, 'tela', C2).cuerpo(muslo, .005, tipo === 'p' ? 'tela' : 'malla', tipo === 'p' ? C2 : 0x8a9098)
  t.cuerpo(manos, .004, 'tela', cuero).cuerpo(pies, .012, pesada ? 'metal' : 'tela', pesada ? S : cuero)
  t.cuerpo(pant, .006, 'tela', cuero)
  if (tipo !== 'b') {
    t.cuerpo((h, v) => ante(h) && Math.abs(v.x) > (fem ? .42 : .49), .013, 'metal', S)
    t.cuerpo((h, v) => pant(h) && v.y < .5 && v.y > .1, .014, 'metal', S)
    for (const s of l2) t.add(geo.esfera(.068, .11 * sg(s), .53, .012, 1, 1.1, 1, 0, Math.PI), h => [[`calf_${s}`, .5], [`thigh_${s}`, .5]] as [string, number][], 'metal', S)
  }
  let vuelos = 0
  const falda = (y0: number, y1: number, r0: number, r1: number, mat: Mat, col: T.ColorRepresentation, seg = 32, onda = .02, abre = 0) => {
    const g = new T.CylinderGeometry(r0, r1, y0 - y1, seg, 7, true, abre / 2, Math.PI * 2 - abre).scale(1, 1, .82).translate(0, (y0 + y1) / 2, -.03), P = g.attributes.position
    for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getX(i), P.getZ(i)), f = (y0 - P.getY(i)) / (y0 - y1), k = 1 + Math.sin(a * 11) * onda * f * 2; P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k) }
    g.computeVertexNormals()
    t.add(g, v => {
      const f = T.MathUtils.clamp((y0 - v.y) / .55, 0, 1) * .78, k = T.MathUtils.smoothstep(v.x, -.14, .14)
      return [['pelvis', 1 - f], ['thigh_l', f * k], ['thigh_r', f * (1 - k)]]
    }, mat, col, v => Math.max(0, (y0 - v.y)) * .25, .035 + .02 * vuelos++)
  }
  const capa = (y1: number, ancho: number, col: T.ColorRepresentation, borde?: T.ColorRepresentation) => {
    const mk = (off: number, w0: number, w1: number, ya: number, yb: number) => {
      const g = new T.PlaneGeometry(1, 1, 18, 16), P = g.attributes.position
      for (let i = 0; i < P.count; i++) {
        const u = P.getX(i) * 2, f = .5 - P.getY(i), w = T.MathUtils.lerp(w0, w1, f), y = T.MathUtils.lerp(ya, yb, f)
        const d = (1.46 + yH - y) / 1.3
        P.setXYZ(i, u * w, y - (1 - f) * Math.abs(u) ** 3 * .03, -.135 - Math.sqrt(Math.max(0, d)) * .16 - Math.max(0, d) * .07 + Math.abs(u) ** 2 * (.13 - .04 * d) - Math.sin(u * 9) * .03 * d - off)
      }
      g.computeVertexNormals(); return g
    }
    const pw = (v: T.Vector3): [string, number][] => { const f = T.MathUtils.clamp((1.42 + yH - v.y) / .6, 0, 1); return [['spine_03', 1 - f], ['pelvis', f]] }
    const sw = (v: T.Vector3) => T.MathUtils.clamp((1.35 + yH - v.y), 0, 2) * .55
    t.add(mk(0, .2, ancho, 1.48 + yH, y1), pw, 'tela', col, sw, .2)
    if (borde !== undefined) t.add(mk(.004, ancho * .95, ancho, y1 + .09, y1 - .005), pw, 'tela', borde, sw, .21)
    for (const s of l2) t.add(geo.esfera(.032, .15 * sg(s), 1.49 + yH, .055, 1, 1, .5), 'spine_03', 'metal', O, undefined, .22)
  }
  const hombreras = (r: number, capas: number, col: T.ColorRepresentation, trim: T.ColorRepresentation) => {
    for (const s of l2) for (let i = 0; i < capas; i++) {
      const x = (fem ? .175 : .225) + i * .05, rr = r * (1 - i * .13)
      const g = new T.SphereGeometry(rr, 20, 10, 0, Math.PI * 2, 0, 1.35).scale(1, .95, 1.05).rotateZ(-sg(s) * (.35 + i * .25)).translate(x * sg(s), hy + .0 - i * .012, -.055)
      const w = (): [string, number][] => [[`upperarm_${s}`, .6 + i * .15], [`clavicle_${s}`, .4 - i * .15]]
      t.add(g, w, 'metal', col, undefined, .21)
      t.add(new T.TorusGeometry(rr * .975, .008, 6, 22).rotateX(Math.PI / 2).scale(1, 1, 1.05).translate(0, rr * .2, 0).rotateZ(-sg(s) * (.35 + i * .25)).translate(x * sg(s), hy - i * .012, -.055), w, 'metal', trim, undefined, .215)
    }
  }
  const peto = (col: T.ColorRepresentation, inf: number, bajo = 1.12) => {
    t.cuerpo((h, v) => (h.startsWith('spine') || h.startsWith('clavicle')) && v.y > bajo + yH && v.y < 1.5 + yH && Math.abs(v.x) < .2, inf, 'metal', col, undefined, .06)
    t.add(new T.CylinderGeometry(.085, .125, .085, 24, 1, true).scale(1, 1, 1.05).translate(0, 1.525 + yH, -.03), 'spine_03', 'metal', col)
    t.add(geo.aro(.086, .009, 0, 1.567 + yH, -.03, 1, 1.05), 'spine_03', 'metal', O)
  }
  const cinto = (y = 1.03 + yH, r = .165) => { t.add(new T.CylinderGeometry(r, r, .05, 28, 1, true).scale(1, 1, .8).translate(0, y, -.025), 'pelvis', 'tela', cuero, undefined, .08); t.add(geo.caja(.065, .06, .02, 0, y, r * .8 - .02), 'pelvis', 'metal', O, undefined, .085) }
  const mano = -hx - .07, mz = -.035, my = hy - .03
  const mango = (l: number, col: T.ColorRepresentation = cuero, r = .014) => t.add(new T.CylinderGeometry(r, r, l, 10).rotateX(Math.PI / 2).translate(mano, my, mz), 'hand_r', 'tela', col)
  const ponEscudo = (f: 'redondo' | 'cometa' | 'torre', e: number, col: T.ColorRepresentation, em: T.ColorRepresentation) => {
    // En pose T la cara exterior del antebrazo mira hacia arriba
    const M = new T.Matrix4().makeRotationY(-Math.PI / 2).premultiply(new T.Matrix4().makeTranslation(hx - .1, hy + (f === 'torre' ? .15 : .1), -.05)), bo = 'lowerarm_l'
    t.add(escudo(f, e).applyMatrix4(M), bo, 'tela', col); if (f !== 'redondo') t.add(escudo(f, e * 1.06).translate(0, -.012, 0).applyMatrix4(M), bo, 'metal', S)
    if (f === 'redondo') { t.add(geo.aro(.36 * e, .02, 0, 0, 0).applyMatrix4(M), bo, 'metal', S); t.add(geo.esfera(.09 * e, 0, .115 * e, 0, 1, .7, 1, 0, 1.6).applyMatrix4(M), bo, 'metal', em) }
    else {
      const k = f === 'torre' ? 1.5 : 1
      t.add(geo.caja(.05 * e, .02, .62 * e * k, 0, .034, .04).applyMatrix4(M), bo, 'metal', em); t.add(geo.caja(.42 * e, .02, .05 * e, 0, .03, -.1 * e).applyMatrix4(M), bo, 'metal', em)
      t.add(geo.esfera(.055 * e, 0, .04, -.1 * e, 1, .6, 1).applyMatrix4(M), bo, 'metal', O)
    }
  }
  const corona = (r: number, puntas: number, alto: number, y: number) => {
    const g = new T.CylinderGeometry(r * 1.05, r, alto, puntas * 4, 1, true), P = g.attributes.position
    for (let i = 0; i < P.count; i++) if (P.getY(i) > 0) { const a = Math.atan2(P.getX(i), P.getZ(i)); P.setY(i, alto / 2 + Math.max(0, Math.cos(a * puntas)) * alto * 1.3) }
    g.scale(1, 1, 1.2).translate(0, y, .0); g.computeVertexNormals(); t.add(g, 'Head', 'metal', O)
    t.add(g.clone().scale(.97, 1, .97), 'Head', 'metal', O)
    t.add(geo.aro(r * 1.02, .011, 0, y - alto / 2, 0, 1, 1.2), 'Head', 'metal', O)
    for (let i = 0; i < puntas; i++) { const a = i / puntas * Math.PI * 2; t.add(geo.esfera(.012, Math.sin(a) * r * 1.07, y + alto * 1.75, Math.cos(a) * r * 1.27), 'Head', 'metal', O); t.add(geo.esfera(.014, Math.sin(a) * r * 1.05, y, Math.cos(a) * r * 1.24, 1, 1, .7), 'Head', 'brillo', i % 2 ? E.brillo : 0xff2040) }
  }
  const pelo = async (n: string, col: T.ColorRepresentation) => {
    const { scene } = await loadGlb(n); scene.updateMatrixWorld(true)
    scene.traverse(o => { const m = o as T.SkinnedMesh; if (m.isSkinnedMesh) t.pegar(aMundo(m, x => b.idx.get(x) ?? 0), 'pelo', col) })
  }

  if (tipo === 'p') {
    peto(S, .016); hombreras(.095, 1, S, E.borde); cinto(); falda(1.05, .62, .17, .27, 'tela', C, 28, .03)
    t.add(new T.SphereGeometry(.123, 24, 12, 0, Math.PI * 2, 0, 1.62).scale(1, 1.02, 1.17).translate(0, 1.715, .0), 'Head', 'metal', S)
    t.add(new T.CylinderGeometry(.122, .2, .05, 28, 1, true).scale(1, 1, 1.12).translate(0, 1.7, 0), 'Head', 'metal', S)
    t.add(geo.aro(.2, .007, 0, 1.676, 0, 1, 1.12, 32), 'Head', 'metal', E.borde)
    t.add(geo.caja(.012, .13, .3, 0, 1.79, 0), 'Head', 'metal', E.borde)
    mango(2.05, 0x5a3a1e, .016)
    t.add(new T.ConeGeometry(.04, .26, 4).scale(1, 1, .4).rotateX(Math.PI / 2).translate(mano, my, 1.1), 'hand_r', 'metal', 0xe2e6ec)
    t.add(new T.CylinderGeometry(.03, .018, .07, 10).rotateX(Math.PI / 2).translate(mano, my, .97), 'hand_r', 'metal', O)
    ponEscudo('redondo', .82, C, O)
  } else if (tipo === 'r') {
    peto(S, .034, 1.0); hombreras(.155, 3, S, O); cinto(1.03, .195); falda(1.07, .6, .19, .31, 'metal', S, 14, .01); falda(1.02, .38, .185, .29, 'tela', C, 28, .02)
    t.cuerpo(brazo, .02, 'metal', S).cuerpo(muslo, .022, 'metal', S).cuerpo((h, v) => ante(h), .024, 'metal', S).cuerpo((h, v) => pant(h) && v.y < .5, .03, 'metal', S)
    // Yelmo con almenas: se reconoce como la torre
    t.add(new T.CylinderGeometry(.142, .13, .29, 20, 1).scale(1, 1, 1.14).translate(0, 1.7, .005), 'Head', 'metal', S)
    t.add(new T.CylinderGeometry(.165, .165, .05, 20).scale(1, 1, 1.12).translate(0, 1.86, .005), 'Head', 'metal', S)
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; t.add(new T.BoxGeometry(.066, .075, .036).rotateY(a).translate(Math.sin(a) * .148, 1.915, Math.cos(a) * .165), 'Head', 'metal', i % 2 ? S : E.borde) }
    t.add(geo.caja(.19, .017, .03, 0, 1.735, .148), 'Head', 'brillo', E.ojos)
    t.add(geo.caja(.022, .25, .02, 0, 1.69, .16), 'Head', 'metal', O); t.add(geo.caja(.2, .022, .02, 0, 1.765, .155), 'Head', 'metal', O)
    capa(.35, .4, C, O); ponEscudo('torre', 1.0, C, O)
    mango(1.1, 0x4a3018, .02)
    t.add(new T.BoxGeometry(.32, .17, .17).translate(mano, my, .62), 'hand_r', 'metal', S); t.add(new T.BoxGeometry(.05, .2, .2).translate(mano, my, .62), 'hand_r', 'metal', O)
    for (const s of [-1, 1]) t.add(new T.CylinderGeometry(.1, .11, .05, 8).rotateZ(Math.PI / 2).translate(mano + s * .17, my, .62), 'hand_r', 'metal', E.borde)
  } else if (tipo === 'n') {
    peto(S, .022, 1.02); hombreras(.125, 2, S, O); cinto(); falda(1.05, .68, .17, .26, 'tela', C, 28, .02, .9)
    t.cuerpo(muslo, .016, 'metal', S).cuerpo(brazo, .012, 'metal', S)
    t.add(new T.SphereGeometry(.135, 24, 16).scale(.98, 1.18, 1.14).translate(0, 1.705, .0), 'Head', 'metal', S)
    t.add(new T.ConeGeometry(.105, .17, 18).rotateX(Math.PI / 2).scale(1, .95, 1).translate(0, 1.665, .165), 'Head', 'metal', S)
    t.add(geo.caja(.17, .014, .06, 0, 1.745, .128), 'Head', 'brillo', E.ojos)
    t.add(geo.caja(.014, .1, .26, 0, 1.845, -.02), 'Head', 'metal', O)
    for (let i = 0; i < 9; i++) t.add(new T.SphereGeometry(.05 - i * .003, 8, 6).scale(.55, 1, 1.2).translate(0, 1.91 + Math.sin(i * .45) * .05 - i * i * .0035, .03 - i * .045), 'Head', 'tela', i % 3 === 2 ? C2 : C, () => .1 + i * .02)
    // Lanza de caballería
    t.add(new T.CylinderGeometry(.016, .034, 2.5, 12).rotateX(Math.PI / 2).translate(mano, my, .75), 'hand_r', 'tela', C)
    for (let i = 0; i < 6; i++) t.add(new T.CylinderGeometry(.03 - i * .0025, .031 - i * .0025, .1, 12).rotateX(Math.PI / 2).translate(mano, my, .35 + i * .3), 'hand_r', 'tela', C2)
    t.add(new T.ConeGeometry(.03, .2, 8).rotateX(Math.PI / 2).translate(mano, my, 2.08), 'hand_r', 'metal', 0xe2e6ec)
    t.add(new T.ConeGeometry(.1, .16, 18, 1, true).rotateX(Math.PI / 2).translate(mano, my, .1), 'hand_r', 'metal', O)
    capa(.62, .33, C, O); ponEscudo('cometa', .95, C, O)
  } else if (tipo === 'b') {
    falda(1.1, .06, .165, .33, 'tela', C, 36, .035); falda(1.06, .5, .175, .27, 'tela', C2, 32, .02, 1.1); cinto(1.06, .172)
    t.cuerpo((h, v) => torso(h) && v.y > 1.2, .014, 'tela', C); t.cuerpo(brazo, .02, 'tela', C).cuerpo(ante, .022, 'tela', C)
    for (const s of l2) t.add(new T.CylinderGeometry(.06, .115, .26, 18, 1, true).rotateZ(sg(s) * Math.PI / 2).translate(.6 * sg(s), 1.45, -.07), `lowerarm_${s}`, 'tela', C, v => .05)
    // Esclavina y estola
    t.add(new T.CylinderGeometry(.1, .285, .19, 32, 3, true).scale(1, 1, .72).translate(0, 1.47, -.035), 'spine_03', 'tela', C2, undefined, .22)
    t.add(geo.aro(.283, .01, 0, 1.376, -.035, 1, .72, 36), 'spine_03', 'metal', O, undefined, .225)
    for (const s of l2) t.add(geo.caja(.06, .72, .012, .075 * sg(s), 1.05, .165), v => [['spine_02', T.MathUtils.clamp((v.y - .8) / .4, 0, 1)], ['pelvis', 1 - T.MathUtils.clamp((v.y - .8) / .4, 0, 1)]], 'tela', E.estola, undefined, .075)
    // Mitra
    const m = new T.CylinderGeometry(.13, .118, .36, 32, 8), P = m.attributes.position
    for (let i = 0; i < P.count; i++) { const f = (P.getY(i) + .18) / .36, z = P.getZ(i), x = P.getX(i); P.setZ(i, z * (1 - f * f * .72) * 1.16); P.setX(i, x * (1 + .16 * f - f ** 4 * 1.05)) }
    m.computeVertexNormals(); t.add(m.translate(0, 1.94, 0), 'Head', 'tela', C2)
    t.add(geo.aro(.121, .014, 0, 1.775, 0, 1, 1.16), 'Head', 'metal', O); t.add(geo.caja(.022, .25, .02, 0, 1.93, .118).rotateX(0), 'Head', 'metal', O); t.add(geo.caja(.1, .022, .02, 0, 1.95, .114), 'Head', 'metal', O)
    await pelo('Hair_Beard', E.barba); capa(.12, .36, C, O)
    // Báculo con orbe
    mango(1.85, 0x5a3a1e, .017)
    t.add(new T.TorusGeometry(.095, .014, 8, 24, 5).rotateY(Math.PI / 2).translate(mano, my, 1.0), 'hand_r', 'metal', O)
    t.add(geo.esfera(.05, mano, my, 1.0), 'hand_r', 'brillo', E.brillo)
  } else if (tipo === 'q') {
    peto(E.metal2, .014, 1.09); hombreras(.1, 2, E.metal2, O); cinto(.99, .155)
    falda(1.02, .05, .155, .4, 'tela', C, 40, .045, 1.0); falda(1.0, .62, .162, .28, 'metal', E.metal2, 10, .01, 1.5)
    t.add(geo.esfera(.03, 0, 1.33, .148, 1, 1.3, .6), 'spine_03', 'brillo', E.brillo)
    await pelo('Hair_Long', E.peloReina); corona(.104, 9, .055, 1.735); capa(.05, .46, C2, O)
    t.add(espada(.86, .02, mano, my, mz), 'hand_r', 'metal', 0xf2f5fa); mango(.2)
    t.add(new T.BoxGeometry(.24, .028, .03).translate(mano, my, .08), 'hand_r', 'metal', O); t.add(geo.esfera(.024, mano, my, -.15), 'hand_r', 'brillo', E.brillo)
  } else {
    peto(E.metal2, .026, 1.02); hombreras(.14, 3, E.metal2, O); cinto(1.03, .185); falda(1.06, .4, .18, .31, 'tela', C, 32, .03, .7); falda(1.05, .68, .188, .3, 'metal', E.metal2, 12, .01, 1.0)
    t.cuerpo(muslo, .014, 'metal', S).cuerpo(brazo, .012, 'metal', S)
    for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; t.add(new T.IcosahedronGeometry(.052, 1).scale(1, .8, 1).translate(Math.sin(a) * .17, 1.515 - Math.cos(a) * .035, Math.cos(a) * .125 - .045), 'spine_03', 'tela', i % 5 === 2 ? 0x2b2320 : 0xe9e1d2) }
    await pelo('Hair_Beard', E.barba); await pelo('Hair_SimpleParted', E.barba); corona(.118, 7, .075, 1.785); capa(.03, .52, C, O)
    t.add(espada(1.18, .034, mano, my, mz), 'hand_r', 'metal', 0xf2f5fa); mango(.34)
    t.add(new T.BoxGeometry(.34, .036, .036).translate(mano, my, .1), 'hand_r', 'metal', O); t.add(geo.esfera(.034, mano, my, -.22), 'hand_r', 'metal', O)
    t.add(geo.esfera(.022, mano, my + .02, .1), 'hand_r', 'brillo', E.brillo)
  }
  if (!['r', 'n'].includes(tipo)) t.pegar(b.brows, 'pelo', tipo === 'q' ? E.peloReina : E.barba)
  return { ...t.geometria(), b }
}

const matCache = new Map<string, T.Material>()
const material = (m: Mat, b: Base, fem: boolean) => {
  const k = m + (m === 'piel' ? fem : ''), y = matCache.get(k); if (y) return y
  const X = texturas(), base = { vertexColors: true, side: T.DoubleSide } as const
  let r: T.MeshStandardMaterial
  if (m === 'metal') r = new T.MeshStandardMaterial({ ...base, metalness: 1, roughness: .46, roughnessMap: X.rough, normalMap: X.metal, normalScale: new T.Vector2(.35, .35), envMap: estudio(), envMapIntensity: .8 })
  else if (m === 'tela') r = new T.MeshStandardMaterial({ ...base, metalness: 0, roughness: .92, normalMap: X.tela, normalScale: new T.Vector2(.5, .5) })
  else if (m === 'malla') r = new T.MeshStandardMaterial({ ...base, metalness: .85, roughness: .5, normalMap: X.malla, normalScale: new T.Vector2(1.3, 1.3) })
  else if (m === 'piel') { const s = b.bodyMat; r = new T.MeshStandardMaterial({ ...base, map: s.map, normalMap: s.normalMap, roughness: .72 }) }
  else if (m === 'pelo') r = new T.MeshStandardMaterial({ ...base, roughness: .7, metalness: .05, alphaTest: .0 })
  else r = new T.MeshStandardMaterial({ ...base, roughness: .3 })
  const brilla = m === 'brillo'
  r.onBeforeCompile = s => {
    s.uniforms.uT = viento
    s.vertexShader = 'attribute float sway,capa;uniform float uT;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nmvPosition.xyz*=1.-capa/length(mvPosition.xyz);gl_Position=projectionMatrix*mvPosition;').replace('#include <begin_vertex>', `#include <begin_vertex>
      { float ph = position.x*3. + position.y*2.5 - uT*2.6 + modelMatrix[3].x + modelMatrix[3].z*1.7; transformed.z -= sway*(.10 + .13*sin(ph)*.7 + .05*sin(ph*2.3)); transformed.x += sway*.05*sin(ph*.8); }`)
    if (brilla) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor.rgb * 3.2;')
  }
  r.customProgramCacheKey = () => 'g' + m
  matCache.set(k, r); return r
}

const clips = Promise.all([loadGlb('anim1'), loadGlb('anim2')]).then(a => new Map(a.flatMap(g => g.animations).map(c => {
  // Solo rotaciones y la cadera: así sirven para cuerpos de distinta proporción
  c.tracks = c.tracks.filter(t => /quaternion$/.test(t.name) || /pelvis\.position/.test(t.name)); return [c.name, c]
})))
clips.catch(() => {})

const geos = new Map<string, ReturnType<typeof construir>>()
export interface Guerrero { grupo: T.Group, tipo: Tipo, play(n: string, o?: { una?: boolean, fade?: number, vel?: number }): number, update(dt: number): void, mats: T.Material[], altura: number, libera(): void }
const ESC: Record<Tipo, number> = { p: .98, r: 1.2, n: 1, b: 1.04, q: 1.12, k: 1.14 }

export const crearGuerrero = async (tipo: Tipo, E: Ejercito): Promise<Guerrero> => {
  const k = tipo + E.id; if (!geos.has(k)) geos.set(k, construir(tipo, E).then(async x => ({ ...x, g: (await enCelular([x.g], .003))[0] })))
  const [{ g, usados, b }, C, cab] = await Promise.all([geos.get(k)!, clips, tipo === 'n' ? crearCaballo(E) : null])
  // Clonar solo los huesos
  const copia = new Map<T.Object3D, T.Object3D>(), raiz = new T.Group()
  const clon = (o: T.Object3D): T.Object3D | null => {
    if ((o as T.Mesh).isMesh) return null
    const n = (o as T.Bone).isBone ? new T.Bone() : new T.Group(); n.name = o.name; n.position.copy(o.position); n.quaternion.copy(o.quaternion); n.scale.copy(o.scale); copia.set(o, n)
    for (const c of o.children) { const x = clon(c); if (x) n.add(x) } return n
  }
  const esq = clon(b.root)!; raiz.add(esq)
  const huesos = b.bones.map(x => copia.get(x) as T.Bone), mats = usados.map(m => material(m, b, tipo === 'q'))
  const m = new T.SkinnedMesh(g, mats); m.bind(new T.Skeleton(huesos, b.inv), new T.Matrix4()); m.castShadow = m.receiveShadow = true; m.frustumCulled = false
  raiz.add(m); raiz.scale.setScalar(ESC[tipo])
  const grupo = new T.Group(); grupo.add(raiz)
  const mix = new T.AnimationMixer(esq); let act: T.AnimationAction | null = null
  if (cab) { grupo.add(cab.raiz); raiz.position.set(0, .28, -.12) }
  const montado = !!cab
  const w: Guerrero = {
    grupo, tipo, mats, altura: montado ? 2.35 : 1.85 * ESC[tipo],
    play(n, o = {}) {
      if (cab) { cab.play(n, o); if (n !== 'death') { n = 'ride' } }
      const c = C.get(n); if (!c) return 1
      const a = mix.clipAction(c), f = o.fade ?? .22
      if (a === act && !o.una) return c.duration
      a.reset(); a.timeScale = o.vel ?? 1
      if (o.una) { a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true } else { a.setLoop(T.LoopRepeat, Infinity); a.time = Math.random() * c.duration }
      a.fadeIn(f).play(); if (act && act !== a) act.fadeOut(f); act = a
      return c.duration / (o.vel ?? 1)
    },
    update(dt) { mix.update(dt); if (cab) { cab.update(dt); raiz.position.y = .28 + cab.dy() } },
    libera() { mix.stopAllAction(); m.skeleton.dispose(); cab?.libera() },
  }
  return w
}

const suaveCache = new Map<string, Promise<{ g: T.BufferGeometry, b: Base }>>()
const crearCaballo = async (E: Ejercito) => {
  const K = .4
  if (!suaveCache.has(E.id)) suaveCache.set(E.id, loadGlb('horse').then(async ({ scene }) => {
    scene.updateMatrixWorld(true)
    const sk: T.SkinnedMesh[] = []; scene.traverse(o => { if ((o as T.SkinnedMesh).isSkinnedMesh) sk.push(o as T.SkinnedMesh) })
    const bones = sk[0].skeleton.bones, idx = new Map(bones.map((b, i) => [b.name, i]))
    const base = { bones, idx, root: scene, inv: bones.map(b => b.matrixWorld.clone().invert()) } as unknown as Base, t = new Taller(base)
    const col: Record<string, number> = { Main: E.caballo, Main_Light: E.caballo, Main_Dark: 0x15100d, Hair: E.crin, Muzzle: 0x2a201c, Hooves: 0x1a1512, Eye_Black: 0x050505, Eye_White: 0xdddddd }
    for (const m of sk) t.pegar(aMundo(m, n => idx.get(n) ?? 0), 'tela', col[(m.material as T.Material).name] ?? E.caballo)
    // Gualdrapa: se extrae del propio cuerpo del caballo e infla
    const cu = aMundo(sk[0], n => idx.get(n) ?? 0)
    t.cuerpo((h, v) => /Torso|Back$|Neck1|Shoulder|BackLeg|UpperLeg/.test(h) && v.y > 1.75, .1, 'tela', E.tela, cu, .1)
    t.cuerpo((h, v) => /Neck/.test(h) && v.y > 2.7, .07, 'metal', E.metal, cu)
    t.cuerpo((h, v) => /Head/.test(h) && v.z < 3.2 && v.y > 3.7, .05, 'metal', E.metal, cu)
    t.add(new T.CylinderGeometry(1.0, 1.42, 1.25, 40, 5, true).scale(.72, 1, 1.42).translate(0, 1.72, -.1), v => { const k = v.z > .6 ? 'Torso3' : v.z < -.8 ? 'Back' : 'Torso2'; return [[k, 1]] }, 'tela', E.tela, v => Math.max(0, 2.3 - v.y) * .5, .12)
    t.add(new T.TorusGeometry(1.42, .05, 6, 40).rotateX(Math.PI / 2).scale(.72, 1, 1.42).translate(0, 1.1, -.1), v => { const k = v.z > .6 ? 'Torso3' : v.z < -.8 ? 'Back' : 'Torso2'; return [[k, 1]] }, 'metal', E.oro, () => .6, .13)
    t.add(new T.SphereGeometry(.62, 18, 10).scale(1, .42, 1.15).translate(0, 3.12, -.1), 'Torso2', 'tela', 0x3b2616)
    t.add(new T.ConeGeometry(.09, .6, 8).rotateX(.5).translate(0, 4.62, 2.86), 'Head', 'metal', E.oro)
    const x = t.geometria(); return { ...x, g: (await enCelular([x.g], .015))[0], b: base }
  }) as never)
  const { g, usados, b } = await suaveCache.get(E.id) as unknown as { g: T.BufferGeometry, usados: Mat[], b: Base }
  const copia = new Map<T.Object3D, T.Object3D>()
  const clon = (o: T.Object3D): T.Object3D | null => { if ((o as T.Mesh).isMesh) return null; const n = (o as T.Bone).isBone ? new T.Bone() : new T.Group(); n.name = o.name; n.position.copy(o.position); n.quaternion.copy(o.quaternion); n.scale.copy(o.scale); copia.set(o, n); for (const c of o.children) { const x = clon(c); if (x) n.add(x) } return n }
  const raiz = new T.Group(), esq = clon(b.root)!; raiz.add(esq); raiz.scale.setScalar(K)
  const m = new T.SkinnedMesh(g, usados.map(u => material(u, b, false))); m.bind(new T.Skeleton(b.bones.map(x => copia.get(x) as T.Bone), b.inv), new T.Matrix4()); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; raiz.add(m)
  const { animations } = await loadGlb('horse'), C = new Map(animations.map(a => [a.name, a])), mix = new T.AnimationMixer(esq); let act: T.AnimationAction | null = null
  const torso = copia.get(b.bones[b.idx.get('Torso2')!])!, v = new T.Vector3(); esq.updateMatrixWorld(true); const y0 = torso.getWorldPosition(v).y
  const EQ: Record<string, string> = { swordIdle: 'idle', idle: 'idle', walk: 'walk', jog: 'gallop', sprint: 'gallop', death: 'death', hit: 'idle2' }
  return {
    raiz,
    play(n: string, o: { una?: boolean, fade?: number, vel?: number }) {
      const c = C.get(EQ[n] ?? 'attack')!, a = mix.clipAction(c); if (a === act && !o.una) return
      a.reset(); a.timeScale = n === 'jog' ? .8 : 1; if (o.una) { a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true } else { a.setLoop(T.LoopRepeat, Infinity); a.time = Math.random() * c.duration }
      a.fadeIn(.2).play(); if (act && act !== a) act.fadeOut(.2); act = a
    },
    update(dt: number) { mix.update(dt) },
    dy() { torso.getWorldPosition(v); raiz.worldToLocal(v); return (v.y - y0) * K },
    libera() { mix.stopAllAction(); m.skeleton.dispose() },
  }
}
