// Reportes de cómo corren los juegos en cada celular. Anónimos: sin nombre, cuenta ni dirección.
import { JUEGOS } from '../shared/catalog'
import { lee, pon } from './kv'
interface Reporte { t: number, juego: string, v: string, fps: number, peor: number, lentos: number, pasos: number, pr: number, gpu: string, pant: string, nav: string }
const CLAVE = 'va', TOPE = 300, DIAS = 60
let cola: Promise<unknown> = Promise.resolve()
const n = (x: unknown, max: number) => Math.max(0, Math.min(max, Number(x) || 0)), s = (x: unknown, l: number) => String(x ?? '').replace(/[^\p{L}\p{N} .,:()/_-]/gu, '').slice(0, l)
export const apuntaSalud = (d: any) => {
  if (!d || typeof d !== 'object' || !Object.hasOwn(JUEGOS, d.juego) || !['bien', 'regular', 'mal'].includes(d.v)) return
  const r: Reporte = { t: Date.now(), juego: d.juego, v: d.v, fps: n(d.fps, 240), peor: n(d.peor, 240), lentos: n(d.lentos, 100), pasos: n(d.pasos, 20), pr: n(d.pr, 4), gpu: s(d.gpu, 90), pant: s(d.pant, 30), nav: s(d.nav, 40) }
  console.log('celular', JSON.stringify(r)); cola = cola.then(async () => { const l = await lee<Reporte[]>(CLAVE) ?? []; l.push(r); await pon(CLAVE, l.slice(-TOPE), 86400 * DIAS) }).catch(() => {})
}
export const leeSalud = async () => await lee<Reporte[]>(CLAVE) ?? []
