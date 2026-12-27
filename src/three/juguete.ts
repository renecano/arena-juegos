import * as T from 'three'
import * as BGU from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { canvasTex, loadEnv, loadGlb, Particles, rng } from './kit'
import { cieloPintado } from './cielo'
import { sinTrazo } from './dibujo'
import { enParcelas } from './parcelas'
import type { Escena } from './escena'
import { armar, posa, type Pieza, type Solido, type V3 } from '../../shared/fisica'

type G = T.BufferGeometry
type Dib = (g: CanvasRenderingContext2D, s: number) => void
export interface Tema { cielo: [number, number], niebla: number, luz: number, nube: number, sombra: number, pisos: [string, string][], borde: [string, string], deco: 'dulce' | 'fabrica' | 'cumbre' | 'noche' | 'golf' }
export const TEMAS: Tema[] = [
  { cielo: [0x49b6ff, 0xffd9ec], niebla: 0xffd3e8, luz: 0xfff0d8, nube: 0xffeef8, sombra: 0xf0b4dc, pisos: [['#ff8fc7', '#ffb3da'], ['#6fd6ff', '#a4e7ff'], ['#ffd257', '#ffe48f']], borde: ['#ffffff', '#ff5d9e'], deco: 'dulce' },
  { cielo: [0x2f9fd8, 0xffe2ad], niebla: 0xffdcab, luz: 0xffe9c4, nube: 0xfff3dd, sombra: 0xe6b683, pisos: [['#ff9a3d', '#ffb566'], ['#38c8b4', '#66dccb'], ['#8f7bff', '#aa9aff']], borde: ['#ffd23f', '#2b2f3a'], deco: 'fabrica' },
  { cielo: [0x3f8dff, 0xdaf3ff], niebla: 0xd4efff, luz: 0xfff6e4, nube: 0xffffff, sombra: 0xa9cdec, pisos: [['#7ddb6a', '#98e688'], ['#5bb8ff', '#86ccff'], ['#ff8a70', '#ffa793']], borde: ['#ffffff', '#4a7dff'], deco: 'cumbre' },
  { cielo: [0x2a1a78, 0xff8fb0], niebla: 0xd97fc0, luz: 0xffd9c0, nube: 0xb98af0, sombra: 0x6a3fc0, pisos: [['#ff6fb5', '#ff8fc8'], ['#5ad1ff', '#86e0ff'], ['#ffcf4a', '#ffdf80']], borde: ['#ffffff', '#8b5cff'], deco: 'noche' },
  { cielo: [0x38a8ff, 0xd8f6ff], niebla: 0xcdf1fb, luz: 0xfff3d8, nube: 0xffffff, sombra: 0xb7dcec, pisos: [['#59c23c', '#6bd04a'], ['#59c23c', '#6bd04a'], ['#59c23c', '#6bd04a']], borde: ['#ffffff', '#e8452f'], deco: 'golf' },
]
const rayas = (a: string, b: string, n = 4): Dib => (g, s) => { g.fillStyle = a; g.fillRect(0, 0, s, s); g.fillStyle = b; const w = s / n; for (let i = -n; i < n * 2; i += 2) { g.beginPath(); g.moveTo(i * w, 0); g.lineTo((i + 1) * w, 0); g.lineTo((i + 1) * w + s, s); g.lineTo(i * w + s, s); g.fill() } }
const cuadros = (a: string, b: string, n = 2): Dib => (g, s) => { g.fillStyle = a; g.fillRect(0, 0, s, s); g.fillStyle = b; const w = s / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i + j) % 2) g.fillRect(i * w, j * w, w, w) }
const losa = (a: string, b: string): Dib => (g, s) => { cuadros(a, b)(g, s); g.fillStyle = '#ffffff30'; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = (i + .5) * s / 2, y = (j + .5) * s / 2, r = s * .075; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() } }
const tablon = (a: string, b: string): Dib => (g, s) => { g.fillStyle = a; g.fillRect(0, 0, s, s); g.fillStyle = b; for (let i = 0; i < 4; i++) { g.fillRect(0, i * s / 4, s, s * .02); g.fillRect(((i * 37) % 100) / 100 * s, i * s / 4, s * .02, s / 4) } g.globalAlpha = .25; for (let i = 0; i < 26; i++) g.fillRect((i * 53 % 100) / 100 * s, (i * 29 % 100) / 100 * s, s * .16, s * .008); g.globalAlpha = 1 }
const ladrillo: Dib = (g, s) => { g.fillStyle = '#f3e3c6'; g.fillRect(0, 0, s, s); const C = ['#e2694d', '#ea7c5c', '#d95d45']; for (let j = 0; j < 6; j++) for (let i = -1; i < 4; i++) { g.fillStyle = C[(i * 7 + j * 3 + 9) % 3]; g.beginPath(); g.roundRect((i + (j % 2) * .5) * s / 3 + 5, j * s / 6 + 5, s / 3 - 10, s / 6 - 10, 9); g.fill() } }
const pay = (c: string[], n: number, aro = '#ffffff'): Dib => (g, s) => { for (let i = 0; i < n; i++) { g.fillStyle = c[i % c.length]; g.beginPath(); g.moveTo(s / 2, s / 2); g.arc(s / 2, s / 2, s * .72, i / n * 6.2832, (i + 1) / n * 6.2832 + .01); g.fill() } g.lineWidth = s * .035; g.strokeStyle = aro; g.beginPath(); g.arc(s / 2, s / 2, s * .455, 0, 7); g.stroke(); g.fillStyle = aro; g.beginPath(); g.arc(s / 2, s / 2, s * .07, 0, 7); g.fill() }
const diana: Dib = (g, s) => { ['#ff3d6e', '#ffffff', '#ff3d6e', '#ffd23f'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(s / 2, s / 2, s * (.72 - i * .15), 0, 7); g.fill() }) }

