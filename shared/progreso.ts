import type { JuegoId } from './catalog'

export interface Perfil {
  id: string, nombre: string, avatar: string, marco: string, xp: number, monedas: number, trofeos: number, maxTrofeos: number
  items: string[], equipo: { ejercito: string, piloto: string, kart: string, aspecto?: string }
  stats: Partial<Record<JuegoId, { j: number, g: number, mejor: number }>>
  logros: string[], dia: string, racha: number, misiones: Record<string, number>, cobradas: string[], semana: string, ptsSemana: number, diaria: string, rev: number
  /** Usuario de su cuenta, si creó una, y número de sesión: al cambiar la contraseña sube y las fichas anteriores dejan de valer. */
  cta?: string, ses?: number
  /** Hallazgos de Abismo que ya encontró. */
  bit?: string[]
  /** Noches de juegos ganadas contra otras personas. */
  noches?: number
  /** Baraja Viva: cartas desbloqueadas y la baraja que armó. */
  cartas?: string[], mazo?: string[]
  /** Reto diario: día, veces que lo empezó, resultado (null si no lo ha terminado), valor para el ranking, medalla, días seguidos y los que llevaba antes de hoy. */
  reto?: { d: string, n: number, pts: number | null, v: number, med: number, racha: number, antes: number }
  /** Temporada en curso (liga más alta en trofeos, puntos y partidas) y las que ya cerró y cobró. */
  temp?: { id: string, max: number, pts: number, j: number }, temporadas?: { id: string, liga: string, pts: number, pos: number, mo: number }[]
  /** Amigos, solicitudes que le llegaron, a quién se lo pidió, a quién quitó y qué avisos de su buzón ya vio. */
  amigos?: Amigo[], solic?: Amigo[], pedidas?: string[], fuera?: string[], buz?: string[]
}
export interface Amigo { id: string, nombre: string, avatar: string, marco: string, nivel: number, trofeos: number }
export const MAX_AMIGOS = 50

// ---------- Niveles
export const xpDeNivel = (n: number) => 100 + (n - 1) * 45
export const nivelDe = (xp: number) => { let n = 1; while (xp >= xpDeNivel(n)) { xp -= xpDeNivel(n); n++ } return { nivel: n, resto: xp, meta: xpDeNivel(n) } }

// ---------- Ligas
export interface Liga { id: string, nombre: string, desde: number, c1: string, c2: string, pierde: number }
export const LIGAS: Liga[] = [
  { id: 'bronce', nombre: 'Bronce', desde: 0, c1: '#e09a62', c2: '#7a4220', pierde: 0 },
  { id: 'plata', nombre: 'Plata', desde: 300, c1: '#eef3f8', c2: '#7d8a9c', pierde: .3 },
  { id: 'oro', nombre: 'Oro', desde: 600, c1: '#ffe27a', c2: '#b87a12', pierde: .5 },
  { id: 'platino', nombre: 'Platino', desde: 900, c1: '#a8f5e4', c2: '#2b8f8a', pierde: .7 },
  { id: 'diamante', nombre: 'Diamante', desde: 1200, c1: '#9fe0ff', c2: '#2b62e8', pierde: .85 },
  { id: 'maestro', nombre: 'Maestro', desde: 1600, c1: '#e3a4ff', c2: '#7a24c8', pierde: 1 },
  { id: 'leyenda', nombre: 'Leyenda', desde: 2000, c1: '#ff9a7a', c2: '#d01b4a', pierde: 1 },
]
export const ligaDe = (t: number) => {
  let i = LIGAS.length - 1; while (i && t < LIGAS[i].desde) i--
  const l = LIGAS[i], sig = LIGAS[i + 1], ancho = sig ? sig.desde - l.desde : 1
  const div = sig ? 3 - Math.min(2, Math.floor((t - l.desde) / ancho * 3)) : 0
  return { ...l, i, div, etiqueta: sig ? `${l.nombre} ${['', 'I', 'II', 'III'][div]}` : l.nombre, sig, avance: sig ? (t - l.desde) / ancho : 1 }
}
/** Contra bots se puede subir hasta el final de Oro; de ahí en adelante hay que ganarle a personas. */
export const TOPE_BOTS = 900

