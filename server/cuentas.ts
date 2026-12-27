import crypto from 'node:crypto'
import { promisify } from 'node:util'
import { limpiaUsuario, malaClave, malUsuario, tot, type Perfil } from '../shared/progreso'
import { guardaPerfil, leeFila, sigue } from './almacen'
import { consulta, hayBase } from './base'
import { junta } from './funde'

/** Cuentas con usuario y contraseña, sin correo. Quien olvida la contraseña entra con el código de recuperación que se le dio al crearla. */
export interface ConCuenta { p: Perfil | null, sala: string, ip: string, manda(m: object): void }
interface Fila { usuario: string, perfil: string, clave: string, recupera: string, hasta: Date | null }
const scrypt = promisify(crypto.scrypt) as (c: string, s: Buffer, n: number, o: crypto.ScryptOptions) => Promise<Buffer>
const COSTO = { N: 16384, r: 8, p: 5 }
const cifra = async (c: string, sal = crypto.randomBytes(16)) => sal.toString('base64url') + '.' + (await scrypt(c.normalize('NFKC'), sal, 32, COSTO)).toString('base64url')
const coincide = async (c: string, g: string) => { const a = Buffer.from(await cifra(c, Buffer.from(g.split('.')[0], 'base64url'))), b = Buffer.from(g); return a.length === b.length && crypto.timingSafeEqual(a, b) }
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const codigoNuevo = () => Array.from({ length: 16 }, (_, i) => (i && i % 4 === 0 ? '-' : '') + LETRAS[crypto.randomInt(LETRAS.length)]).join('')
const huella = (c: string) => crypto.createHash('sha256').update(c.toUpperCase().replace(/[^A-Z0-9]/g, '')).digest('base64url')
const texto = (x: unknown) => typeof x === 'string' ? x.slice(0, 200) : ''
const NADIE = 'AAAAAAAAAAAAAAAAAAAAAA.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'

// Freno por conexión a internet, además del de cada cuenta
const frenos = new Map<string, { n: number, t: number }>()
const frena = (k: string, max: number, ms: number) => { if (frenos.size > 5000) frenos.clear(); const f = frenos.get(k), now = Date.now(); if (!f || now - f.t > ms) { frenos.set(k, { n: 1, t: now }); return false } return ++f.n > max }

