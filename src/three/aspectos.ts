// Personajes: figuras horneadas (tools/personajes) sobre el esqueleto y las animaciones de KayKit.
import * as T from 'three'
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { ASPECTOS, type Piloto } from '../../shared/catalog'
import { acabadoPersonaje } from './acabado'
import { loadGlb, quality } from './kit'

interface Datos { huesos: string[], ejes: { padre: string, p: [number, number, number], k: [number, number, number] }[] }
/** Archivo del personaje: el de su aspecto o, si no trae, el de su piloto. */
export const modeloDe = (p: Piloto, aspecto?: string) => 'pj_' + (ASPECTOS.some(a => a.id === aspecto) ? aspecto!.slice(2) : p.id)
export interface Personaje { raiz: T.Object3D, clips: T.AnimationClip[], mueve(dt: number, v: number): void }
const dato = (g: GLTF): Datos => (g.scene.userData.huesos ? g.scene : (g.scene.children[0] ?? g.scene)).userData as Datos
/** `alta`: malla de escaparate. `sentado`: sin capas, alas ni colas, que chocan con el asiento del kart. */
export const armarPersonaje = async (p: Piloto, aspecto?: string, o: { alta?: boolean, sentado?: boolean } = {}): Promise<Personaje> => {
  const [base, pj] = await Promise.all([loadGlb('pj_base'), loadGlb(modeloDe(p, aspecto))]), raiz = clone(base.scene), D = dato(pj); raiz.updateMatrixWorld(true); pj.scene.updateMatrixWorld(true)
  const inv0 = raiz.matrixWorld.clone().invert(), en = (n: string) => raiz.getObjectByName(n) ?? raiz.getObjectByName(n.replace('.', ''))!, huesos = D.huesos.map(n => en(n) as T.Bone), ejes = D.ejes.map(e => { const h = en(e.padre), b = new T.Bone(), q = new T.Vector3().setFromMatrixPosition(h.matrixWorld).applyMatrix4(inv0); b.position.set(...e.p).sub(q); h.add(b); b.updateMatrixWorld(true); huesos.push(b); return { b, k: e.k } })
  const sk = new T.Skeleton(huesos, huesos.map(h => new T.Matrix4().multiplyMatrices(inv0, h.matrixWorld).invert())), mat = acabadoPersonaje(quality() !== 'baja', !!o.alta), l = o.alta ? '_a' : '_b'
  pj.scene.traverse(x => {
    const m = x as T.Mesh; if (!m.isMesh || !m.name.endsWith(l) || o.sentado && m.name.startsWith('atras')) return; const g = m.geometry, vid = m.name.startsWith('vidrio'); if (!g.attributes.skinIndex) { g.setAttribute('skinIndex', g.attributes._jo); g.setAttribute('skinWeight', g.attributes._pe) }
    const s = new T.SkinnedMesh(g, vid ? new T.MeshPhysicalMaterial({ color: 0xdff6ff, transparent: true, opacity: .2, roughness: .04, metalness: 0, envMap: mat.envMap, envMapIntensity: 1.6, depthWrite: false }) : mat); s.name = m.name; s.bind(sk, m.matrixWorld.clone()); s.frustumCulled = false; s.castShadow = s.receiveShadow = !vid; if (vid) s.renderOrder = 2; raiz.add(s)
  })
  let t = Math.random() * 9
  return { raiz, clips: base.animations, mueve(dt, v) { if (!ejes.length) return; const c = .4 * (1 + Math.min(1, v / 7)); t += dt * (2.2 + Math.min(9, v * 1.3)); for (const { b, k } of ejes) b.rotation.set((Math.sin(t * .9) * .6 + Math.min(1, v / 7) * .9) * k[0] * c, Math.sin(t) * k[1] * c, Math.sin(t * 1.1 + .6) * k[2] * c) } }
}
