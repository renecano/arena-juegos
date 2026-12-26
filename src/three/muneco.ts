import * as T from 'three'
import * as BGU from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { canvasTex, loadGlb } from './kit'
import { vesti } from './isla'
import { ARMAS, BANDERA as B, RAREZAS } from '../../shared/isla'
import { armarPersonaje } from './aspectos'
import type { Piloto } from '../../shared/catalog'

type G = T.BufferGeometry
const pinta = (g: G, c: number) => { const x = g.index ? g.toNonIndexed() : g, k = new T.Color(c), n = x.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); x.setAttribute('color', new T.BufferAttribute(a, 3)); for (const q of Object.keys(x.attributes)) if (!['position', 'normal', 'color'].includes(q)) x.deleteAttribute(q); return x }
const caja = (w: number, h: number, l: number, x: number, y: number, z: number, c: number, r = .03, rx = 0) => pinta(new RoundedBoxGeometry(w, h, l, 2, Math.min(r, w / 2.1, h / 2.1, l / 2.1)).rotateX(rx).translate(x, y, z), c)
const tubo = (a: number, b: number, l: number, x: number, y: number, z: number, c: number, eje: 'z' | 'x' | 'y' = 'z') => { const g = new T.CylinderGeometry(b, a, l, 14); if (eje === 'z') g.rotateX(Math.PI / 2); if (eje === 'x') g.rotateZ(Math.PI / 2); return pinta(g.translate(x, y, z), c) }
const aro = (r: number, g: number, z: number, y: number, c: number) => pinta(new T.TorusGeometry(r, g, 6, 18).translate(0, y, z), c)
/** Armas propias, dibujadas con volúmenes gordos. Apuntan hacia +Z, con el mango en el origen. `k` es el color de la rareza. */
const hechas: Record<string, (k: number) => G[]> = {
  sarten: k => [tubo(.045, .055, .62, 0, .22, 0, 0x5a3420, 'y'), pinta(new T.LatheGeometry([[0, 0], [.33, 0], [.4, .12], [.44, .12], [.36, -.05], [0, -.05]].map(([a, b]) => new T.Vector2(a, b)), 24).rotateX(Math.PI / 2).translate(0, .92, 0), 0x3a3f49), pinta(new T.CircleGeometry(.29, 24).translate(0, .92, .012), 0x59616f), aro(.4, .025, .1, .92, k)],
  grapadora: k => [caja(.13, .32, .16, 0, -.08, 0, 0x2b2f3a, .04, .2), caja(.24, .2, .95, 0, .15, .34, k, .08), caja(.18, .08, .98, 0, .03, .36, 0x2b2f3a, .03), caja(.26, .1, .34, 0, .27, .12, 0xf4f1e6, .05, -.12), caja(.13, .1, .1, 0, .13, .85, 0xcfd6de, .02), caja(.11, .34, .15, 0, -.14, .42, 0xffcf3a, .04, -.1), caja(.27, .03, .5, 0, .19, .36, 0xf4f1e6, .01)],
  trabuco: k => [caja(.12, .3, .15, 0, -.09, -.02, 0x6b3d20, .05, .35), caja(.17, .17, .62, 0, .08, .2, 0x7d4a26, .06), tubo(.085, .1, .66, 0, .17, .5, 0xd9a13c), pinta(new T.CylinderGeometry(.27, .1, .34, 18, 1, true).rotateX(Math.PI / 2).translate(0, .17, .98), 0xe8b64c), pinta(new T.CylinderGeometry(.24, .085, .33, 18, 1, true).rotateX(-Math.PI / 2).scale(1, 1, -1).translate(0, .17, .98), 0x2a1a10), aro(.27, .035, 1.15, .17, k), aro(.115, .03, .5, .17, k), caja(.06, .14, .1, 0, .3, .1, 0x3b3f48, .02, -.4)],
  tronador: k => [caja(.12, .32, .15, 0, -.1, 0, 0x2f3440, .04, .25), caja(.13, .2, .42, 0, .08, -.28, 0x8a5a30, .06, .1), caja(.19, .22, .6, 0, .13, .2, k, .06), tubo(.06, .06, .62, 0, .16, .78, 0x4a515e), tubo(.09, .09, .16, 0, .16, 1.08, 0x2b2f3a), caja(.13, .36, .17, 0, -.12, .3, 0xf2c23a, .04, -.18), tubo(.055, .055, .3, 0, .32, .2, 0x2b2f3a), tubo(.04, .04, .305, 0, .32, .2, 0x6fe3ff), caja(.21, .06, .3, 0, .1, .5, 0xf4f1e6, .02)],
  'piñatero': k => [caja(.13, .34, .16, 0, -.14, .05, 0x5a2a6a, .04, .2), tubo(.2, .2, 1.15, 0, .16, .3, 0xff4fa0), ...[-.2, .02, .24, .46, .68].map((z, i) => aro(.205, .05, z, .16, [0xffd23f, 0x1fd0c4, 0xff7a2f, 0x8b5cff, 0x9be22d][i])), pinta(new T.CylinderGeometry(.29, .2, .2, 18, 1, true).rotateX(Math.PI / 2).translate(0, .16, .95), k), aro(.28, .035, 1.05, .16, 0xfff3d6), pinta(new T.CircleGeometry(.19, 18).translate(0, .16, .9), 0x2a1030), caja(.1, .24, .12, 0, -.06, .58, 0x5a2a6a, .03)],
}
const DEL_PAQUETE: Record<string, string> = { ballestin: 'crossbow_1handed', ballesta: 'crossbow_2handed', baston: 'staff' }
const cacheG = new Map<string, G>(); let matA: T.MeshStandardMaterial | null = null
const matArma = () => matA ??= vesti(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }), { hueco: false, borde: .3 })
export const olvidaArmas = () => { cacheG.clear(); matA = null }
export const crearArma = (w: number, r: number, mundo: (n: string) => T.Object3D | undefined): T.Group => {
  const a = ARMAS[w], g = new T.Group(), kc = new T.Color(RAREZAS[r].c).getHex()
  if (hechas[a.id]) { const id = a.id + r; let q = cacheG.get(id); if (!q) { q = BGU.mergeGeometries(hechas[a.id](kc))!; cacheG.set(id, q) } g.add(new T.Mesh(q, matArma())) }
  else { const o = mundo(DEL_PAQUETE[a.id])!.clone(true); o.position.set(0, 0, 0); g.add(o); const z = a.id === 'baston' ? pinta(new T.IcosahedronGeometry(.17, 1).translate(0, 1.12, 0), kc) : BGU.mergeGeometries([caja(.12, .05, .3, 0, .13, .2, kc), caja(.14, .06, .1, 0, .13, .5, kc)])!; g.add(new T.Mesh(z, matArma())) }
  g.traverse(o => { if ((o as T.Mesh).isMesh) o.castShadow = true }); return g
}

