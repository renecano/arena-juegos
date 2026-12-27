// Reportes de cómo corren los juegos en cada celular. Anónimos: sin nombre, cuenta ni dirección.
import { JUEGOS } from '../shared/catalog'
import { consulta, hayBase } from './base'
interface Reporte { t: number, juego: string, v: string, fps: number, peor: number, lentos: number, pasos: number, pr: number, gpu: string, pant: string, nav: string }
const mem: Reporte[] = []
const n = (x: unknown, max: number) => Math.max(0, Math.min(max, Number(x) || 0)), s = (x: unknown, l: number) => String(x ?? '').replace(/[^\p{L}\p{N} .,:()/_-]/gu, '').slice(0, l)
export const apuntaSalud = (d: any) => {
  if (!d || typeof d !== 'object' || !Object.hasOwn(JUEGOS, d.juego) || !['bien', 'regular', 'mal'].includes(d.v)) return
  const r: Reporte = { t: Date.now(), juego: d.juego, v: d.v, fps: n(d.fps, 240), peor: n(d.peor, 240), lentos: n(d.lentos, 100), pasos: n(d.pasos, 20), pr: n(d.pr, 4), gpu: s(d.gpu, 90), pant: s(d.pant, 30), nav: s(d.nav, 40) }
  mem.push(r); if (mem.length > 200) mem.shift()
  if (hayBase) consulta('insert into salud (datos) values ($1)', [JSON.stringify(r)]).catch(() => {})
}
/** Los últimos reportes. Se recuerdan un minuto para no despertar a la base con cada visita. */
let copia = { t: 0, l: [] as Reporte[] }
export const leeSalud = async () => {
  if (!hayBase) return mem; if (Date.now() - copia.t < 60e3) return copia.l
  copia.t = Date.now(); try { copia.l = (await consulta<{ datos: Reporte }>('select datos from salud order by id desc limit 400')).map(x => x.datos) } catch {} return copia.l
}