/** Material de juguete: plástico brillante con su dibujo. */
const plastico = (d: Dib | null, o: { c?: number, r?: number, tam?: number, brillo?: number } = {}) => { const m = new T.MeshPhysicalMaterial({ color: o.c ?? 0xffffff, map: d ? canvasTex(o.tam ?? 256, d) : null, roughness: o.r ?? .42, metalness: 0, clearcoat: o.brillo ?? .5, clearcoatRoughness: .25, vertexColors: true }); return m }
const MATS = (t: Tema): Record<string, () => T.Material> => {
  const p = (i: number) => () => plastico(losa(...t.pisos[i])), golf = t.deco === 'golf'
  return {
    p0: p(0), p1: p(1), p2: p(2), meta: () => plastico(cuadros('#ffffff', '#23242e')), borde: () => plastico(rayas(...t.borde)), movil: () => plastico(rayas('#ffd23f', '#ffffff')), poste: () => plastico(rayas('#8b5cff', '#a884ff', 2)), golpe: () => plastico(rayas('#ff3d4f', '#ffffff')),
    tronco: () => plastico(tablon('#b97a45', '#7a4a26'), { r: .8, brillo: 0 }), puerta: () => plastico(puertaD), falsa: () => plastico(puertaD), rebota: () => plastico(diana), disco: () => plastico(pay([t.pisos[0][0], '#ffffff', t.pisos[1][0], '#ffffff'], 8, golf ? '#e8452f' : '#ffffff'), { tam: 512 }),
    pasto: () => plastico((g, s) => { g.fillStyle = t.pisos[0][0]; g.fillRect(0, 0, s, s); g.fillStyle = t.pisos[0][1]; g.fillRect(0, 0, s, s / 2); g.globalAlpha = .13; for (let i = 0; i < 700; i++) { g.fillStyle = i % 2 ? '#1c6b1c' : '#d8ff9a'; g.fillRect(i * 73 % s, i * 131 % s, 2, 6) } g.globalAlpha = 1 }, { r: .95, brillo: 0 }), rampa: () => plastico((g, s) => { g.fillStyle = '#49ad33'; g.fillRect(0, 0, s, s); g.strokeStyle = '#7fe05c'; g.lineWidth = s * .07; for (let i = -1; i < 3; i++) { g.beginPath(); g.moveTo(s * .15, i * s / 2 + s * .3); g.lineTo(s * .5, i * s / 2); g.lineTo(s * .85, i * s / 2 + s * .3); g.stroke() } }, { r: .95, brillo: 0 }),
    barda: () => plastico(rayas('#ffffff', '#e8452f')), bloque: () => plastico(cuadros('#ffb52e', '#ff8a1c')), tope: () => plastico(diana), ladrillo: () => plastico(ladrillo, { r: .9, brillo: 0 }), aspa: () => plastico(rayas('#ff3d4f', '#ffffff')), tuberia: () => plastico(rayas('#1fb85a', '#35d873', 2)), arena: () => plastico((g, s) => { g.fillStyle = '#f7dc98'; g.fillRect(0, 0, s, s); g.fillStyle = '#e6c272'; for (let i = 0; i < 90; i++) g.fillRect(i * 57 % s, i * 91 % s, 9, 4) }, { r: 1, brillo: 0 }),
  }
}
const puertaD: Dib = (g, s) => { g.fillStyle = '#ff5fa8'; g.fillRect(0, 0, s, s); g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = s * (i % 2 ? .14 : .3); g.lineTo(s / 2 + Math.cos(a) * r, s / 2 + Math.sin(a) * r) } g.fill() }