const ARRIBA = /^(chest|upperarm|lowerarm|wrist|hand|head|elbowIK)/
let partes: Map<string, T.AnimationClip> | null = null
const clips = (l: T.AnimationClip[]) => { if (partes) return partes; partes = new Map(); for (const c of l) { partes.set(c.name, c); partes.set(c.name + '^', new T.AnimationClip(c.name + '^', c.duration, c.tracks.filter(t => ARRIBA.test(t.name)))); partes.set(c.name + '_', new T.AnimationClip(c.name + '_', c.duration, c.tracks.filter(t => !ARRIBA.test(t.name)))) } return partes }

/** Acciones cortas hechas a mano sobre los huesos, encima de cualquier animación: talar, picar, recoger y comer. */
export type Acto = 'tala' | 'pica' | 'recoge' | 'come'
const ease = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const actor = (c: T.Object3D, g: T.Object3D) => {
  const h = (n: string) => c.getObjectByName(n.replace('.', '')) ?? c.getObjectByName(n), H = { cad: h('hips'), esp: h('spine'), pec: h('chest'), cab: h('head'), bd: h('upperarm.r'), bi: h('upperarm.l'), ad: h('lowerarm.r'), ai: h('lowerarm.l'), pd: h('upperleg.r'), pi: h('upperleg.l'), rd: h('lowerleg.r'), ri: h('lowerleg.l'), fd: h('foot.r'), fi: h('foot.l') }
  const antes: [T.Object3D, T.Quaternion][] = [], q1 = new T.Quaternion(), q2 = new T.Quaternion(), eje = new T.Vector3(); let baja = 0, acto: Acto | '' = '', t = 0, dur = 1
  const gira = (o: T.Object3D | undefined, x: number, y = 0, z = 0) => { if (!o?.parent) return; const l = Math.hypot(x, y, z); if (l < 1e-3) return; if (!antes.some(a => a[0] === o)) antes.push([o, o.quaternion.clone()]); o.parent.getWorldQuaternion(q1); q2.setFromAxisAngle(eje.set(x / l, y / l, z / l).applyQuaternion(g.quaternion).applyQuaternion(q1.invert()), l); o.quaternion.premultiply(q2) }
  return {
    pon(n: Acto | '', ms: number) { acto = n; t = 0; dur = ms / 1000 },
    /** Quita lo del cuadro anterior: el mezclador solo reescribe los huesos que cambian. */
    limpia() { for (const [o, q] of antes) o.quaternion.copy(q); antes.length = 0; if (baja && H.cad) H.cad.position.y += baja; baja = 0 },
    mueve(dt: number) {
      if (!acto) return; t += dt; const u = t / dur; if (u >= 1) { acto = ''; return }
      const agacha = (k: number) => { if (H.cad) { baja = .2 * k; H.cad.position.y -= baja } for (const [m, r, p] of [[H.pd, H.rd, H.fd], [H.pi, H.ri, H.fi]]) { gira(m, -.85 * k); gira(r, 1.5 * k); gira(p, -.65 * k) } }
      if (acto === 'tala' || acto === 'pica') { // toma vuelo despacio y baja de golpe
        const sube = ease(0, .42, u) * (1 - ease(.5, .64, u)), da = ease(.5, .64, u) * (1 - ease(.76, 1, u)), hondo = acto === 'pica' ? 1 : 0
        agacha(da * (.3 + hondo * .5)); gira(H.esp, -.28 * sube + (.32 + hondo * .3) * da, hondo ? 0 : .45 * sube - .4 * da); gira(H.cab, .15 * sube - .2 * da)
        for (const [b, a, s] of [[H.bd, H.ad, 1], [H.bi, H.ai, -1]] as const) { gira(b, -2.5 * sube - (1.15 - hondo * .35) * da, 0, s * .25 * (sube + da)); gira(a, -.75 * sube) }
      } else if (acto === 'recoge') { const k = ease(0, .32, u) * (1 - ease(.6, 1, u)), jala = ease(.5, .7, u) * (1 - ease(.85, 1, u)); agacha(k); gira(H.esp, .62 * k); gira(H.cab, -.3 * k); for (const [b, a, s] of [[H.bd, H.ad, 1], [H.bi, H.ai, -1]] as const) { gira(b, -.95 * k - .5 * jala, 0, -s * .12 * k); gira(a, -1 * jala) } }
      else { const k = ease(0, .18, u) * (1 - ease(.86, 1, u)), mord = Math.max(0, Math.sin(u * Math.PI * 7)) * k; gira(H.esp, -.08 * k); gira(H.bi, -1.3 * k - .12 * mord, 0, -.35 * k); gira(H.ai, -1.15 * k - .18 * mord); gira(H.cab, .1 * k + .2 * mord, .15 * k) }
    },
  }
}

