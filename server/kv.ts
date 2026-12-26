import { AsyncLocalStorage } from 'node:async_hooks'
import { getCache } from '@vercel/functions'
import { redis } from './almacen'

/** Apuntes compartidos entre las copias del servidor. Con Redis van ahí; si no, en el Runtime Cache de Vercel, que es gratis
 *  pero puede olvidar cosas: sirve para avisos y presencia, nunca para lo único que no se puede perder. */
const cache = getCache({ namespace: 'zf' })
// El caché solo se puede usar dentro del contexto de una petición, y nosotros leemos desde relojes: se guarda el de la última conexión.
let dentro = AsyncLocalStorage.snapshot()
export const recuerdaContexto = () => { dentro = AsyncLocalStorage.snapshot() }
export const lee = async <T>(k: string): Promise<T | null> => {
  try { if (redis) { const s = await redis.get('zf:' + k); return s ? JSON.parse(s) : null } return (await dentro(() => cache.get(k)) ?? null) as T | null } catch (e) { console.error('kv lee', (e as Error).message); return null }
}
export const pon = async (k: string, v: object, ttl: number) => {
  try { if (redis) await redis.set('zf:' + k, JSON.stringify(v), 'EX', ttl); else await dentro(() => cache.set(k, v, { ttl, name: k.slice(0, 1) })) } catch (e) { console.error('kv pon', (e as Error).message) }
}
export const donde = () => redis ? 'redis' : dentro(() => (globalThis as any)[Symbol.for('@vercel/request-context')]?.get?.()?.cache) || process.env.RUNTIME_CACHE_ENDPOINT ? 'vercel' : 'memoria'
