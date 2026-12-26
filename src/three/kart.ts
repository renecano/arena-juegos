import * as T from 'three'
import * as BGU from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { loadGlb } from './kit'
import { modeloDe, vestir } from './aspectos'
import type { Piloto } from '../../shared/catalog'

type G = T.BufferGeometry
const plano = (g: G) => { const x = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(x.attributes)) if (!['position', 'normal', 'uv'].includes(k)) x.deleteAttribute(k); return x }
const une = (l: G[]) => BGU.mergeGeometries(l.map(plano))!
const caja = (w: number, h: number, l: number, x: number, y: number, z: number, r = .08, rx = 0) => new RoundedBoxGeometry(w, h, l, 3, r).rotateX(rx).translate(x, y, z)
const tubo = (r: number, l: number, x: number, y: number, z: number, eje: 'x' | 'y' | 'z' = 'x') => { const g = new T.CylinderGeometry(r, r, l, 14); if (eje === 'x') g.rotateZ(Math.PI / 2); if (eje === 'z') g.rotateX(Math.PI / 2); return g.translate(x, y, z) }
let geos: { pint: G, osc: G, cro: G, ace: G, rued: G, rin: G } | null = null
const hazGeos = () => {
  const morro = new T.Shape(); morro.moveTo(-.44, 0); morro.quadraticCurveTo(-.42, .95, 0, 1.08); morro.quadraticCurveTo(.42, .95, .44, 0); const nariz = new T.ExtrudeGeometry(morro, { depth: .16, bevelEnabled: true, bevelSize: .07, bevelThickness: .07, bevelSegments: 3, curveSegments: 12 }).rotateX(Math.PI / 2).translate(0, .52, .62)
  return {
    pint: une([nariz, caja(.42, .34, 1.35, -.72, .42, -.12, .15), caja(.42, .34, 1.35, .72, .42, -.12, .15), caja(1.7, .07, .42, 0, 1.12, -1.32, .03, -.16), caja(.07, .5, .5, -.85, 1.02, -1.3, .03), caja(.07, .5, .5, .85, 1.02, -1.3, .03), caja(1.5, .12, .3, 0, .27, 1.62, .05), caja(.8, .3, .34, 0, .68, .72, .12, -.35)]),
    osc: une([caja(1.15, .14, 2.7, 0, .24, 0, .05), caja(.86, .6, .14, 0, .66, -.8, .07, -.16), caja(.86, .16, .72, 0, .38, -.42, .07), caja(1, .4, .5, 0, .5, -1.12, .08), new T.TorusGeometry(.2, .035, 8, 20).rotateX(-.95).translate(0, .93, .36), tubo(.03, .5, 0, .8, .52, 'z').rotateX(0)]),
    cro: une([tubo(.05, 1.9, 0, .32, 1.05), tubo(.05, 1.95, 0, .36, -.98), tubo(.09, .62, -.3, .62, -1.5, 'z'), tubo(.09, .62, .3, .62, -1.5, 'z'), tubo(.035, .5, -.6, .86, -1.28, 'y'), tubo(.035, .5, .6, .86, -1.28, 'y'), new T.CylinderGeometry(.16, .16, .22, 14).translate(0, .8, -1.12), tubo(.04, 1.5, 0, .25, 1.8)]),
    ace: une([new T.CircleGeometry(.09, 14).translate(-.48, .42, 1.7), new T.CircleGeometry(.09, 14).translate(.48, .42, 1.7), caja(.05, .06, 1.2, -.94, .42, -.12, .02), caja(.05, .06, 1.2, .94, .42, -.12, .02)]),
    rued: une([new T.LatheGeometry([[.2, -.17], [.33, -.17], [.38, -.12], [.38, .12], [.33, .17], [.2, .17]].map(([x, y]) => new T.Vector2(x, y)), 22).rotateZ(Math.PI / 2), ...Array.from({ length: 14 }, (_, i) => new T.BoxGeometry(.31, .035, .05).translate(0, .385, 0).rotateX(i / 14 * Math.PI * 2))]),
    rin: une([tubo(.2, .28, 0, 0, 0), ...Array.from({ length: 5 }, (_, i) => new T.BoxGeometry(.34, .15, .05).translate(0, .1, 0).rotateX(i / 5 * Math.PI * 2))]),
  }
}
const ESCONDE = /Sword|Shield|Axe|Mug|Staff|Wand|book|Crossbow|Knife|Throw|Blade|Quiver|Cape|Arrow|Bow/i
export interface KartVis { grupo: T.Group, cuerpo: T.Group, burbuja: T.Mesh, piloto: T.Object3D, pose(n: string, una?: boolean): void, pinta(d: { v: number, giro: number, slip: number, y: number, pitch: number, dt: number, turbo: boolean, escudo: boolean, fant: boolean, trompo: number, salto: number }): void }
export const crearKart = async (p: Piloto, color: string, aspecto?: string): Promise<KartVis> => {
  geos ??= hazGeos(); const g = geos, src = await loadGlb(modeloDe(p, aspecto)), c = new T.Color(color), oro = color === '#ffc93c', cob = color === '#c8743a', neg = color === '#16181d'
  const pint = new T.MeshPhysicalMaterial({ color: c, roughness: neg ? .55 : oro || cob ? .18 : .32, metalness: oro || cob ? .95 : .1, clearcoat: neg ? .1 : 1, clearcoatRoughness: .08 }), osc = new T.MeshStandardMaterial({ color: 0x1d2026, roughness: .7 }), cro = new T.MeshStandardMaterial({ color: 0xdfe4ea, metalness: .75, roughness: .25 }), ace = new T.MeshBasicMaterial({ color: new T.Color(p.color).multiplyScalar(1.6) }), gom = new T.MeshStandardMaterial({ color: 0x17181b, roughness: .9 })
  const grupo = new T.Group(), cuerpo = new T.Group(), malla = (x: G, m: T.Material, pa: T.Object3D = cuerpo) => { const o = new T.Mesh(x, m); o.castShadow = true; o.receiveShadow = true; pa.add(o); return o }
  malla(g.pint, pint); malla(g.osc, osc); malla(g.cro, cro); malla(g.ace, ace); grupo.add(cuerpo)
  const rued = [[-.98, .38, 1.05], [.98, .38, 1.05], [-1.0, .42, -.98], [1.0, .42, -.98]].map(([x, y, z], i) => { const e = new T.Group(), r = new T.Group(); e.position.set(x, y, z); malla(g.rued, gom, r); malla(g.rin, cro, r); r.scale.setScalar(i > 1 ? 1.12 : 1); r.scale.x *= i > 1 ? 1.3 : 1; e.add(r); cuerpo.add(e); return { e, r } })
  const pil = clone(src.scene), ropa = vestir(pil, aspecto, true); pil.traverse(o => { if ((o as T.Mesh).isMesh) { if (ESCONDE.test(o.name)) o.visible = false; o.castShadow = true; o.frustumCulled = false } }); pil.scale.setScalar(.68); pil.position.set(0, .44, -.36); cuerpo.add(pil)
  const mix = new T.AnimationMixer(pil), C = new Map(src.animations.map(a => [a.name, a])); let act: T.AnimationAction | null = null
  const pose = (n: string, una = false) => { const k = C.get(n); if (!k) return; const a = mix.clipAction(k); if (a === act) return; a.reset(); if (una) { a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true } a.fadeIn(.2).play(); act?.fadeOut(.2); act = a }; pose('sit')
  const burbuja = new T.Mesh(new T.SphereGeometry(1.9, 24, 16), new T.MeshBasicMaterial({ color: 0x6fc4ff, transparent: true, opacity: .28, depthWrite: false, blending: T.AdditiveBlending })); burbuja.position.y = .8; burbuja.visible = false; grupo.add(burbuja)
  const fuegos = [-.3, .3].map(x => { const f = new T.Mesh(new T.ConeGeometry(.13, 1.2, 10).rotateX(-Math.PI / 2).translate(0, 0, -.6), new T.MeshBasicMaterial({ color: new T.Color(2.4, 1.1, .3), transparent: true, opacity: .85, blending: T.AdditiveBlending, depthWrite: false })); f.position.set(x, .62, -1.8); f.visible = false; cuerpo.add(f); return f })
  const cab = pil.getObjectByName('head'), mats = [pint, osc, cro, gom]; let rot = 0, fan = false, bal = 0
  return { grupo, cuerpo, burbuja, piloto: pil, pose, pinta(d) {
    mix.update(d.dt); ropa.mueve(d.dt, d.v * .3); rot += d.v * d.dt / .4; rued.forEach((r, i) => { r.r.rotation.x = rot; if (i < 2) r.e.rotation.y = d.giro * .42 }); bal += (d.giro * Math.min(1, d.v / 15) - bal) * Math.min(1, d.dt * 7)
    cuerpo.rotation.set(-d.pitch + (d.turbo ? -.06 : 0), d.slip + d.trompo * 11, bal * -.05); cuerpo.position.y = Math.sin(Math.min(1, d.salto / .22) * Math.PI) * .32 + Math.sin(rot * 2.3) * .006 * Math.min(1, d.v / 10); pil.rotation.z = bal * -.16; if (cab) cab.rotation.y += d.giro * .35
    for (const f of fuegos) { f.visible = d.turbo; f.scale.set(1, 1, .8 + Math.random() * .7) } burbuja.visible = d.escudo; if (d.escudo) burbuja.scale.setScalar(1 + Math.sin(performance.now() / 90) * .03)
    if (d.fant !== fan) { fan = d.fant; for (const m of mats) { m.transparent = fan; m.opacity = fan ? .35 : 1; m.needsUpdate = true } pil.traverse(o => { const m = o as T.Mesh; if (m.isMesh) { const k = (m.material as T.MeshStandardMaterial).clone(); const o = k.userData.o ??= { t: (m.material as T.Material).transparent, o: (m.material as T.Material).opacity }; k.transparent = fan || o.t; k.opacity = o.o * (fan ? .35 : 1); m.material = k } }) }
  } }
}
