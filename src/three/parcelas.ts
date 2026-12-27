import * as T from 'three'
import { quality } from './kit'
/** En la pantalla de un celular muchas figuras miden unos cuantos milímetros: se les quita el detalle que no alcanza a verse. En computadora quedan igual. */
export const enCelular = async (l: T.BufferGeometry[], error: number) => quality() === 'alta' ? l : import('./ligera').then(m => Promise.all(l.map(g => m.aligera(g, error)))).catch(() => l)

/** Un InstancedMesh enorme se dibuja entero aunque casi todo quede fuera de cuadro, y otra vez completo en la sombra.
 *  Aquí se reparte en parcelas: solo se dibujan las que se ven y solo dan sombra las que caen cerca. La imagen no cambia.
 *  Sirve para lo que no se mueve (el viento del material sí vale). `lejos` es una versión con menos detalle para las parcelas a más de `d` metros. */
export interface Lejos { g: T.BufferGeometry, d: number }
const lista = Symbol('parcelas')
type Parcela = { im: T.InstancedMesh, cerca: T.BufferGeometry, lejos: Lejos }
export const enParcelas = (s: T.Scene, im: T.InstancedMesh, lado: number, lejos?: Lejos) => {
  const M = new T.Matrix4(), K = new T.Color(), celdas = new Map<string, number[]>(), g = new T.Group(), padre = im.parent
  for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, M); const k = Math.floor(M.elements[12] / lado) + ',' + Math.floor(M.elements[14] / lado), l = celdas.get(k); if (l) l.push(i); else celdas.set(k, [i]) }
  for (const l of celdas.values()) {
    const o = new T.InstancedMesh(im.geometry, im.material, l.length); l.forEach((i, j) => { im.getMatrixAt(i, M); o.setMatrixAt(j, M); if (im.instanceColor) { im.getColorAt(i, K); o.setColorAt(j, K) } })
    o.castShadow = im.castShadow; o.receiveShadow = im.receiveShadow; o.renderOrder = im.renderOrder; o.computeBoundingSphere(); o.boundingSphere!.radius += .6; o.matrixAutoUpdate = false; g.add(o)
    if (lejos) ((s.userData as any)[lista] ??= []).push({ im: o, cerca: im.geometry, lejos } satisfies Parcela)
  }
  im.removeFromParent(); im.dispose(); (padre ?? s).add(g); return g
}
/** Se llama antes de cada cuadro: elige el detalle de cada parcela, con un margen para que no parpadee en la frontera. */
export const eligeDetalle = (s: T.Scene, cam: T.Camera) => {
  const l = (s.userData as any)[lista] as Parcela[] | undefined; if (!l) return; const p = cam.position
  for (const { im, cerca, lejos } of l) { const b = im.boundingSphere!, d = Math.hypot(b.center.x - p.x, b.center.y - p.y, b.center.z - p.z) - b.radius, ya = im.geometry === lejos.g; im.geometry = d > lejos.d * (ya ? .9 : 1) ? lejos.g : cerca }
}
export const olvidaDetalle = (s: T.Scene) => { for (const p of ((s.userData as any)[lista] ?? []) as Parcela[]) { p.cerca.dispose(); p.lejos.g.dispose() } }
