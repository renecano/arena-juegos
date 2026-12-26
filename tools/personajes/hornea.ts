// Convierte los personajes de reparto*.ts en public/m/pj_<id>.glb.   npm run personajes [id id …]
import { Document, NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions'
import { prune, quantize, reorder } from '@gltf-transform/functions'
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import fs from 'node:fs'
import { malla, type S } from './sdf'
import { MAT, type Eje, type P } from './base'
import { REPARTO } from './reparto'

export const HUESOS = ['hips', 'spine', 'chest', 'head', 'upperarm.l', 'lowerarm.l', 'hand.l', 'upperarm.r', 'lowerarm.r', 'hand.r', 'upperleg.l', 'lowerleg.l', 'foot.l', 'upperleg.r', 'lowerleg.r', 'foot.r']
await MeshoptEncoder.ready; await MeshoptSimplifier.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
const sua = (a: number, b: number, x: number) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }, B = (n: string) => HUESOS.indexOf(n)
const pesos = (w: P['w'], x: number, y: number): [number, number][] => {
  const l = x > 0 ? 'l' : 'r', X = Math.abs(x)
  if (w === 'mano') return [[B('hand.' + l), 1]]
  if (w === 'brazo') { const a = sua(.12, .27, X), b = sua(.385, .525, X), c = sua(.705, .765, X); return [[B('chest'), 1 - a], [B('upperarm.' + l), a * (1 - b)], [B('lowerarm.' + l), b * (1 - c)], [B('hand.' + l), c]] }
  if (w === 'pierna') { const a = sua(.57, .46, y), b = sua(.345, .24, y), c = sua(.185, .11, y); return [[B('hips'), 1 - a], [B('upperleg.' + l), a * (1 - b)], [B('lowerleg.' + l), b * (1 - c)], [B('foot.' + l), c]] }
  if (w === 'torso') { const a = sua(.47, .68, y), b = sua(.78, 1.0, y); return [[B('hips'), 1 - a], [B('spine'), a * (1 - b)], [B('chest'), b]] }
  if (w === 'falda') { const a = sua(.5, .68, y), k = sua(.56, .3, y) * .5, d = sua(-.14, .14, x); return [[B('hips'), (1 - a) * (1 - k)], [B('spine'), a], [B('upperleg.l'), (1 - a) * k * d], [B('upperleg.r'), (1 - a) * k * (1 - d)]] }
  return [[B(w), 1]]
}
const grupo = (q: P) => q.eje ? 'e' + JSON.stringify(q.eje) : q.w === 'falda' ? 'falda' : q.w === 'hips' || q.w === 'spine' || q.w === 'chest' ? 'torso' : q.w
const lejos = (s: S, x: number, y: number, z: number) => Math.hypot(Math.max(s.a[0] - x, 0, x - s.b[0]), Math.max(s.a[1] - y, 0, y - s.b[1]), Math.max(s.a[2] - z, 0, z - s.b[2]))
interface Lote { p: number[], n: number[], c: number[], m: number[], j: number[], w: number[], ia: number[], ib: number[] }
const vacio = (): Lote => ({ p: [], n: [], c: [], m: [], j: [], w: [], ia: [], ib: [] })