// ---------- Logros y misiones
export interface Logro { id: string, nombre: string, desc: string, monedas: number, ok: (p: Perfil) => boolean }
const g = (p: Perfil, j: JuegoId) => p.stats[j]?.g ?? 0
export const tot = (p: Perfil, k: 'j' | 'g') => Object.values(p.stats).reduce((s, x) => s + x![k], 0)
export const LOGROS: Logro[] = [
  { id: 'primera', nombre: 'Primer paso', desc: 'Termina tu primera partida', monedas: 50, ok: p => tot(p, 'j') >= 1 },
  { id: 'gana10', nombre: 'Racha seria', desc: 'Gana 10 partidas', monedas: 150, ok: p => tot(p, 'g') >= 10 },
  { id: 'gana50', nombre: 'Imparable', desc: 'Gana 50 partidas', monedas: 500, ok: p => tot(p, 'g') >= 50 },
  { id: 'todos', nombre: 'Curiosidad total', desc: 'Juega cinco juegos distintos', monedas: 200, ok: p => Object.values(p.stats).filter(x => x!.j > 0).length >= 5 },
  { id: 'rey', nombre: 'Jaque al reino', desc: 'Gana 5 batallas de ajedrez', monedas: 200, ok: p => g(p, 'ajedrez') >= 5 },
  { id: 'piloto', nombre: 'Asfalto en la sangre', desc: 'Gana 5 carreras', monedas: 200, ok: p => g(p, 'carreras') >= 5 },
  { id: 'isla', nombre: 'Último en pie', desc: 'Gana una partida de Isla Brava', monedas: 200, ok: p => g(p, 'royale') >= 1 },
  { id: 'brasa', nombre: 'Lumbre eterna', desc: 'Gana una partida de Última Brasa', monedas: 200, ok: p => g(p, 'brasa') >= 1 },
  { id: 'cazador', nombre: 'Terror de la isla', desc: 'Elimina a 6 rivales en una partida de Isla Brava', monedas: 300, ok: p => (p.stats.royale?.mejor ?? 0) >= 6 },
  { id: 'sabio', nombre: 'Enciclopedia con patas', desc: 'Haz 9,000 puntos en Sabelotodo', monedas: 250, ok: p => (p.stats.cultura?.mejor ?? 0) >= 9000 },
  { id: 'fondo', nombre: 'Fosa de las Marianas', desc: 'Baja de 5,000 metros en Abismo', monedas: 300, ok: p => (p.stats.abismo?.mejor ?? 0) >= 5000 },
  { id: 'bitacora', nombre: 'Naturalista', desc: 'Junta 10 hallazgos distintos en la bitácora de Abismo', monedas: 300, ok: p => (p.bit?.length ?? 0) >= 10 },
  { id: 'bitlleno', nombre: 'Museo submarino', desc: 'Completa los 21 hallazgos de Abismo', monedas: 1500, ok: p => (p.bit?.length ?? 0) >= 21 },
  { id: 'fosa', nombre: 'Aquí hay dragones', desc: 'Llega a La Fosa, a 7,500 metros, en Abismo', monedas: 500, ok: p => (p.stats.abismo?.mejor ?? 0) >= 7500 },
  { id: 'mecha', nombre: 'Pulso de hielo', desc: 'Acierta 20 palabras en una partida de Mecha Corta', monedas: 200, ok: p => (p.stats.bomba?.mejor ?? 0) >= 20 },
  { id: 'tropiezo', nombre: 'Pies de plomo', desc: 'Gana 3 partidas de Tropezón', monedas: 200, ok: p => g(p, 'tropezon') >= 3 },
  { id: 'corona', nombre: 'No me tiran', desc: 'Haz 350 puntos en una partida de Tropezón', monedas: 300, ok: p => (p.stats.tropezon?.mejor ?? 0) >= 350 },
  { id: 'sarten', nombre: 'Mano de sartén', desc: 'Haz 600 puntos en una partida de Sartenazo', monedas: 300, ok: p => (p.stats.golf?.mejor ?? 0) >= 600 },
  { id: 'artista', nombre: 'De museo', desc: 'Haz 1,500 puntos en una partida de Garabato', monedas: 300, ok: p => (p.stats.garabato?.mejor ?? 0) >= 1500 },
  { id: 'baraja', nombre: 'As bajo la manga', desc: 'Gana 3 duelos de Baraja Viva', monedas: 200, ok: p => g(p, 'cartas') >= 3 },
  { id: 'tumba', nombre: 'Mesa limpia', desc: 'Tumba a 8 personajes en un duelo de Baraja Viva', monedas: 300, ok: p => (p.stats.cartas?.mejor ?? 0) >= 8 },
  { id: 'album', nombre: 'Álbum lleno', desc: 'Desbloquea las 28 cartas de Baraja Viva', monedas: 500, ok: p => (p.cartas?.length ?? 0) >= 13 },
  { id: 'oro', nombre: 'Medalla al cuello', desc: 'Llega a la liga Oro', monedas: 250, ok: p => p.maxTrofeos >= 600 },
  { id: 'diamante', nombre: 'Bajo presión', desc: 'Llega a la liga Diamante', monedas: 800, ok: p => p.maxTrofeos >= 1200 },
  { id: 'retador', nombre: 'Cita diaria', desc: 'Termina el reto del día 7 días seguidos', monedas: 400, ok: p => (p.reto?.racha ?? 0) >= 7 },
  { id: 'constante', nombre: 'Costumbre', desc: 'Entra 7 días seguidos', monedas: 300, ok: p => p.racha >= 7 },
  { id: 'noche', nombre: 'Alma de la fiesta', desc: 'Corónate en una noche de juegos con amigos', monedas: 300, ok: p => (p.noches ?? 0) >= 1 },
]
export interface Mision { id: string, texto: string, meta: number, monedas: number, xp: number, juego?: JuegoId, tipo: 'juega' | 'gana' | 'gente' | 'distintos' }
const M: Mision[] = [
  { id: 'j3', texto: 'Termina 3 partidas', meta: 3, monedas: 60, xp: 40, tipo: 'juega' }, { id: 'g2', texto: 'Gana 2 partidas', meta: 2, monedas: 80, xp: 50, tipo: 'gana' },
  { id: 'h1', texto: 'Juega 1 partida con otra persona', meta: 1, monedas: 80, xp: 50, tipo: 'gente' }, { id: 'd3', texto: 'Prueba 3 juegos distintos', meta: 3, monedas: 90, xp: 60, tipo: 'distintos' },
  { id: 'aj', texto: 'Gana una batalla en Campo de Reyes', meta: 1, monedas: 80, xp: 50, juego: 'ajedrez', tipo: 'gana' }, { id: 'ca', texto: 'Corre 2 carreras', meta: 2, monedas: 60, xp: 40, juego: 'carreras', tipo: 'juega' },
  { id: 'bv', texto: 'Juega un duelo de Baraja Viva', meta: 1, monedas: 60, xp: 40, juego: 'cartas', tipo: 'juega' },
  { id: 'ub', texto: 'Juega 2 partidas de Última Brasa', meta: 2, monedas: 70, xp: 50, juego: 'brasa', tipo: 'juega' },
  { id: 'ro', texto: 'Juega 2 partidas de Isla Brava', meta: 2, monedas: 70, xp: 50, juego: 'royale', tipo: 'juega' },
  { id: 'cu', texto: 'Juega 2 rondas de Sabelotodo', meta: 2, monedas: 60, xp: 40, juego: 'cultura', tipo: 'juega' }, { id: 'ab', texto: 'Haz una inmersión en Abismo', meta: 1, monedas: 50, xp: 30, juego: 'abismo', tipo: 'juega' }, { id: 'bo', texto: 'Juega 2 partidas de Mecha Corta', meta: 2, monedas: 60, xp: 40, juego: 'bomba', tipo: 'juega' },
  { id: 'tz', texto: 'Juega 2 partidas de Tropezón', meta: 2, monedas: 70, xp: 50, juego: 'tropezon', tipo: 'juega' }, { id: 'go', texto: 'Juega una ronda de Sartenazo', meta: 1, monedas: 60, xp: 40, juego: 'golf', tipo: 'juega' }, { id: 'ga', texto: 'Juega una partida de Garabato', meta: 1, monedas: 60, xp: 40, juego: 'garabato', tipo: 'juega' },
]
export const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 }
export const misionesDe = (dia: string) => { const a = [...M], r: Mision[] = []; let h = hash('m' + dia); while (r.length < 3) { r.push(a.splice(h % a.length, 1)[0]); h = Math.imul(h, 16807) >>> 0 } return r }
/** Día natural en hora de Ciudad de México. */
export const hoy = (t = Date.now()) => new Date(t - 6 * 3600e3).toISOString().slice(0, 10)
export const semanaDe = (t = Date.now()) => { const d = new Date(t - 6 * 3600e3); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10) }

// ---------- Cuentas
export const limpiaUsuario = (s: unknown) => String(s ?? '').trim().toLowerCase().slice(0, 40)
export const malUsuario = (u: string) => /^[a-z0-9ñ_.]{3,16}$/.test(u) ? '' : 'El usuario lleva de 3 a 16 letras o números, sin espacios ni acentos'
export const malaClave = (c: string, u: string) => c.length < 8 ? 'La contraseña necesita al menos 8 caracteres' : c.length > 100 ? 'La contraseña es demasiado larga' : c.toLowerCase() === u || /^(.)\1+$/.test(c) || ['12345678', '123456789', '1234567890', 'password', 'contraseña', 'qwertyui', 'zafarrancho'].includes(c.toLowerCase()) ? 'Esa contraseña es muy fácil de adivinar' : ''