/** UV plano según hacia dónde mira cada cara, para que el dibujo no se estire. */
const forra = (g: G, k: number | 'cara', base = 1): G => {
  const x = g.index ? g.toNonIndexed() : g; for (const q of Object.keys(x.attributes)) if (!['position', 'normal', 'uv'].includes(q)) x.deleteAttribute(q)
  x.computeBoundingBox(); const b = x.boundingBox!, z = b.getSize(new T.Vector3()), p = x.attributes.position, n = x.attributes.normal, u = new Float32Array(p.count * 2), c = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i += 3) {
    let nx = 0, ny = 0, nz = 0; for (let j = 0; j < 3; j++) { nx += Math.abs(n.getX(i + j)); ny += Math.abs(n.getY(i + j)); nz += Math.abs(n.getZ(i + j)) }
    for (let j = i; j < i + 3; j++) {
      const X = p.getX(j), Y = p.getY(j), Z = p.getZ(j); let a: number, d: number
      if (k === 'cara') { if (ny >= nx && ny >= nz) { a = (X - b.min.x) / z.x; d = (Z - b.min.z) / z.z } else if (nx > nz) { a = (Z - b.min.z) / z.z; d = (Y - b.min.y) / z.y } else { a = (X - b.min.x) / z.x; d = (Y - b.min.y) / z.y } }
      else if (ny >= nx && ny >= nz) { a = X / k; d = Z / k } else if (nx > nz) { a = Z / k; d = Y / k } else { a = X / k; d = Y / k }
      u[j * 2] = a; u[j * 2 + 1] = d; const o = 1 - (1 - base) * Math.min(1, Math.max(0, (b.max.y - .35 - Y) / Math.max(.6, z.y))); c[j * 3] = o; c[j * 3 + 1] = o * (base < 1 ? .96 : 1); c[j * 3 + 2] = o
    }
  }
  x.setAttribute('uv', new T.BufferAttribute(u, 2)); x.setAttribute('color', new T.BufferAttribute(c, 3)); return x
}
const PLANTA = /^(p\d|borde|meta|pasto|movil|rampa)$/, CARA = /^(puerta|falsa|rebota|disco|tope)$/
/** Lo que se ve de una pieza. Los pisos llevan más cuerpo hacia abajo que su versión física. */
const forma = (s: Solido, golf: boolean): G => {
  const [a, b, c] = s.m, k = CARA.test(s.mat) ? 'cara' : golf ? (s.mat === 'barda' ? .8 : s.mat === 'pasto' ? 2 : 1.6) : 4; let g: G
  if (s.t === 'tubo') {
    if (s.mat === 'tuberia') { const e = b, r = a; g = new T.LatheGeometry([[r * .72, -e], [r * 1.12, -e], [r * 1.12, -e + .28], [r, -e + .28], [r, e], [r * .72, e], [r * .72, -e]].map(q => new T.Vector2(q[0], q[1])), 28) }
    else { const r = Math.min(.14, b * .5, a * .3), y0 = s.mat === 'disco' ? -b - (golf ? .5 : .9) : -b, P: T.Vector2[] = [new T.Vector2(0, y0), new T.Vector2(a - r, y0)]; for (let i = 0; i <= 4; i++) P.push(new T.Vector2(a - r + Math.sin(i / 4 * Math.PI / 2) * r, y0 + r - Math.cos(i / 4 * Math.PI / 2) * r)); for (let i = 0; i <= 4; i++) P.push(new T.Vector2(a - r + Math.cos(i / 4 * Math.PI / 2) * r, b - r + Math.sin(i / 4 * Math.PI / 2) * r)); P.push(new T.Vector2(0, b)); g = new T.LatheGeometry(P, s.mat.startsWith('loseta') ? 6 : 32) }
    const f = forra(g, k); if (s.mat === 'disco') { const n = f.attributes.normal, u = f.attributes.uv; for (let i = 0; i < n.count; i++) if (Math.abs(n.getY(i)) < .5) u.setXY(i, .5 + .455 * Math.SQRT1_2, .5 + .455 * Math.SQRT1_2) } return f
  }
  if (PLANTA.test(s.mat) && !s.r) { const e = golf ? .9 : 1.7; g = new RoundedBoxGeometry(a * 2, b * 2 + e, c * 2, 3, golf ? .06 : .22).translate(0, -e / 2, 0); return forra(g.translate(s.mov ? 0 : s.p[0], 0, s.mov ? 0 : s.p[2]), k, .55).translate(s.mov ? 0 : -s.p[0], 0, s.mov ? 0 : -s.p[2]) }
  g = new RoundedBoxGeometry(a * 2, b * 2, c * 2, 3, Math.min(golf ? .07 : .2, a * .8, b * .8, c * .8)); return forra(g, k)
}