export interface Muneco { g: T.Group, arma: T.Group | null, mano: T.Object3D | undefined, zurda: T.Object3D | undefined, ruta: number, pon(w: number, r: number): void, gesto(n: string, vel?: number): void, todo(n: string, o?: { vel?: number, fija?: boolean }): void, suelta(): void, actua(n: Acto | '', ms?: number): void, pinta(d: { dt: number, vx: number, vz: number, a: number, f: number, lejos: boolean }): void, transparente(o: number): void }
export const crearMuneco = async (p: Piloto, mundo: (n: string) => T.Object3D | undefined, _raya: boolean, aspecto?: string, o: { alta?: boolean } = {}): Promise<Muneco> => {
  const [ropa, an] = await Promise.all([armarPersonaje(p, aspecto, o), loadGlb('ro_anim')]), C = clips(an.animations), g = new T.Group(), c = ropa.raiz; g.add(c)
  const mats: T.MeshStandardMaterial[] = [], piel: T.SkinnedMesh[] = [], luces: T.MeshStandardMaterial[] = []
  c.traverse(o => { const m = o as T.SkinnedMesh; if (!m.isSkinnedMesh) return; const k = m.material as T.MeshStandardMaterial; if (k.userData.acabado) { if (!mats.includes(k)) mats.push(k); piel.push(m) } else luces.push(k) })
  const mix = new T.AnimationMixer(c), mano = c.getObjectByName('handslotr') ?? c.getObjectByName('handslot.r'), acto = actor(c, g)
  let arma: T.Group | null = null, aw = -1, ar = -1, op = 1
  const capa = () => { let act: T.AnimationAction | null = null, nom = ''; return { get n() { return nom }, a: () => act, pon(n: string, f = .14, vel = 1) { if (n === nom && act) { act.timeScale = vel; return } const k = C.get(n); if (!k) return; const x = mix.clipAction(k); x.reset().setLoop(T.LoopRepeat, Infinity); x.timeScale = vel; x.setEffectiveWeight(1).fadeIn(f).play(); act?.fadeOut(f); act = x; nom = n }, quita(f = .1) { act?.fadeOut(f); act = null; nom = '' } } }
  const pies = capa(), torso = capa(); let ges: T.AnimationAction | null = null, tGes = 0, full: T.AnimationAction | null = null, tFull = 0, fija = false
  const M: Muneco = {
    g, get arma() { return arma }, mano, zurda: c.getObjectByName('handslotl') ?? c.getObjectByName('handslot.l'), ruta: 0,
    pon(w, r) { if (w === aw && r === ar) return; aw = w; ar = r; if (arma) arma.removeFromParent(); arma = crearArma(w, r, mundo); mano?.add(arma) },
    gesto(n, vel = 1) { const k = C.get(n + '^'); if (!k || full) return; ges?.fadeOut(.06); const x = mix.clipAction(k); x.reset().setLoop(T.LoopOnce, 1); x.timeScale = vel; x.setEffectiveWeight(1).fadeIn(.04).play(); torso.quita(.05); ges = x; tGes = k.duration / vel - .12 },
    todo(n, o = {}) { const k = C.get(n); if (!k) return; ges?.fadeOut(.08); ges = null; pies.quita(.08); torso.quita(.08); full?.fadeOut(.08); const x = mix.clipAction(k); x.reset().setLoop(o.fija && !/muere/.test(n) ? T.LoopRepeat : T.LoopOnce, o.fija && !/muere/.test(n) ? Infinity : 1); x.clampWhenFinished = true; x.timeScale = o.vel ?? 1; x.setEffectiveWeight(1).fadeIn(.08).play(); full = x; fija = !!o.fija; tFull = k.duration / (o.vel ?? 1) - .1 },
    suelta() { full?.fadeOut(.15); full = null },
    actua(n, ms = 600) { acto.pon(n, ms) },
    pinta(d) {
      const v = Math.hypot(d.vx, d.vz); g.rotation.y = d.a
      if (full && !fija && (tFull -= d.dt) <= 0) M.suelta(); if (ges && (tGes -= d.dt) <= 0) { ges.fadeOut(.12); ges = null }
      if (!full) {
        const melee = aw <= 0, k = Math.max(.6, Math.min(1.7, v / 6)); let n = 'idle'
        if (v > .6) { const r = Math.atan2(d.vx, d.vz) - d.a, q = Math.atan2(Math.sin(r), Math.cos(r)), z = Math.abs(q); n = z < 1 ? 'run' : z > 2.2 ? 'atras' : q > 0 ? 'izq' : 'der' }
        pies.pon(n + '_', .13, n === 'idle' ? 1 : n === 'atras' ? k * 1.9 : k); if (!ges) torso.pon((melee ? n === 'idle' ? 'idle' : 'run' : ARMAS[aw].dos ? 'apunta2' : aw === 6 ? 'idle' : 'apunta1') + '^', .12, melee && n !== 'idle' ? k : 1)
      }
      if (!d.lejos) { acto.limpia(); mix.update(d.dt); acto.mueve(d.dt); ropa.mueve(d.dt, v) } for (const m of mats) { const q = d.f & B.herido ? 1 : 0, e = (m.userData.h ?? 0) + (q - (m.userData.h ?? 0)) * Math.min(1, d.dt * (q ? 40 : 9)); m.userData.h = e; if (m.emissiveMap) m.emissiveMap = null; m.emissive.setRGB(e * .9, e * .18, e * .12) }
    },
    transparente(o) { if (o === op) return; op = o; for (const m of mats) { m.transparent = o < 1; m.opacity = o; m.depthWrite = true; m.needsUpdate = true } for (const l of luces) l.opacity = o * (l.userData.o ??= l.opacity); },
  }
  M.pon(0, 0); return M
}

/** Paraguas para caer del cielo, con los colores del personaje. */
export const crearParaguas = (color: string) => { const g = new T.Group(), t = canvasTex(256, (c, z) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff6e0' : color; c.fillRect(i * z / 8, 0, z / 8 + 1, z) } }), cu = new T.Mesh(new T.SphereGeometry(1.7, 32, 10, 0, 6.2832, 0, 1.25).scale(1, .72, 1).translate(0, 2.55, 0), vesti(new T.MeshStandardMaterial({ map: t, side: T.DoubleSide }), { hueco: false })), pa = new T.Mesh(new T.CylinderGeometry(.045, .045, 2.1, 8).translate(0, 2.8, 0), new T.MeshStandardMaterial({ color: 0x5a3420 })); cu.castShadow = true; g.add(cu, pa); return g }
