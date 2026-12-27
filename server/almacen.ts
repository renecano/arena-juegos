import Redis from 'ioredis'
import crypto from 'node:crypto'
import { esSuyo } from '../shared/catalog'
import { consulta, hayBase } from './base'
import { funde } from './funde'
import { hoy, semanaDe, nivelDe, type Perfil } from '../shared/progreso'

const URL_R = process.env.REDIS_URL || process.env.KV_URL || process.env.UPSTASH_REDIS_URL || ''
/** Redis es opcional y solo une las copias del servidor (salas y presencia); el progreso y los rankings van en la base. */
const abre = () => { const r = new Redis(URL_R, { maxRetriesPerRequest: 2, enableReadyCheck: false, connectTimeout: 6000, ...(URL_R.startsWith('rediss') ? { tls: {} } : {}) }); r.on('error', e => console.error('redis', e.message)); return r }
export const redis = URL_R ? abre() : null
export const redisSub = URL_R ? abre() : null
export const INST = crypto.randomBytes(6).toString('hex')

// La ficha firmada viaja con el jugador: si no hay base de datos, su progreso sobrevive igual y no se puede falsificar.
const SECRETO = process.env.SECRETO_FICHA || 'solo-para-desarrollo'
export const firma = (s: string) => crypto.createHmac('sha256', SECRETO).update(s).digest('base64url')
export const sella = (p: Perfil) => { const b = Buffer.from(JSON.stringify(p)).toString('base64url'); return b + '.' + firma(b) }
export const abreFicha = (t: string): Perfil | null => {
  const [b, f] = String(t).split('.'); if (!b || !f) return null
  const e = Buffer.from(firma(b)), g = Buffer.from(f); if (e.length !== g.length || !crypto.timingSafeEqual(e, g)) return null
  try { return JSON.parse(Buffer.from(b, 'base64url').toString()) } catch { return null }
}
export const limpiaNombre = (s: unknown) => String(s ?? '').replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16)
export const nuevoPerfil = (nombre: string): Perfil => ({ id: crypto.randomBytes(9).toString('base64url'), nombre: limpiaNombre(nombre) || 'Invitado', avatar: 'a_zorro', marco: 'm_liso', xp: 0, monedas: 200, trofeos: 0, maxTrofeos: 0, items: [], equipo: { ejercito: 'reino', piloto: 'caballero', kart: 'k_rojo' }, stats: {}, logros: [], dia: '', racha: 0, misiones: {}, cobradas: [], semana: '', ptsSemana: 0, diaria: '', rev: 0 })
export const tiene = (p: Perfil, id: string) => esSuyo(p, id)

const mem = { z: new Map<string, Map<string, number>>(), n: new Map<string, object>() }
const ficha = (p: Perfil) => ({ nombre: p.nombre, avatar: p.avatar, marco: p.marco, nivel: nivelDe(p.xp).nivel, trofeos: p.trofeos })
/** Rankings que salen del propio perfil: así quien ya jugaba antes de que hubiera base entra con todo lo suyo. */
const puntosDe = (p: Perfil): [string, number, number][] => [['liga', p.trofeos, 0], ['sem:' + p.semana, p.ptsSemana, 15], ...Object.entries(p.stats).map(([j, s]) => ['g:' + j, s!.g, 0] as [string, number, number])]

// ---------- Perfiles. `base` es lo último que se sabe guardado: null si no hay fila, undefined si no se pudo preguntar
interface Estado { base: Perfil | null | undefined, entrada: Perfil, dicho: string, cola: Promise<boolean> }
const estados = new WeakMap<Perfil, Estado>()
const contenido = (p: Perfil) => { const { rev, ...x } = p; return JSON.stringify(x) }
interface Fila { datos: Perfil, rev: number, unido: string | null }
export const leeFila = async (id: string) => { const f = (await consulta<Fila>('select datos, rev, unido from perfiles where id = $1', [id]))[0]; if (f) f.datos.rev = f.rev; return f ?? null }
export const sigue = (p: Perfil, base: Perfil | null | undefined) => { estados.set(p, { base: base && structuredClone(base), entrada: structuredClone(p), dicho: base ? contenido(base) : '', cola: Promise.resolve(true) }); return p }
/** Quien solo abrió la página no ocupa lugar en la base hasta que hace algo. */
const vacio = (p: Perfil) => !p.cta && !p.items.length && !p.amigos?.length && !p.solic?.length && !Object.keys(p.stats).length

