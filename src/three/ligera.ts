import type { BufferGeometry } from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { MeshoptSimplifier as S } from 'meshoptimizer/simplifier'
/** Quita los triángulos que no se distinguen: ninguno se mueve más de `error` (en unidades de la figura). Conserva grupos, pesos y colores. */
export const aligera = async (g: BufferGeometry, error: number, queda = .3) => {
  await S.ready; if (!g.index) g = mergeVertices(g, 1e-4)
  const ix = g.index!, P = g.attributes.position.array as Float32Array, N = g.attributes.normal.array as Float32Array, sal: number[][] = [], grupos = g.groups.length ? g.groups : [{ start: 0, count: ix.count, materialIndex: 0 }]
  for (const { start, count } of grupos) { const parte = Uint32Array.from({ length: count }, (_, i) => ix.getX(start + i)), [r] = S.simplifyWithAttributes(parte, P, 3, N, 3, [.4, .4, .4], null, Math.floor(count * queda / 3) * 3, error, ['ErrorAbsolute']); sal.push([...r]) }
  const o = g.clone(); o.clearGroups(); let n = 0; const todo: number[] = []; sal.forEach((r, i) => { o.addGroup(n, r.length, grupos[i].materialIndex); n += r.length; for (const x of r) todo.push(x) })
  if (!g.groups.length) o.clearGroups(); o.setIndex(todo); return o
}
