// Reto diario y temporadas: reglas compartidas entre cliente y servidor.
import type { JuegoId } from './catalog'
import { hash, hoy, LIGAS, ligaDe, type Perfil } from './progreso'

// ---------- Reto diario: el mismo juego, con el mismo azar, para todos
export interface Reto { dia: string, juego: JuegoId, op: Record<string, any>, sem: number, medallas: [number, number, number], texto: string }
/** `v` es lo que ordena el ranking (más es mejor); en carreras se guarda al revés porque gana el menor tiempo. */
const BASE_T = 600000
export const vale = (j: JuegoId, pts: number) => j === 'carreras' ? (pts > 0 ? Math.max(1, BASE_T - pts) : 0) : pts
const deVale = (j: JuegoId, v: number) => j === 'carreras' ? BASE_T - v : v
const miles = (n: number) => Math.round(n).toLocaleString('es-MX')
/** Cómo se lee un resultado del ranking del reto. */
export const lee = (j: JuegoId, v: number) => { const x = deVale(j, v); return j === 'carreras' ? (v > 0 ? `${(x / 1000).toFixed(2)} s` : 'No llegó') : j === 'bomba' ? `${x} ${x === 1 ? 'palabra' : 'palabras'}` : `${miles(x)} pts` }
const CIRCUITO = ['Valle Real', 'Neón', 'Volcán']
/** Segundos para bronce, plata y oro en dos vueltas de cada circuito. */
const TIEMPOS: [number, number, number][] = [[78, 64, 56.5], [100, 84, 72.5], [106, 88, 78]]
const RUEDA: ((sem: number) => Omit<Reto, 'dia' | 'sem'>)[] = [
  () => ({ juego: 'cultura', op: { n: 10 }, medallas: [3000, 6000, 9000], texto: 'Las mismas 10 preguntas para todos. Contesta rápido y encadena rachas.' }),
  () => ({ juego: 'golf', op: { n: 3 }, medallas: [110, 190, 270], texto: 'Tres hoyos, iguales para todos. Junta estrellas y métela en pocos golpes.' }),
  sem => { const p = sem % 3; return { juego: 'carreras', op: { pista: p, vueltas: 2 }, medallas: TIEMPOS[p].map(s => BASE_T - s * 1000) as [number, number, number], texto: `Dos vueltas solo contra el reloj en ${CIRCUITO[p]}.` } },
  () => ({ juego: 'bomba', op: {}, medallas: [5, 10, 18], texto: 'Las mismas sílabas en el mismo orden. Aguanta con tres vidas.' }),
  () => ({ juego: 'tropezon', op: { n: 3 }, medallas: [280, 440, 540], texto: 'Tres pistas iguales para todos, solo contra el reloj. La última vale doble.' }),
]
export const retoDe = (dia = hoy()): Reto => { const n = Math.round(Date.parse(dia + 'T00:00:00Z') / 86400e3), sem = hash('reto' + dia); return { dia, sem, ...RUEDA[n % RUEDA.length](sem) } }
export const MEDALLAS = [{ n: 'Sin medalla', c: '#5b6275' }, { n: 'Bronce', c: '#e09a62' }, { n: 'Plata', c: '#dfe8f0' }, { n: 'Oro', c: '#ffd23f' }]
/** 0 sin medalla, 1 bronce, 2 plata, 3 oro. `v` ya viene de `vale`. */
export const medallaDe = (r: Reto, v: number) => r.medallas.filter(m => v >= m).length
/** Monedas del reto: por terminarlo, por medalla y por días seguidos. */
export const pagaReto = (med: number, racha: number) => [30, 60, 100, 160][med] + Math.min(7, racha) * 10
/** Si la partida se corta antes de terminar, se puede volver a empezar una vez. */
export const INTENTOS = 2
export const puedeReto = (p: Perfil, dia = hoy()) => p.reto?.d !== dia || (p.reto.pts == null && p.reto.n < INTENTOS)
/** Días seguidos vigentes: si ayer no se jugó, ya se perdió. */
export const rachaReto = (p: Perfil) => { const r = p.reto; return !r ? 0 : r.d === hoy() ? (r.pts == null ? r.antes : r.racha) : r.d === hoy(Date.now() - 86400e3) && r.pts != null ? r.racha : 0 }
/** Milisegundos hasta el siguiente reto (medianoche de Ciudad de México). */
export const paraManana = (t = Date.now()) => 86400e3 - (t - 6 * 3600e3) % 86400e3

// ---------- Temporadas: una por mes
export const mesDe = (t = Date.now()) => hoy(t).slice(0, 7)
const NOMBRES = ['de la Escarcha', 'del Antifaz', 'del Papalote', 'del Trueno', 'de la Jacaranda', 'del Aguacero', 'del Ajolote', 'de la Marea', 'del Grito', 'del Cempasúchil', 'de la Catrina', 'de la Piñata']
export const temporada = (id = mesDe()) => { const [a, m] = id.split('-').map(Number); return { id, n: (a - 2026) * 12 + m - 11, nombre: 'Temporada ' + NOMBRES[m - 1], cierra: Date.UTC(a, m, 1, 6) } }
/** Partidas que hay que terminar en el mes para cobrar. */
export const MIN_TEMP = 10
/** Premio en monedas según la liga más alta que se tocó en el mes, y el marco que se queda para siempre. */
export const PREMIOS: Record<string, { mo: number, marco: string }> = { bronce: { mo: 100, marco: '' }, plata: { mo: 200, marco: 'm_t_plata' }, oro: { mo: 350, marco: 'm_t_oro' }, platino: { mo: 550, marco: 'm_t_platino' }, diamante: { mo: 800, marco: 'm_t_diamante' }, maestro: { mo: 1200, marco: 'm_t_maestro' }, leyenda: { mo: 2000, marco: 'm_t_leyenda' } }
/** Extra para los tres primeros del ranking del mes. */
export const PODIO = [1500, 1000, 600]
export const MARCO_PODIO = 'm_t_podio'
/** Marcos que da una liga: el suyo y los de las ligas de abajo. */
export const marcosHasta = (liga: string) => { const i = LIGAS.findIndex(l => l.id === liga); return LIGAS.slice(0, i + 1).map(l => PREMIOS[l.id].marco).filter(Boolean) }
export const nuevaTemp = (p: Perfil) => ({ id: mesDe(), max: p.trofeos, pts: 0, j: 0 })
export const ligaTemp = (p: Perfil) => ligaDe(Math.max(p.temp?.id === mesDe() ? p.temp.max : 0, p.trofeos))
