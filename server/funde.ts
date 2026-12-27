import { nuevoPerfil } from './almacen'
import type { Perfil } from '../shared/progreso'

/** Unión de tres vías: `base` es de donde partieron los dos, `mio` lo que cambió aquí y `suyo` lo que guardó otro equipo.
 *  Los números suman su diferencia, las listas suman altas y bajas, y en lo demás gana quien cambió. Sirve también para campos nuevos del perfil. */
type O = Record<string, any>
const MAXIMOS = new Set(['mejor', 'maxTrofeos', 'rev', 'max', 'ses']), ENTEROS = new Set(['mazo'])
/** Van completos, sin mezclar: el de fecha más nueva y, si es la misma, el de más puntos. */
const PIEZAS: Record<string, string> = { reto: 'd', temp: 'id' }
const igual = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const esObj = (x: unknown): x is O => !!x && typeof x === 'object' && !Array.isArray(x)
const llave = (x: any) => typeof x === 'object' && x ? String(x.id ?? x.d ?? JSON.stringify(x)) : String(x)
const une = (b: any, m: any, s: any, k = ''): any => {
  if (igual(m, b)) return s; if (igual(s, b) || s === undefined) return m; if (m === undefined) return s
  if (k in PIEZAS) { const q = PIEZAS[k]; return m[q] !== s[q] ? (String(m[q]) > String(s[q]) ? m : s) : (m.pts ?? -1) >= (s.pts ?? -1) ? m : s }
  if (typeof m === 'number' && typeof s === 'number') return MAXIMOS.has(k) ? Math.max(m, s) : s + m - (typeof b === 'number' ? b : 0)
  if (Array.isArray(m) && Array.isArray(s) && !ENTEROS.has(k)) {
    const B = new Map((b ?? []).map((x: any) => [llave(x), x])), M = new Map(m.map(x => [llave(x), x])), S = new Map(s.map(x => [llave(x), x]))
    for (const q of B.keys()) if (!M.has(q as string)) S.delete(q as string)
    for (const [q, x] of M) if (!B.has(q)) { if (!S.has(q)) S.set(q, x) } else if (S.has(q) && !igual(x, B.get(q))) S.set(q, x)
    return [...S.values()]
  }
  if (esObj(m) && esObj(s)) {
    // Un registro de otro día o de otra temporada no se mezcla: queda el más nuevo
    for (const q of ['d', 'id']) if (m[q] !== s[q]) return String(m[q] ?? '') > String(s[q] ?? '') ? m : s
    const b0 = esObj(b) && ['d', 'id'].every(q => b[q] === m[q]) ? b : {}, r: O = {}; for (const q of new Set([...Object.keys(s), ...Object.keys(m)])) { const v = une(b0[q], m[q], s[q], q); if (v !== undefined) r[q] = v } return r
  }
  return m
}
export const funde = (base: Perfil, mio: Perfil, suyo: Perfil): Perfil => {
  const b = structuredClone(base) as O, r = {} as O
  // Lo que se reinicia cada día o cada semana solo se mezcla si los dos van en el mismo periodo
  const lotes: [string, string[]][] = [['dia', ['misiones', 'cobradas', 'racha']], ['semana', ['ptsSemana']]], fijo: O = {}
  for (const [k, l] of lotes) { const m = (mio as O)[k] ?? '', s = (suyo as O)[k] ?? ''; if (m !== s) for (const q of [k, ...l]) fijo[q] = ((m > s ? mio : suyo) as O)[q]; else if (m !== b[k]) for (const q of l) { if (q === 'racha') fijo[q] = Math.max(mio.racha, suyo.racha); else b[q] = q === 'misiones' ? {} : q === 'cobradas' ? [] : 0 } }
  for (const q of new Set([...Object.keys(suyo), ...Object.keys(mio)])) r[q] = q in fijo ? fijo[q] : une(b[q], (mio as O)[q], (suyo as O)[q], q)
  r.monedas = Math.max(0, r.monedas); r.trofeos = Math.max(0, r.trofeos); return structuredClone(r) as Perfil
}
/** Suma a una cuenta lo que alguien llevaba jugado sin cuenta. Su nombre, aspecto y misiones de hoy son los de la cuenta; de los trofeos queda el mayor. */
export const junta = (cuenta: Perfil, suelto: Perfil): Perfil => {
  const r = funde({ ...nuevoPerfil(''), dia: suelto.dia, semana: suelto.semana }, suelto, cuenta) as O, c = cuenta as O
  for (const k of ['id', 'cta', 'ses', 'rev', 'nombre', 'avatar', 'marco', 'equipo', 'dia', 'racha', 'misiones', 'cobradas', 'semana', 'ptsSemana', 'buz', 'reto', 'temp']) if (c[k] !== undefined) r[k] = structuredClone(c[k])
  if (cuenta.mazo) r.mazo = [...cuenta.mazo]
  r.trofeos = Math.max(cuenta.trofeos, suelto.trofeos); r.maxTrofeos = Math.max(cuenta.maxTrofeos, suelto.maxTrofeos); r.diaria = cuenta.diaria > suelto.diaria ? cuenta.diaria : suelto.diaria
  r.amigos = (r.amigos ?? []).filter((a: { id: string }) => a.id !== cuenta.id && a.id !== suelto.id)
  return r as Perfil
}
