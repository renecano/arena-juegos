import Redis from 'ioredis'
import crypto from 'node:crypto'
import { GRATIS } from '../shared/catalog'
import { hoy, semanaDe, nivelDe, type Perfil } from '../shared/progreso'

const URL_R = process.env.REDIS_URL || process.env.KV_URL || process.env.UPSTASH_REDIS_URL || ''
const abre = () => { const r = new Redis(URL_R, { maxRetriesPerRequest: 2, enableReadyCheck: false, connectTimeout: 6000, ...(URL_R.startsWith('rediss') ? { tls: {} } : {}) }); r.on('error', e => console.error('redis', e.message)); return r }
export const redis = URL_R ? abre() : null
export const redisSub = URL_R ? abre() : null
export const INST = crypto.randomBytes(6).toString('hex')

// La ficha firmada viaja con el jugador: si no hay base de datos, su progreso sobrevive igual y no se puede falsificar.
const SECRETO = process.env.SECRETO_FICHA || 'solo-para-desarrollo'
const firma = (s: string) => crypto.createHmac('sha256', SECRETO).update(s).digest('base64url')
export const sella = (p: Perfil) => { const b = Buffer.from(JSON.stringify(p)).toString('base64url'); return b + '.' + firma(b) }
export const abreFicha = (t: string): Perfil | null => {
  const [b, f] = String(t).split('.'); if (!b || !f) return null
  const e = Buffer.from(firma(b)), g = Buffer.from(f); if (e.length !== g.length || !crypto.timingSafeEqual(e, g)) return null
  try { return JSON.parse(Buffer.from(b, 'base64url').toString()) } catch { return null }
}
export const limpiaNombre = (s: unknown) => String(s ?? '').replace(/[\p{C}<>]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 16)
export const nuevoPerfil = (nombre: string): Perfil => ({ id: crypto.randomBytes(9).toString('base64url'), nombre: limpiaNombre(nombre) || 'Invitado', avatar: 'a_zorro', marco: 'm_liso', xp: 0, monedas: 200, trofeos: 0, maxTrofeos: 0, items: [], equipo: { ejercito: 'reino', piloto: 'caballero', kart: 'k_rojo' }, stats: {}, logros: [], dia: '', racha: 0, misiones: {}, cobradas: [], semana: '', ptsSemana: 0, diaria: '', rev: 0 })
export const tiene = (p: Perfil, id: string) => GRATIS.includes(id) || p.items.includes(id)

const mem = { perfil: new Map<string, Perfil>(), z: new Map<string, Map<string, number>>(), n: new Map<string, object>() }
export const leePerfil = async (id: string): Promise<Perfil | null> => {
  if (redis) try { const s = await redis.get('p:' + id); return s ? JSON.parse(s) : null } catch { return null }
  return mem.perfil.get(id) ?? null
}
const ficha = (p: Perfil) => ({ nombre: p.nombre, avatar: p.avatar, marco: p.marco, nivel: nivelDe(p.xp).nivel, trofeos: p.trofeos })
export const guardaPerfil = async (p: Perfil) => {
  p.rev++
  const s = 'sem:' + p.semana
  if (redis) { try { const m = redis.pipeline().set('p:' + p.id, JSON.stringify(p)).hset('rk:n', p.id, JSON.stringify(ficha(p))).zadd('rk:liga', p.trofeos, p.id); if (p.ptsSemana) m.zadd('rk:' + s, p.ptsSemana, p.id).expire('rk:' + s, 86400 * 15); await m.exec() } catch (e) { console.error('guardar', (e as Error).message) } }
  else { mem.perfil.set(p.id, p); mem.n.set(p.id, ficha(p)); sumaMem('liga', p.id, p.trofeos); if (p.ptsSemana) sumaMem(s, p.id, p.ptsSemana) }
}
const sumaMem = (k: string, id: string, v: number) => { if (!mem.z.has(k)) mem.z.set(k, new Map()); mem.z.get(k)!.set(id, v) }
export const marca = async (k: string, id: string, v: number, modo: 'max' | 'suma', ttl = 0) => {
  if (redis) { try { const m = redis.pipeline(); modo === 'max' ? m.zadd('rk:' + k, 'GT', v, id) : m.zincrby('rk:' + k, v, id); if (ttl) m.expire('rk:' + k, ttl); await m.exec() } catch {} return }
  const a = mem.z.get(k)?.get(id) ?? 0; sumaMem(k, id, modo === 'max' ? Math.max(a, v) : a + v)
}
const cacheTop = new Map<string, { t: number, l: any[] }>()
export const top = async (k: string, id: string) => {
  let c = cacheTop.get(k)
  if (!c || Date.now() - c.t > (redis ? 15e3 : 800)) {
    let pares: [string, number][] = [], fichas: any[] = []
    if (redis) { try { const r = await redis.zrevrange('rk:' + k, 0, 49, 'WITHSCORES'); for (let i = 0; i < r.length; i += 2) pares.push([r[i], +r[i + 1]]); if (pares.length) fichas = (await redis.hmget('rk:n', ...pares.map(p => p[0]))).map(x => x ? JSON.parse(x) : null) } catch {} }
    else { pares = [...(mem.z.get(k) ?? [])].sort((a, b) => b[1] - a[1]).slice(0, 50); fichas = pares.map(p => mem.n.get(p[0])) }
    c = { t: Date.now(), l: pares.map((p, i) => ({ id: p[0], v: p[1], ...fichas[i] })).filter(x => x.nombre && x.v > 0) }; cacheTop.set(k, c)
  }
  let yo: number | null = c.l.findIndex(x => x.id === id) + 1
  if (!yo && redis) try { const r = await redis.zrevrank('rk:' + k, id); yo = r === null ? null : r + 1 } catch { yo = null }
  return { l: c.l, yo: yo || null, fijo: !!redis }
}
/** Puesta al día al entrar: racha diaria, misiones nuevas y semana. */
export const alDia = (p: Perfil) => {
  const d = hoy(), sem = semanaDe(); let bono = 0
  p.items ??= []; p.misiones ??= {}; p.cobradas ??= []; p.diaria ??= ''
  if (p.semana !== sem) { p.semana = sem; p.ptsSemana = 0 }
  if (p.dia !== d) { const ayer = hoy(Date.now() - 86400e3); p.racha = p.dia === ayer ? p.racha + 1 : 1; p.dia = d; p.misiones = {}; p.cobradas = []; bono = 20 + Math.min(7, p.racha) * 15; p.monedas += bono }
  return bono
}