export interface Mundo { grupo: T.Group, piezas: Pieza[], movil: { m: T.Object3D, q: Pieza }[], losetas: T.InstancedMesh[], falsas: { m: T.Mesh, s: Solido, v: number }[], est: T.Group[], posa(t: number): void, quita(): void }
/** Convierte la lista de piezas de la física en mallas: lo quieto se une por material y lo móvil sigue al reloj. */
export const crearMundo = (sol: Solido[], est: V3[], t: Tema, hueco?: V3): Mundo => {
  const golf = t.deco === 'golf', M = MATS(t), mats = new Map<string, T.Material>(), mat = (n: string) => { let m = mats.get(n); if (!m) { m = M[n](); mats.set(n, m) } return m }
  const grupo = new T.Group(), piezas = armar(sol), une = new Map<string, G[]>(), movil: Mundo['movil'] = [], falsas: Mundo['falsas'] = [], m4 = new T.Matrix4(), losas: Record<string, Solido[]> = {}
  const matriz = (q: Pieza) => { const R = q.pose.R, c = q.pose.c; return m4.set(R[0], R[1], R[2], c[0], R[3], R[4], R[5], c[1], R[6], R[7], R[8], c[2], 0, 0, 0, 1) }
  for (const q of piezas) {
    const s = q.s; if (s.mat.startsWith('loseta')) { (losas[s.mat] ??= []).push(s); continue }
    let g = forma(s, golf); if (hueco && s.mat === 'pasto' && !s.mov && Math.abs(hueco[1] - s.p[1] - s.m[1]) < .1 && Math.abs(hueco[0] - s.p[0]) < s.m[0] && Math.abs(hueco[2] - s.p[2]) < s.m[2]) g = agujero(s, hueco)
    if (s.mov || s.id === -2) { const m = new T.Mesh(g, mat(s.mat)); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; posa(q, 0); m.matrix.copy(matriz(q)); grupo.add(m); if (s.mov) movil.push({ m, q }); else { m.matrix.decompose(m.position, m.quaternion, m.scale); m.matrixAutoUpdate = true; falsas.push({ m, s, v: 0 }) } }
    else { g.applyMatrix4(matriz(q)); const l = une.get(s.mat); l ? l.push(g) : une.set(s.mat, [g]) }
  }
  for (const [n, l] of une) { const m = new T.Mesh(BGU.mergeGeometries(l)!, mat(n)); m.castShadow = m.receiveShadow = true; grupo.add(m) }
  const losetas = Object.entries(losas).map(([n, l]) => {
    const i = +n.slice(6), s = l[0], col = [0xff6fb5, 0x4ccbff, 0xffc93f][i], g = forma({ ...s, m: [s.m[0], s.m[1], s.m[2]] }, false).rotateY(Math.PI / 6 * 0), im = new T.InstancedMesh(g, plastico(null, { c: 0xffffff, r: .3, brillo: .8 }), l.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false
    l.forEach((x, k) => { im.setMatrixAt(k, m4.makeTranslation(...x.p)); im.setColorAt(k, new T.Color(col).offsetHSL(0, 0, ((x.id! * 7) % 5 - 2) * .022)) }); im.userData = { ids: l.map(x => x.id!), sol: l, col }; grupo.add(im); return im
  })
  const eg = est.map(e => { const g = estrella(); g.position.set(...e); grupo.add(g); return g })
  return { grupo, piezas, movil, losetas, falsas, est: eg, posa(tt) { for (const { m, q } of movil) { posa(q, tt); m.matrix.copy(matriz(q)); m.matrixWorldNeedsUpdate = true } }, quita() { grupo.removeFromParent(); grupo.traverse(o => { const m = o as T.Mesh; if (m.isMesh) { m.geometry.dispose(); for (const k of [m.material].flat()) { (k as any).map?.dispose(); k.dispose() } } }) } }
}
/** Piso con el hoyo de verdad: se ve el fondo. */
const agujero = (s: Solido, c: V3): G => {
  const [a, , b] = s.m, f = new T.Shape(); f.moveTo(-a, -b); f.lineTo(a, -b); f.lineTo(a, b); f.lineTo(-a, b); f.closePath(); const h = new T.Path(); h.absarc(c[0] - s.p[0], -(c[2] - s.p[2]), .36, 0, Math.PI * 2, true); f.holes.push(h)
  const g = new T.ExtrudeGeometry(f, { depth: 1.5, bevelEnabled: false, curveSegments: 28 }).rotateX(-Math.PI / 2).translate(0, -1.5 + s.m[1], 0); return forra(g.translate(s.p[0], 0, s.p[2]), 2, .55).translate(-s.p[0], 0, -s.p[2])
}
let gEst: G | null = null
export const estrella = (r = .42) => {
  if (!gEst) { const f = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? .5 : 1; f.lineTo(Math.cos(a) * q, Math.sin(a) * q) } gEst = new T.ExtrudeGeometry(f, { depth: .22, bevelEnabled: true, bevelSize: .14, bevelThickness: .14, bevelSegments: 3 }).translate(0, 0, -.11) }
  const g = new T.Group(), m = new T.Mesh(gEst.clone(), new T.MeshPhysicalMaterial({ color: 0xffc928, roughness: .25, metalness: .1, clearcoat: 1, emissive: 0xff9a00, emissiveIntensity: .35 })); m.scale.setScalar(r); m.castShadow = true; g.add(m); return g
}
/** Texto en un letrero de tela. */
export const letrero = (t: string, w: number, h: number, a = '#ff3d6e', b = '#ffffff') => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const g = c.getContext('2d')!; g.fillStyle = a; g.fillRect(0, 0, c.width, c.height); g.fillStyle = b; g.fillRect(0, c.height * .06, c.width, c.height * .06); g.fillRect(0, c.height * .88, c.width, c.height * .06); let f = c.height * .6; g.font = `400 ${f}px 'Dela Gothic One'`; const an = g.measureText(t).width; if (an > c.width * .9) { f *= c.width * .9 / an; g.font = `400 ${f}px 'Dela Gothic One'` } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, c.width / 2, c.height * .52)
  const x = new T.CanvasTexture(c); x.colorSpace = T.SRGBColorSpace; x.anisotropy = 4; return new T.Mesh(new RoundedBoxGeometry(w, h, .35, 3, .12), [0, 1, 2, 3, 4, 5].map(i => new T.MeshStandardMaterial(i > 3 ? { map: x, roughness: .6 } : { color: a, roughness: .6 })))
}
export const arco = (w: number, texto: string, color: string) => {
  const g = new T.Group(), h = 6.2, c = new T.CatmullRomCurve3([[-w / 2, 0], [-w / 2, h * .5], [-w / 2 * .86, h * .9], [-w / 4, h * 1.12], [0, h * 1.18], [w / 4, h * 1.12], [w / 2 * .86, h * .9], [w / 2, h * .5], [w / 2, 0]].map(([x, y]) => new T.Vector3(x, y, 0))), tu = new T.TubeGeometry(c, 70, .72, 16), u = tu.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 9, 0)
  const m = new T.Mesh(tu, new T.MeshPhysicalMaterial({ map: canvasTex(64, (q, s) => { q.fillStyle = '#fff'; q.fillRect(0, 0, s, s); q.fillStyle = color; q.fillRect(0, 0, s / 2, s) }), roughness: .35, clearcoat: .8, clearcoatRoughness: .2 })); m.castShadow = true
  const l = letrero(texto, w * .58, 1.7, color); l.position.set(0, h * .86, -.2); l.rotation.y = Math.PI; l.castShadow = true; g.add(m, l); return g
}

