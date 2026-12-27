import { JUEGOS, ORDEN, type JuegoId } from './catalog'
/** Noche de juegos: el mismo grupo juega varios juegos seguidos, suma puntos por lugar y al final hay campeón. */
export const MIN_RONDAS = 2, MAX_RONDAS = 8, CUPO_NOCHE = 12, DESCANSO = 30e3
/** Puntos por lugar. Quien termina, aunque sea al último, se lleva al menos 1. */
const PUNTOS = [10, 7, 5, 4, 3, 2]
export const puntosDe = (pos: number, doble: boolean) => (PUNTOS[pos - 1] ?? 1) * (doble ? 2 : 1)
/** Versiones cortas de cada juego, para que la noche avance. */
export const OP_NOCHE: Partial<Record<JuegoId, Record<string, any>>> = { ajedrez: { min: 5 }, cultura: { n: 7 }, golf: { n: 3 }, garabato: { n: 1, seg: 60 }, carreras: { vueltas: 2 }, tropezon: { n: 1 }, royale: { rel: 2 }, brasa: { rel: 2 } }
/** Cuánta gente cabe: lo decide el juego más chico de la lista. */
export const cupoNoche = (l: JuegoId[]) => Math.min(CUPO_NOCHE, ...l.map(j => JUEGOS[j].max))
export const caben = (n: number) => ORDEN.filter(j => JUEGOS[j].max >= n)
/** Lista al azar donde quepan `n` personas, sin repetir. */
export const sorteo = (cuantos: number, n: number): JuegoId[] => { const l = caben(Math.max(3, n)); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]] } return l.slice(0, cuantos) }
export const limpiaLista = (l: unknown): JuegoId[] => Array.isArray(l) ? [...new Set(l.slice(0, 30).map(String))].filter((j): j is JuegoId => Object.hasOwn(JUEGOS, j)).slice(0, MAX_RONDAS) : []

export interface Lugar { pid: string, nombre: string, avatar: string, marco: string, bot: number, eq: { piloto: string, aspecto?: string }, pts: number, /** Rondas ganadas. */ oros: number, /** Lo que sumó en la última ronda. */ ult: number, ultPos: number, /** Lugar general antes de la última ronda, para enseñar quién subió. */ antes: number, jugo: number, esta: boolean }
export interface Noche {
  juegos: JuegoId[], /** Rondas ya jugadas; `juegos[i]` es la que sigue o la que se está jugando. */ i: number, fin: boolean, pausa: boolean
  /** Cuándo arranca sola la que sigue (hora del servidor). */ sig: number, t: Lugar[], ganan: { juego: JuegoId, pids: string[] }[], campeon: string[], /** Llegaron a media ronda y entran a la siguiente. */ quieren: string[]
}
/** Lo que ve el cliente: el tiempo va como lo que falta, para no depender de su reloj. */
export type NochePub = Omit<Noche, 'sig' | 'quieren'> & { falta: number }
export const nuevaNoche = (juegos: JuegoId[]): Noche => ({ juegos, i: 0, fin: false, pausa: false, sig: 0, t: [], ganan: [], campeon: [], quieren: [] })
const compara = (a: Lugar, b: Lugar) => b.pts - a.pts || b.oros - a.oros || a.ultPos - b.ultPos
/** Suma una ronda. `res` ya viene sin los bots de relleno. */
export const sumaRonda = (n: Noche, res: { pid: string, pos: number }[], quien: (pid: string) => Omit<Lugar, 'pts' | 'oros' | 'ult' | 'ultPos' | 'antes' | 'jugo'>) => {
  const doble = n.i === n.juegos.length - 1, antes = new Map(n.t.map((x, i) => [x.pid, i + 1]))
  for (const x of n.t) { x.ult = 0; x.ultPos = 99; x.antes = antes.get(x.pid)!; x.esta = quien(x.pid).esta }
  // El lugar se cuenta solo entre quienes juegan la noche; quien se fue a media ronda no suma
  const l = res.map(r => ({ r, q: quien(r.pid) })), van = l.filter(x => x.q.esta), pids: string[] = []
  for (const { r, q } of l) {
    let x = n.t.find(y => y.pid === r.pid); if (!x) n.t.push(x = { ...q, pts: 0, oros: 0, ult: 0, ultPos: 99, antes: 0, jugo: 0 }); else Object.assign(x, q)
    if (!q.esta) continue
    const pos = 1 + van.filter(y => y.r.pos < r.pos).length; x.ultPos = pos; x.ult = puntosDe(pos, doble); x.pts += x.ult; x.jugo++; if (pos === 1) { x.oros++; pids.push(r.pid) }
  }
  n.t.sort(compara); n.ganan.push({ juego: n.juegos[n.i], pids }); n.i++; n.fin = n.i >= n.juegos.length
  if (n.fin) { const ahi = n.t.filter(x => x.esta), a = ahi[0]; n.campeon = a ? ahi.filter(x => !compara(a, x)).map(x => x.pid) : [] }
}
/** Monedas al terminar. Contra puros bots paga poco, para que no convenga repetirla sin gente. */
export const premioNoche = (lugar: number, campeon: boolean, humanos: number, rondas: number) => Math.round((campeon ? 60 : lugar === 2 ? 35 : lugar === 3 ? 25 : 12) * rondas * (humanos >= 2 ? 1 : .3))
export interface Corona { lugar: number, campeon: boolean, humanos: number, rondas: number }