const escribe = async (p: Perfil, e: Estado): Promise<boolean> => {
  if (e.base === undefined) { const f = await leeFila(p.id); if (f?.unido) return false; e.base = f?.datos ?? null; if (f && p.xp < f.datos.xp) Object.assign(p, funde(e.entrada, p, f.datos)) }
  for (let i = 0; i < 5; i++) {
    const b = e.base as Perfil | null, mio = structuredClone(p); if (b ? contenido(b) === contenido(mio) : vacio(mio)) return true
    if (b && mio.rev <= b.rev) mio.rev = p.rev = b.rev + 1
    const antes = new Map(b ? puntosDe(b).map(x => [x[0], x[1]]) : []), pts = puntosDe(mio).filter(x => x[1] !== (antes.get(x[0]) ?? 0))
    const guarda = b ? 'update perfiles set datos = $2, rev = $3, visto = now() where id = $1 and rev = $7 and unido is null returning id' : 'insert into perfiles (id, datos, rev) select $1, $2, $3 where $7::int is null on conflict do nothing returning id'
    const r = await consulta(`with g as (${guarda}), x as (insert into puntos (tabla, id, v, vence) select t, $1, v, case when d > 0 then now() + d * interval '1 day' end from unnest($4::text[], $5::float8[], $6::int[]) as u(t, v, d) where exists (select from g) on conflict (tabla, id) do update set v = excluded.v, vence = excluded.vence) select id from g`,
      [mio.id, JSON.stringify(mio), mio.rev, pts.map(x => x[0]), pts.map(x => x[1]), pts.map(x => x[2]), b?.rev ?? null])
    if (r.length) { e.base = mio; return true }
    const f = await leeFila(p.id); if (f?.unido) return false
    // Si lo guardado ya alcanzó a la ficha con la que entró, es de ahí de donde parten los cambios de aquí
    if (f) { Object.assign(p, funde(!b || (e.entrada.rev > b.rev && f.rev >= e.entrada.rev) ? e.entrada : b, p, f.datos)); p.rev = Math.max(p.rev, f.rev) + 1; e.dicho = contenido(p) }
    e.base = f?.datos ?? null
  }
  return false
}
/** Guarda si algo cambió. Devuelve si quedó en la base. Si otro equipo guardó antes, se funden los dos cambios en `p`. */
export const guardaPerfil = (p: Perfil): Promise<boolean> => {
  const e = estados.get(p) ?? estados.get(sigue(p, undefined))!, s = contenido(p); if (s !== e.dicho) { p.rev++; e.dicho = s }
  if (!hayBase) { mem.n.set(p.id, ficha(p)); for (const [k, v] of puntosDe(p)) if (v) sumaMem(k, p.id, v); return Promise.resolve(false) }
  return e.cola = e.cola.then(() => escribe(p, e)).catch(() => false)
}
const sumaMem = (k: string, id: string, v: number) => { if (!mem.z.has(k)) mem.z.set(k, new Map()); mem.z.get(k)!.set(id, v) }

// ---------- Rankings
/** Apunta un puntaje en la tabla `k`: el mejor o la suma. `ttl` en segundos; sin él, no vence. */
export const marca = async (k: string, id: string, v: number, modo: 'max' | 'suma', ttl = 0) => {
  if (hayBase) { try { await consulta(`insert into puntos (tabla, id, v, vence) values ($1, $2, $3, case when $4::int > 0 then now() + $4::int * interval '1 second' end) on conflict (tabla, id) do update set v = ${modo === 'max' ? 'greatest(puntos.v, excluded.v)' : 'puntos.v + excluded.v'}, vence = excluded.vence`, [k, id, v, Math.round(ttl)]) } catch {} return }
  const a = mem.z.get(k)?.get(id); sumaMem(k, id, a === undefined ? v : modo === 'max' ? Math.max(a, v) : a + v)
}
const cacheTop = new Map<string, { t: number, l: any[] }>()
/** Los 50 primeros de `k` y el lugar de `id`. `fijo` solo es verdadero si salió de la base. */
export const top = async (k: string, id: string) => {
  let c = cacheTop.get(k), fijo = hayBase, yo: number | null = null
  if (!hayBase) { const l = [...(mem.z.get(k) ?? [])].sort((a, b) => b[1] - a[1]).slice(0, 50).map(([id, v]) => ({ id, v, ...mem.n.get(id) as any })).filter(x => x.nombre && x.v > 0); return { l, yo: l.findIndex(x => x.id === id) + 1 || null, fijo } }
  try {
    if (!c || Date.now() - c.t > 15e3) {
      const f = await consulta(`select x.id, x.v, p.datos->>'nombre' nombre, p.datos->>'avatar' avatar, p.datos->>'marco' marco, (p.datos->>'xp')::float8 xp, (p.datos->>'trofeos')::float8 trofeos from puntos x join perfiles p on p.id = x.id where x.tabla = $1 and x.v > 0 and p.unido is null order by x.v desc, x.id limit 50`, [k])
      c = { t: Date.now(), l: f.map(({ xp, ...x }) => ({ ...x, nivel: nivelDe(xp).nivel })) }; if (cacheTop.size > 200) cacheTop.clear(); cacheTop.set(k, c)
    }
    yo = c.l.findIndex(x => x.id === id) + 1
    if (!yo) yo = +(await consulta(`select 1 + (select count(*) from puntos o where o.tabla = $1 and o.v > m.v) n from puntos m where m.tabla = $1 and m.id = $2 and m.v > 0`, [k, id]))[0]?.n || null
  } catch { fijo = false }
  return { l: c?.l ?? [], yo: yo || null, fijo }
}
/** Puesta al día al entrar: racha diaria, misiones nuevas y semana. */
export const alDia = (p: Perfil) => {
  const d = hoy(), sem = semanaDe(); let bono = 0
  p.items ??= []; p.misiones ??= {}; p.cobradas ??= []; p.diaria ??= ''
  if (p.semana !== sem) { p.semana = sem; p.ptsSemana = 0 }
  if (p.dia !== d) { const ayer = hoy(Date.now() - 86400e3); p.racha = p.dia === ayer ? p.racha + 1 : 1; p.dia = d; p.misiones = {}; p.cobradas = []; bono = 20 + Math.min(7, p.racha) * 15; p.monedas += bono }
  return bono
}