/** Cielo, mar de nubes, luces y adornos lejanos. */
export const crearAmbiente = async (E: Escena, t: Tema, o: { caja: [number, number, number, number], y: number, semilla?: number }) => {
  const { s, r, q } = E, baja = q === 'baja', G0 = new T.Group(), R = rng(o.semilla ?? 5), anima: ((dt: number, t: number) => void)[] = []; s.add(G0)
  const [env, mundo] = await Promise.all([loadEnv('park'), t.deco === 'cumbre' || t.deco === 'golf' ? loadGlb('ro_mundo') : null])
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.04; s.environment = env; s.environmentIntensity = t.deco === 'noche' ? .42 : .5; s.fog = new T.Fog(t.niebla, 70, t.deco === 'golf' ? 260 : 330)
  const D: V3 = t.deco === 'noche' ? [-.5, .55, -.5] : [-.45, .9, -.42], cielo = cieloPintado(t.cielo, D, t.deco === 'noche' ? 1 : 0, 700); G0.add(cielo.malla)
  const sol = new T.DirectionalLight(t.luz, t.deco === 'noche' ? 2.6 : 3), hemi = new T.HemisphereLight(t.cielo[0], t.sombra, t.deco === 'noche' ? 1.1 : .85); sol.castShadow = !baja; sol.shadow.mapSize.setScalar(q === 'alta' ? 2048 : 1024); sol.shadow.bias = -.0004; sol.shadow.normalBias = .04; const A = t.deco === 'golf' ? 15 : 24; Object.assign(sol.shadow.camera, { left: -A, right: A, top: A, bottom: -A, near: 1, far: 110 }); G0.add(sol, sol.target, hemi)
  const [x0, z0, x1, z1] = o.caja, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, m4 = new T.Matrix4(), qt = new T.Quaternion(), v3 = new T.Vector3(), e3 = new T.Vector3()
  const lejos = (min: number, max: number): [number, number] => { for (let i = 0; i < 40; i++) { const x = x0 - max + R() * (x1 - x0 + max * 2), z = z0 - max + R() * (z1 - z0 + max * 2), d = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1)); if (d > min && d < max) return [x, z] } return [x0 - min, z0] }
  const inst = (g: G, m: T.Material, n: number, f: (i: number) => [number, number, number, number, number, number] | [number, number, number, number, number, number, number], sombra = false) => { const im = new T.InstancedMesh(g, m, n); im.frustumCulled = false; im.castShadow = sombra; for (let i = 0; i < n; i++) { const [x, y, z, sx, sy, sz, a = 0] = f(i); im.setMatrixAt(i, m4.compose(v3.set(x, y, z), qt.setFromAxisAngle(T.Object3D.DEFAULT_UP, a), e3.set(sx, sy, sz))) } G0.add(im); return im }
  if (t.deco !== 'golf') {
    // Mar de nubes: bolas aplastadas con sombra pintada por altura
    const mn = new T.ShaderMaterial({ uniforms: { a: { value: new T.Color(t.nube) }, b: { value: new T.Color(t.sombra) }, n: { value: new T.Color(t.niebla) } }, vertexShader: 'varying float y;varying vec3 nn;varying float d;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);nn=normalize(mat3(instanceMatrix)*normal);y=position.y;vec4 m=viewMatrix*w;d=-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform vec3 a,b,n;varying float y;varying vec3 nn;varying float d;void main(){float k=smoothstep(-.1,.75,normalize(nn).y*.6+y*.4+dot(normalize(nn),vec3(-.4,.2,-.3))*.35);vec3 c=mix(b,a,floor(k*4.+.5)/4.*.55+k*.45);gl_FragColor=vec4(mix(c,n,smoothstep(70.,330.,d)),0.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })
    const L = 420, n = baja ? 260 : 620; const nu = enParcelas(s, inst(new T.IcosahedronGeometry(1, q === 'alta' ? 3 : 2), mn, n, () => { const k = 5 + R() * 13; return [cx + (R() - .5) * L, o.y - 7 - R() * 4 - k * .2, cz + (R() - .5) * (L + z1 - z0), k * 1.5, k * .55, k * 1.2] }), 90); anima.push((_d, q) => { nu.position.y = Math.sin(q * .3) * .4 })
    const suelo = new T.Mesh(new T.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: t.sombra })); suelo.position.set(cx, o.y - 11, cz); suelo.material.onBeforeCompile = x => { x.fragmentShader = sinTrazo(x.fragmentShader) }; G0.add(suelo)
    // Globos
    const C = ['#ff5d6e', '#ffd23f', '#4cc3ff', '#9be22d', '#ff8fd0'], gl = C.map(c => new T.MeshPhysicalMaterial({ map: canvasTex(128, (g, z) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff' : c; g.fillRect(i * z / 8, 0, z / 8 + 1, z) } }), roughness: .4, clearcoat: .6 })), ge = new T.SphereGeometry(1, 24, 18).scale(1, 1.14, 1), ca = BGU.mergeGeometries([new RoundedBoxGeometry(.55, .45, .55, 2, .1).translate(0, -1.8, 0), ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => new T.BoxGeometry(.04, .85, .04).rotateZ(a * -.2).rotateX(b * .2).translate(a * .32, -1.25, b * .32))].map(g => g.index ? g.toNonIndexed() : g))!, mc = new T.MeshStandardMaterial({ color: 0xa8683a })
    for (let i = 0; i < 14; i++) { const g = new T.Group(), [x, z] = lejos(12, 75), k = 2.5 + R() * 3.5, y = o.y + 2 + R() * 26, f = R() * 6; g.add(new T.Mesh(ge, gl[i % 5]), new T.Mesh(ca, mc)); g.position.set(x, y, z); g.scale.setScalar(k); G0.add(g); anima.push((_d, q) => { g.position.y = y + Math.sin(q * .5 + f) * 1.2; g.rotation.y = q * .1 + f }) }
  }
  const islote = (x: number, y: number, z: number, k: number, c: number) => { const g = new T.Mesh(new T.LatheGeometry([[0, -1.5], [.35, -1.2], [.75, -.5], [1.02, -.12], [1, 0], [0, .05]].map(([a, b]) => new T.Vector2(a, b)), 14), new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 })), p = g.geometry.attributes.position, co = new Float32Array(p.count * 3), a = new T.Color(c), b = new T.Color(0x9a6a4a); for (let i = 0; i < p.count; i++) { const h = p.getY(i) > -.14 ? a : b; co.set([h.r, h.g, h.b], i * 3); p.setX(i, p.getX(i) * (1 + Math.sin(i * 2.1) * .05)) } g.geometry.setAttribute('color', new T.BufferAttribute(co, 3)); g.position.set(x, y, z); g.scale.set(k, k * .8, k); g.receiveShadow = true; G0.add(g); return g }
  if (t.deco === 'dulce' || t.deco === 'noche') {
    const pal = new T.MeshPhysicalMaterial({ map: canvasTex(64, rayas('#ffffff', '#ffc4e2', 2)), roughness: .4, clearcoat: .6 }), W = ['#ff4f9a', '#4cc3ff', '#ffc93f', '#9b6bff', '#5fdc7a'].map(c => new T.MeshPhysicalMaterial({ map: canvasTex(256, (g, z) => { g.fillStyle = '#fff'; g.fillRect(0, 0, z, z); g.strokeStyle = c; g.lineWidth = z * .075; g.beginPath(); for (let a = 0; a < 26; a += .1) g.lineTo(z / 2 + Math.cos(a) * a * z * .0215, z / 2 + Math.sin(a) * a * z * .0215); g.stroke() }), roughness: .25, clearcoat: 1 })), disco = new T.CylinderGeometry(1, 1, .34, 40).rotateX(Math.PI / 2)
    for (let i = 0; i < 26; i++) { const [x, z] = lejos(6, 46), y = o.y - 5 - R() * 3, h = 9 + R() * 13, k = 2.2 + R() * 2.6, p = new T.Mesh(new T.CylinderGeometry(.28, .28, h, 10).translate(0, h / 2, 0), pal), d = new T.Mesh(disco, W[i % 5]); p.position.set(x, y, z); d.position.set(x, y + h + k * .8, z); d.scale.set(k, k, k); d.rotation.y = (R() - .5) * .9; p.castShadow = d.castShadow = true; G0.add(p, d) }
  } else if (t.deco === 'fabrica') {
    const M = ['#ff8a2a', '#2fc0ad', '#8f7bff', '#ffcf3a'].map(c => new T.MeshPhysicalMaterial({ color: c, roughness: .35, clearcoat: .6 })), en = () => { const l: G[] = [new T.TorusGeometry(1, .26, 10, 36), new T.CylinderGeometry(.3, .3, .5, 16).rotateX(Math.PI / 2)]; for (let i = 0; i < 12; i++) l.push(new RoundedBoxGeometry(.3, .38, .42, 2, .06).translate(0, 1.32, 0).rotateZ(i * Math.PI / 6)); for (let i = 0; i < 3; i++) l.push(new T.BoxGeometry(.2, 1.9, .2).rotateZ(i * Math.PI / 3)); return BGU.mergeGeometries(l.map(g => { const x = g.index ? g.toNonIndexed() : g; x.deleteAttribute('uv'); return x }))! }, ge = en()
    for (let i = 0; i < 18; i++) { const [x, z] = lejos(15, 52), k = 3 + R() * 4.5, g = new T.Mesh(ge, M[i % 4]), y = o.y - 2 + R() * 13, w = (R() < .5 ? -1 : 1) * (.2 + R() * .5); g.position.set(x, y, z); g.scale.setScalar(k); g.rotation.y = (R() - .5) * 1.1; g.castShadow = true; G0.add(g); anima.push((_d, q) => { g.rotation.z = q * w }) }
    for (let i = 0; i < 12; i++) { const [x, z] = lejos(9, 50), h = 14 + R() * 10, g = new T.Mesh(new T.CylinderGeometry(1.1, 1.7, h, 20), new T.MeshPhysicalMaterial({ map: canvasTex(64, (c, s) => { c.fillStyle = '#fff'; c.fillRect(0, 0, s, s); c.fillStyle = '#ff5d3b'; c.fillRect(0, 0, s, s * .3) }, true, 1), roughness: .5 })); g.position.set(x, o.y - 8 + h / 2, z); G0.add(g); let e = R(); anima.push(dt => { if ((e -= dt) < 0) { e = .28; humo.emit({ x, y: o.y - 7.5 + h, z }, { v: [.4, 2.4, 0], spread: .4, color: 0xfff6ea, a: .5, size: 2, grow: 1.7, life: 3 }) } }) }
  } else if (mundo) {
    const N = new Map(mundo.scene.children.map(c => [c.name, c])), pon = (n: string, x: number, y: number, z: number, k: number, a: number) => { const b = N.get(n); if (!b) return; const c = b.clone(true); c.position.set(x, y, z); c.scale.setScalar(k); c.rotation.set(0, a, 0); c.traverse(m => { if ((m as T.Mesh).isMesh) m.castShadow = m.receiveShadow = true }); G0.add(c) }
    const cumbre = t.deco === 'cumbre', arb = ['tree_single_A', 'tree_single_B', 'tree_pine_yellow_medium', 'rock_single_C', 'rock_single_A'], casas = ['building_windmill_yellow', 'building_castle_red', 'building_home_A_blue', 'building_tavern_green', 'building_tower_B_red', 'building_church_blue', 'building_market_yellow']
    for (let i = 0; i < (cumbre ? 20 : 19); i++) { const [x, z] = lejos(cumbre ? 10 : 5.5, cumbre ? 60 : 26), k = cumbre ? 4 + R() * 6 : 2 + R() * 2.2, y = cumbre ? o.y - 3 + R() * 9 : o.y + .3; const is = islote(x, y, z, k, cumbre ? 0xf4fbff : 0x77cf4a); is.position.y = y; const casa = i % 3 === 0, e = k * (cumbre ? .5 : .52); if (casa) pon(casas[i / 3 | 0 % 7] ?? casas[0], x, y, z, e, R() * 6); else for (let j = 0; j < 4; j++) { const a = j * 1.6 + R(), d = k * .5 * (.4 + R() * .8); pon(arb[Math.floor(R() * 5)], x + Math.cos(a) * d, y, z + Math.sin(a) * d, k * .42 * (.7 + R() * .6), R() * 6) } }
    if (cumbre) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + R() * .4, d = 130 + R() * 70; pon(i % 2 ? 'mountain_A' : 'mountain_B', cx + Math.cos(a) * d, o.y - 14, cz + Math.sin(a) * d * 1.25, 30 + R() * 24, R() * 6) }
    for (let i = 0; i < 9; i++) { const a = R() * 6.283, d = 45 + R() * 60; pon(i % 2 ? 'cloud_big' : 'cloud_small', cx + Math.cos(a) * d, o.y + 14 + R() * 16, cz + Math.sin(a) * d, 5 + R() * 6, R() * 6) }
  }
  if (t.deco === 'golf') {
    const u = { t: { value: 0 }, n: { value: new T.Color(t.niebla) }, b: { value: new T.Vector4(...o.caja) } }, ag = new T.Mesh(new T.PlaneGeometry(700, 700).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec3 w;varying float d;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vec4 m=viewMatrix*p;d=-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: `varying vec3 w;varying float d;uniform float t;uniform vec3 n;uniform vec4 b;
      vec2 h(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}
      float vo(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,c=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=h(i+g);o=.5+.4*sin(t*.8+6.28*o);float e=length(g+o-f);if(e<a){c=a;a=e;}else if(e<c)c=e;}return c-a;}
      void main(){float v=vo(w.xz*.42+vec2(t*.05,0.)),k=1.-smoothstep(.04,.1,v);float z=smoothstep(30.,170.,d);vec3 c=mix(vec3(.05,.55,.78),vec3(.02,.36,.68),smoothstep(0.,60.,d));vec2 q=max(max(b.xy-w.xz,w.xz-b.zw),0.);float cer=1.-smoothstep(0.,9.,length(q)+sin(w.x*.6+t)*.5+sin(w.z*.7-t*.8)*.5);c=mix(c,vec3(.16,.8,.85),floor(cer*3.+.5)/3.*.75);c=mix(c,vec3(.6,.95,1.),k*(1.-z)*(.2+cer*.25));gl_FragColor=vec4(mix(c,n,smoothstep(60.,300.,d)),0.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); ag.position.set(cx, o.y, cz); G0.add(ag); anima.push((_d, q) => { u.t.value = q })
  }
  const brillo = new Particles(500), humo = new Particles(400, false); G0.add(brillo.pts, humo.pts)
  return {
    brillo, humo, sol, grupo: G0,
    update(dt: number, q: number, ojo: T.Vector3) { cielo.t.value = q; cielo.malla.position.copy(E.cam.position); sol.target.position.copy(ojo); sol.position.set(ojo.x + D[0] * 50, ojo.y + D[1] * 50, ojo.z + D[2] * 50); for (const f of anima) f(dt, q); brillo.update(dt); humo.update(dt) },
    quita() { G0.removeFromParent(); G0.traverse(o => { const m = o as T.Mesh; if (m.isMesh && !(mundo && m.userData.p)) for (const k of [m.material].flat()) if (!mundo || !(k as any).map) k.dispose() }) },
  }
}
export type Ambiente = Awaited<ReturnType<typeof crearAmbiente>>
