import type { JuegoId } from '../shared/catalog'
import { azarDe } from '../shared/azar'
export interface Asiento { pid: string, nombre: string, avatar: string, marco: string, nivel: number, trofeos: number, bot: number, ok: boolean, listo: boolean, rel?: boolean, eq: { ejercito: string, piloto: string, kart: string, aspecto?: string }, /** Baraja Viva: la baraja que armó. No se manda a los demás. */ mazo?: string[] }
/** Lo ganado dentro de la partida, aparte del lugar: monedas, metas cumplidas y hallazgos para la bitácora. */
export interface Extra { mo: number, metas: string[], via: string[] }
export interface Puesto { pid: string, pos: number, pts: number, gano: boolean, mejor?: number, extra?: Extra }
/** Lo que un juego puede hacer con su sala. Todo el estado vive en `s`, que es JSON puro para poder mudarse de servidor. */
export interface Ctx<S> {
  s: S, jug: Asiento[], op: Record<string, any>
  todos(m: object): void
  a(pid: string, m: object): void
  /** Suma a la cuenta de una meta de esta partida (o la deja en `v` si es un máximo). */
  suma(pid: string, k: string, v?: number, max?: boolean): void
  fin(p: Puesto[]): void
}
export interface Juego<S = any> {
  crear(jug: Asiento[], op: Record<string, any>, now: number): S
  msg?(c: Ctx<S>, pid: string, m: any, now: number): void
  tick?(c: Ctx<S>, now: number): void
  sale?(c: Ctx<S>, pid: string, now: number): void
  vista(c: Ctx<S>, pid: string | null, now: number): object
}
export type { JuegoId }
export const azar = <T>(a: readonly T[], R: () => number = Math.random) => a[Math.floor(R() * a.length)]
/** Azar de una partida: el del reto del día sale de su semilla, igual para todos; `k` separa una tirada de otra. */
export const dado = (op: Record<string, any>, k = 0): () => number => op.sem ? azarDe(op.sem + k * 7919) : Math.random
export const baraja = <T>(a: T[], R: () => number = Math.random) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
export const puestos = (l: { pid: string, pts: number }[]): Puesto[] => {
  const o = [...l].sort((a, b) => b.pts - a.pts)
  return o.map(x => { const pos = 1 + o.filter(y => y.pts > x.pts).length; return { pid: x.pid, pts: x.pts, pos, gano: pos === 1 && x.pts > 0 } })
}