export const montaCuentas = <C extends ConCuenta>(o: { /** Cambia a la persona de esta conexión. */ pon: (c: C, p: Perfil | null) => void, perfil: (c: C, extra: object) => void, luego: (c: C, m: any) => Promise<void>, mudaAmigos: (viejo: Perfil, c: C) => Promise<void> }) => {
  const busca = async (u: string) => (await consulta<Fila>('select * from cuentas where usuario = $1', [limpiaUsuario(u)]))[0]
  /** Revisa contraseña o código. Tras 8 fallos seguidos la cuenta espera un minuto. */
  const revisa = async (c: C, u: string, prueba: (f: Fila) => Promise<boolean>) => {
    if (frena('e' + c.ip, 40, 10 * 60e3)) throw 'Demasiados intentos. Espera unos minutos.'
    const f = await busca(u)
    if (f?.hasta && +f.hasta > Date.now()) throw 'Demasiados intentos con esa cuenta. Espera un minuto.'
    if (!await prueba(f ?? { usuario: '', perfil: '', clave: NADIE, recupera: '', hasta: null }) || !f) {
      if (f) await consulta(`update cuentas set fallos = case when fallos >= 7 then 0 else fallos + 1 end, hasta = case when fallos >= 7 then now() + interval '1 minute' end where usuario = $1`, [f.usuario])
      return null
    }
    await consulta('update cuentas set fallos = 0, hasta = null where usuario = $1 and (fallos > 0 or hasta is not null)', [f.usuario]); return f
  }
  const cargaDe = async (f: Fila) => { const r = await leeFila(f.perfil); if (!r || r.unido) throw new Error('cuenta sin perfil'); return sigue(r.datos, r.datos) }
  const hechas: Record<string, (c: C, m: any) => Promise<void>> = {
    async crea(c, m) {
      const p = c.p, u = limpiaUsuario(m.u), k = texto(m.c); if (!p) return; if (p.cta) throw 'Ya tienes cuenta'
      const mal = malUsuario(u) || malaClave(k, u); if (mal) throw mal
      if (frena('c' + c.ip, 12, 3600e3)) throw 'Se crearon muchas cuentas desde esta conexión. Intenta más tarde.'
      if (await busca(u)) throw 'Ese usuario ya está ocupado. Prueba con otro.'
      const codigo = codigoNuevo(), clave = await cifra(k)
      p.cta = u; p.ses = 1
      let ok = false
      try { ok = await guardaPerfil(p) && (await consulta('insert into cuentas (usuario, perfil, clave, recupera) values ($1, $2, $3, $4) on conflict do nothing returning usuario', [u, p.id, clave, huella(codigo)])).length > 0 }
      finally { if (!ok) { delete p.cta; delete p.ses; await guardaPerfil(p) } }
      if (!ok) throw 'Ese usuario ya está ocupado. Prueba con otro.'
      o.pon(c, p); o.perfil(c, { cta: 'creada', codigo })
    },
    async entra(c, m) {
      if (c.sala) throw 'Sal de la sala antes de cambiar de cuenta'
      const f = await revisa(c, texto(m.u), f => coincide(texto(m.c), f.clave)); if (!f) throw 'El usuario o la contraseña no coinciden'
      let p = await cargaDe(f); const viejo = c.p; let sumado = false
      if (viejo && viejo.id === p.id) { o.pon(c, p); return o.perfil(c, { cta: 'entro' }) }
      if (m.junta && viejo && !viejo.cta && tot(viejo, 'j') > 0) {
        // Primero se da de baja lo suelto: así no se puede sumar dos veces
        const r = await consulta('insert into perfiles (id, datos, rev, unido) values ($1, $2, $3, $4) on conflict (id) do update set unido = excluded.unido where perfiles.unido is null returning id', [viejo.id, JSON.stringify(viejo), viejo.rev, p.id])
        if (r.length) { await consulta('delete from puntos where id = $1', [viejo.id]); Object.assign(p, junta(p, viejo)); await guardaPerfil(p); sumado = true }
      }
      o.pon(c, p); o.perfil(c, { cta: 'entro', sumado }); if (sumado) await o.mudaAmigos(viejo!, c); await o.luego(c, m)
    },
    async recupera(c, m) {
      if (c.sala) throw 'Sal de la sala antes de cambiar de cuenta'
      const u = limpiaUsuario(m.u), k = texto(m.c), mal = malaClave(k, u); if (mal) throw mal
      const h = huella(texto(m.k)), f = await revisa(c, u, async f => f.recupera === h); if (!f) throw 'El usuario o el código no coinciden'
      const codigo = codigoNuevo(); await consulta('update cuentas set clave = $2, recupera = $3 where usuario = $1', [f.usuario, await cifra(k), huella(codigo)])
      const p = await cargaDe(f); p.ses = (p.ses ?? 0) + 1; await guardaPerfil(p); o.pon(c, p); o.perfil(c, { cta: 'recuperada', codigo }); await o.luego(c, m)
    },
    async clave(c, m) {
      const p = c.p; if (!p?.cta) return; const k = texto(m.c), mal = malaClave(k, p.cta); if (mal) throw mal
      const f = await revisa(c, p.cta, f => coincide(texto(m.c0), f.clave)); if (!f) throw 'La contraseña actual no es esa'
      const codigo = codigoNuevo(); await consulta('update cuentas set clave = $2, recupera = $3 where usuario = $1', [f.usuario, await cifra(k), huella(codigo)])
      p.ses = (p.ses ?? 0) + 1; await guardaPerfil(p); o.pon(c, p); o.perfil(c, { cta: 'cambiada', codigo })
    },
    async borra(c, m) {
      const p = c.p; if (!p?.cta) return; if (c.sala) throw 'Sal de la sala antes de borrar tu cuenta'
      const f = await revisa(c, p.cta, f => coincide(texto(m.c), f.clave)); if (!f) throw 'La contraseña no es esa'
      await consulta(`with a as (delete from cuentas where usuario = $1), b as (delete from puntos where id = $2) update perfiles set datos = '{}', unido = 'borrada' where id = $2`, [f.usuario, p.id])
      o.pon(c, null); c.manda({ t: 'quien', cuentas: true, fuera: 'borrada' })
    },
  }
  return async (c: C, m: any) => {
    const f = hechas[String(m.t).slice(4)]; if (!f) return
    if (!hayBase) return c.manda({ t: 'cta-mal', m: 'Las cuentas todavía no están disponibles' })
    try { await f(c, m) } catch (e) { if (typeof e !== 'string') console.error('cuentas', m.t, (e as Error).message); c.manda({ t: 'cta-mal', m: typeof e === 'string' ? e : 'No pudimos llegar a la base de datos. Intenta de nuevo en un momento.' }) }
  }
}
