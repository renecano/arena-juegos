// Reto diario y temporadas: lo que se anota en la ficha de cada quien y en los rankings. Las reglas están en shared/reto.ts.
import { ligaDe, type Perfil } from '../shared/progreso'
import { INTENTOS, MARCO_PODIO, MIN_TEMP, PODIO, PREMIOS, marcosHasta, medallaDe, mesDe, nuevaTemp, pagaReto, puedeReto, rachaReto, retoDe, vale } from '../shared/reto'
import { marca, top } from './almacen'
import { hayBase } from './base'
import type { Premio } from './salas'

/** Opciones de la sala del reto. `cuenta` dice si este intento vale: el primero que se termina en el día. */
export const abreReto = (p: Perfil) => {
  const r = retoDe(), cuenta = puedeReto(p)
  if (cuenta) p.reto = p.reto?.d === r.dia ? { ...p.reto, n: p.reto.n + 1 } : { d: r.dia, n: 1, pts: null, v: 0, med: 0, racha: 0, antes: rachaReto(p) }
  else if (p.reto!.pts == null) p.reto = { ...p.reto!, pts: 0 } // ya gastó sus dos salidas sin terminar
  return { juego: r.juego, op: { ...r.op, reto: r.dia, sem: r.sem || 1 }, cuenta }
}
/** Al terminar la partida del reto: devuelve lo ganado, o null si no contaba. */
export const cierraReto = (p: Perfil, d: Premio) => {
  const q = p.reto; if (!d.reto || d.abandono || !q || q.d !== d.reto || q.pts != null || q.n > INTENTOS) return null
  const r = retoDe(d.reto); if (r.juego !== d.juego) return null
  const v = vale(r.juego, d.pts), med = medallaDe(r, v), racha = q.antes + 1, mo = pagaReto(med, racha), pts = 20 + med * 15
  p.reto = { ...q, pts: d.pts, v, med, racha }
  if (v > 0) marca('reto:' + d.reto, p.id, v, 'max', 86400 * 3)
  return { v, med, racha, mo, pts }
}
/** Suma a la temporada del mes. Llamar después de `cierraMes`. */
export const sumaTemp = (p: Perfil, pts: number, jugada: boolean) => {
  const t = p.temp?.id === mesDe() ? p.temp : nuevaTemp(p)
  p.temp = { id: t.id, max: Math.max(t.max, p.trofeos), pts: t.pts + pts, j: t.j + +jugada }
  if (p.temp.pts) marca('tem:' + t.id, p.id, p.temp.pts, 'max', 86400 * 70)
}
export interface Cierre { id: string, liga: string, pts: number, pos: number, mo: number, marcos: string[], falto: number }
export const mesViejo = (p: Perfil) => !!p.temp && p.temp.id !== mesDe()
/** Si terminó el mes, entrega el premio de la temporada que quedó atrás y abre la nueva. */
export const cierraMes = async (p: Perfil): Promise<Cierre | null> => {
  if (!mesViejo(p)) { p.temp ??= nuevaTemp(p); return null }
  const t = p.temp!, id = t.id
  // El lugar en la tabla solo vale si el ranking se guarda de verdad; en memoria cualquiera saldría primero
  let pos = 0; if (t.j >= MIN_TEMP && t.pts) for (let i = 0; i < 3; i++) { const r = await top('tem:' + id, p.id).catch(() => null); if (r?.fijo) { pos = r.yo ?? 0; break } if (!hayBase) break; await new Promise(s => setTimeout(s, 400)) }
  if (p.temp?.id !== id) return null
  p.temp = nuevaTemp(p); if (!t.j) return null
  const liga = ligaDe(t.max).id
  if (t.j < MIN_TEMP) return { id, liga, pts: t.pts, pos: 0, mo: 0, marcos: [], falto: MIN_TEMP - t.j }
  if (p.temporadas?.some(x => x.id === id)) return null
  const marcos = [...marcosHasta(liga), ...(pos && pos <= PODIO.length ? [MARCO_PODIO] : [])].filter(m => !p.items.includes(m)), mo = PREMIOS[liga].mo + (pos ? PODIO[pos - 1] ?? 0 : 0)
  p.items.push(...marcos); p.monedas += mo; p.temporadas = [...(p.temporadas ?? []), { id, liga, pts: t.pts, pos, mo }].slice(-24)
  return { id, liga, pts: t.pts, pos, mo, marcos, falto: 0 }
}