const hornea = async (id: string) => {
  const t0 = Date.now(), R = REPARTO[id](), sol = R.filter(q => q.vidrio == null), ejes: Eje[] = [], lotes: Record<string, Lote> = { cuerpo: vacio(), atras: vacio(), vidrio: vacio() }
  for (const q of R) {
    const M = malla(q.s, q.h ?? .015), nv = M.p.length / 3, g = grupo(q); if (!nv) { console.log('  vacía', id, q.m, q.w, q.s.a.map(v => v.toFixed(2)).join()); continue }
    let je = -1; if (q.eje) { const k = JSON.stringify(q.eje); je = ejes.findIndex(e => JSON.stringify(e) === k); if (je < 0) je = ejes.push(q.eje) - 1 }
    const oculto = new Uint8Array(nv), ao = new Float32Array(nv).fill(1)
    for (let v = 0; v < nv; v++) {
      const [x, y, z] = [M.p[v * 3], M.p[v * 3 + 1], M.p[v * 3 + 2]], [nx, ny, nz] = [M.n[v * 3], M.n[v * 3 + 1], M.n[v * 3 + 2]]
      for (const o of sol) if (o !== q && grupo(o) === g && !lejos(o.s, x, y, z) && o.s.d(x, y, z) < -.008) { oculto[v] = 1; break }
      if (oculto[v] || q.vidrio != null || q.m === 'luz') continue
      const [tx, ty, tz] = Math.abs(ny) < .9 ? [nz, 0, -nx] : [0, -nz, ny], tl = Math.hypot(tx, ty, tz), [ax, ay, az] = [tx / tl, ty / tl, tz / tl], [bx, by, bz] = [ny * az - nz * ay, nz * ax - nx * az, nx * ay - ny * ax]; let oc = 0
      for (let d = 0; d < 5; d++) { const k = d ? .8 : 0, A = d * Math.PI / 2 + .4, u = Math.cos(A) * k, w = Math.sin(A) * k, l = 1 / Math.hypot(1, k), dx = (nx + ax * u + bx * w) * l, dy = (ny + ay * u + by * w) * l, dz = (nz + az * u + bz * w) * l; for (const r of [.035, .09, .2]) { const X = x + dx * r, Y = y + dy * r, Z = z + dz * r; let m = r * l; for (const o of sol) if (o.eje === q.eje || !o.eje) if (lejos(o.s, X, Y, Z) < m) m = Math.min(m, o.s.d(X, Y, Z)); oc += Math.max(0, 1 - Math.max(0, m) / (r * l)) * (d ? .16 : .3) * (r < .05 ? .6 : r < .1 ? .5 : .4) } }
      ao[v] = Math.max(q.c === 0xfffaf0 ? .78 : .12, 1 - oc * 1.05)
    }
    const idx: number[] = []; for (let i = 0; i < M.i.length; i += 3) if (!(oculto[M.i[i]] && oculto[M.i[i + 1]] && oculto[M.i[i + 2]])) idx.push(M.i[i], M.i[i + 1], M.i[i + 2]); if (!idx.length) continue
    const P3 = new Float32Array(M.p), N3 = new Float32Array(M.n), I = new Uint32Array(idx), pinta = typeof q.c === 'function', at = pinta ? new Float32Array(nv * 6) : N3
    if (typeof q.c === 'function') for (let v = 0; v < nv; v++) { const c = q.c(M.p[v * 3], M.p[v * 3 + 1], M.p[v * 3 + 2]); at.set([N3[v * 3], N3[v * 3 + 1], N3[v * 3 + 2], (c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255], v * 6) }
    const simp = (e: number, pn: number, pc: number) => MeshoptSimplifier.simplifyWithAttributes(I, P3, 3, at, pinta ? 6 : 3, pinta ? [pn, pn, pn, pc, pc, pc] : [pn, pn, pn], null, 0, e, ['ErrorAbsolute'])[0]
    const a = simp(.0016, .012, .25), b = simp(.0065, .02, .12), L = lotes[q.vidrio != null ? 'vidrio' : q.atras ? 'atras' : 'cuerpo'], usa = new Map<number, number>(), mt = MAT[q.m]
    const mete = (v: number) => {
      let n = usa.get(v); if (n != null) return n; n = L.p.length / 3; usa.set(v, n); const [x, y, z] = [M.p[v * 3], M.p[v * 3 + 1], M.p[v * 3 + 2]], c = typeof q.c === 'function' ? q.c(x, y, z) : q.c
      L.p.push(x, y, z); L.n.push(M.n[v * 3], M.n[v * 3 + 1], M.n[v * 3 + 2]); L.c.push(c >> 16 & 255, c >> 8 & 255, c & 255, q.vidrio != null ? q.vidrio * 255 : ao[v] * 255); L.m.push(mt[0] * 255, mt[1] * 255, mt[2] * 17, mt[3] * 255)
      let ws = je >= 0 ? [[HUESOS.length + je, 1]] : pesos(q.w, x, y).filter(k => k[1] > .004); const s = ws.reduce((t, k) => t + k[1], 0); let u = ws.map(k => Math.round(k[1] / s * 255)); u[u.indexOf(Math.max(...u))] += 255 - u.reduce((t, k) => t + k, 0); for (let k = 0; k < 4; k++) { L.j.push(ws[k]?.[0] ?? 0); L.w.push(u[k] ?? 0) } return n
    }
    for (const v of a) L.ia.push(mete(v)); for (const v of b) L.ib.push(mete(v))
  }
  const info: string[] = []
  // Dos archivos: pj_<id> para los juegos y pj_<id>_a, más fina, para la Colección y los retratos.
  for (const n of ['a', 'b'] as const) {
    const D = new Document(), buf = D.createBuffer(), esc = D.createScene('pj').setExtras({ huesos: HUESOS, ejes })
    for (const [k, L] of Object.entries(lotes)) {
      const ix = L[n === 'a' ? 'ia' : 'ib']; if (!ix.length) continue; const vs = [...new Set(ix)], de = new Map(vs.map((v, i) => [v, i])), toma = (l: number[], s: number) => vs.flatMap(v => l.slice(v * s, v * s + s)), ac = (t: any, a: any, z = false) => D.createAccessor().setType(t).setArray(a).setNormalized(z).setBuffer(buf)
      const pr = D.createPrimitive().setIndices(ac('SCALAR', new Uint32Array(ix.map(v => de.get(v)!)))).setAttribute('POSITION', ac('VEC3', new Float32Array(toma(L.p, 3)))).setAttribute('NORMAL', ac('VEC3', new Float32Array(toma(L.n, 3)))).setAttribute('_COL', ac('VEC4', new Uint8Array(toma(L.c, 4)), true)).setAttribute('_MAT', ac('VEC4', new Uint8Array(toma(L.m, 4)), true)).setAttribute('_JO', ac('VEC4', new Uint8Array(toma(L.j, 4)))).setAttribute('_PE', ac('VEC4', new Uint8Array(toma(L.w, 4)), true))
      esc.addChild(D.createNode(k + '_' + n).setMesh(D.createMesh(k + '_' + n).addPrimitive(pr))); info.push(`${k}_${n} ${ix.length / 3}`)
    }
    await D.transform(reorder({ encoder: MeshoptEncoder }), quantize({ pattern: /^(POSITION|NORMAL)$/, quantizePosition: 14, quantizeNormal: 8 })); D.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE })
    const f = `public/m/pj_${id}${n === 'a' ? '_a' : ''}.glb`; await io.write(f, D); info.push(Math.round(fs.statSync(f).size / 1024) + ' KB')
  }
  console.log(id, info.join(', '), Date.now() - t0 + ' ms')
}
/** Esqueleto y animaciones de KayKit sin su malla ni su textura. */
const base = async () => {
  const { MeshoptDecoder } = await import('meshoptimizer'); await MeshoptDecoder.ready; io.registerDependencies({ 'meshopt.decoder': MeshoptDecoder }); const D = await io.read('public/m/kk_knight.glb'), R = D.getRoot()
  for (const n of R.listNodes()) { n.setMesh(null); n.setSkin(null) } for (const l of [R.listSkins(), R.listMeshes(), R.listMaterials(), R.listTextures()]) for (const x of l) x.dispose(); await D.transform(prune({ keepLeaves: true })); await io.write('public/m/pj_base.glb', D); console.log('base', Math.round(fs.statSync('public/m/pj_base.glb').size / 1024) + ' KB')
}
if (process.argv.includes('base')) await base()
const ids = process.argv.slice(2).filter(x => x in REPARTO); for (const id of ids.length ? ids : process.argv.includes('base') ? [] : Object.keys(REPARTO)) await hornea(id)
