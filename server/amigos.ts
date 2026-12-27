import crypto from 'node:crypto'
import { nivelDe, MAX_AMIGOS, type Amigo, type Perfil } from '../shared/progreso'
import { INST, firma } from './almacen'
import { lee, pon } from './kv'

/** Amigos, invitaciones y mensajes privados.
 *  - La lista vive en la ficha firmada de cada quien, como el resto de su progreso.
 *  - `u:<id>` es la presencia: solo la escribe el servidor donde está conectada esa persona.
 *  - `b:<id>` es su buzón: ahí se deja lo que le mandan si está en otra copia del servidor o no está. */
interface SalaDe { cod: string, juego: string, estado: string, publica: boolean, solo: boolean, n: number, max: number, noche?: boolean }
interface Presencia { t: number, on: boolean, inst: string, c: Amigo, sala: SalaDe | null }
interface Correo { id: string, t: number, k: 'pide' | 'acepta' | 'alta' | 'baja' | 'inv' | 'dm', de: Amigo, m?: string, cod?: string, juego?: string, noche?: boolean }
export interface ConAmigos { pid: string, p: Perfil | null, am: EstadoAm, manda(m: object): void }
export interface EstadoAm { ve: boolean, va: boolean, tBuz: number, tPres: number, firmaPres: string, ult: string, tDm: number, invs: Map<string, number>, pedidos: number, espera: number }
export const nuevoAm = (): EstadoAm => ({ ve: false, va: false, tBuz: 0, tPres: 0, firmaPres: '', ult: '', tDm: 0, invs: new Map(), pedidos: 0, espera: 0 })

const VIDA_INV = 10 * 60e3, VIDA_BUZON = 7 * 86400, SIN_SENAL = 150e3
const idNuevo = () => crypto.randomBytes(5).toString('base64url')
const carta = (p: Perfil): Amigo => ({ id: p.id, nombre: p.nombre, avatar: p.avatar, marco: p.marco, nivel: nivelDe(p.xp).nivel, trofeos: p.trofeos })
const quita = (l: Amigo[] | undefined, id: string) => (l ?? []).filter(a => a.id !== id)

// ---------- Enlace de amistad: va firmado, así que tenerlo prueba que su dueño lo repartió
const enlaceDe = (p: Perfil) => { const b = Buffer.from(JSON.stringify([p.id, p.nombre, p.avatar, p.marco])).toString('base64url'); return b + '.' + firma('amigo:' + b).slice(0, 16) }
const abreEnlace = (t: string): Amigo | null => {
  const [b, f] = t.split('.'); if (!b || f?.length !== 16) return null
  const e = Buffer.from(firma('amigo:' + b).slice(0, 16)), g = Buffer.from(f); if (e.length !== g.length || !crypto.timingSafeEqual(e, g)) return null
  try { const [id, nombre, avatar, marco] = JSON.parse(Buffer.from(b, 'base64url').toString()); return { id, nombre, avatar, marco, nivel: 0, trofeos: 0 } } catch { return null }
}

export const montaAmigos = (o: { porPid: Map<string, ConAmigos>, salaDe: (c: any) => Promise<SalaDe | null>, enSuSala: (c: any, id: string) => Omit<Amigo, 'id'> | null, guarda: (c: any) => Promise<void> }) => {
  const visto = new Map<string, { t: number, d: Presencia | null }>()

  // ---------- Buzón
  const colas = new Map<string, Promise<void>>()
  const deja = (a: string, m: Correo) => {
    const mete = async () => { const l = ((await lee<Correo[]>('b:' + a)) ?? []).filter(x => x.id !== m.id && Date.now() - x.t < (x.k === 'inv' ? VIDA_INV : VIDA_BUZON * 1e3)); l.push(m); await pon('b:' + a, l.slice(-60), VIDA_BUZON) }
    const q = (colas.get(a) ?? Promise.resolve()).then(mete).catch(() => {}); colas.set(a, q); q.then(() => { if (colas.get(a) === q) colas.delete(a) })
    // Dos servidores pueden escribir a la vez y uno pisar al otro: se revisa que lo nuestro siga ahí
    const revisa = (quedan: number) => setTimeout(async () => { const l = await lee<Correo[]>('b:' + a); if (quedan && !l?.some(x => x.id === m.id)) { await mete(); revisa(quedan - 1) } }, 1500 + Math.random() * 800)
    revisa(2); return q
  }
  const manda = async (a: string, k: Correo['k'], p: Perfil, x: Partial<Correo> = {}) => {
    const m: Correo = { id: idNuevo(), t: Date.now(), k, de: carta(p), ...x }, c = o.porPid.get(a)
    if (c?.p) { if (recibe(c, m)) await o.guarda(c); lista(c) } else await deja(a, m)
    return m
  }
  const suma = (p: Perfil, a: Amigo) => { p.amigos = [...quita(p.amigos, a.id), a].slice(-MAX_AMIGOS); p.solic = quita(p.solic, a.id); p.pedidas = (p.pedidas ?? []).filter(x => x !== a.id); p.fuera = (p.fuera ?? []).filter(x => x !== a.id) }
  /** Procesa algo que llegó. Devuelve si cambió la ficha. */
  const recibe = (c: ConAmigos, m: Correo): boolean => {
    const p = c.p!, de = m.de, amigo = (p.amigos ?? []).some(a => a.id === de.id), fuera = (p.fuera ?? []).includes(de.id)
    if (de.id === p.id) return false
    const solicita = () => { if ((p.solic ?? []).some(a => a.id === de.id)) return false; p.solic = [...(p.solic ?? []), de].slice(-20); c.manda({ t: 'amigo', k: 'pide', de }); return true }
    switch (m.k) {
      case 'pide':
        if (amigo) { manda(de.id, 'acepta', p); return false }
        if (fuera) return false
        if ((p.pedidas ?? []).includes(de.id)) { suma(p, de); manda(de.id, 'acepta', p); c.manda({ t: 'amigo', k: 'nuevo', de }); return true }
        return solicita()
      case 'alta': case 'acepta':
        if (amigo) return false
        if (fuera) return m.k === 'alta' ? solicita() : (manda(de.id, 'baja', p), false)
        if ((p.amigos ?? []).length >= MAX_AMIGOS) return solicita()
        suma(p, de); c.manda({ t: 'amigo', k: 'nuevo', de }); return true
      case 'baja': if (!amigo && !(p.pedidas ?? []).includes(de.id)) return false; p.amigos = quita(p.amigos, de.id); p.pedidas = (p.pedidas ?? []).filter(x => x !== de.id); return true
      case 'inv': case 'dm': {
        // Solo puede escribir quien nos tiene de amigo, y eso exigió nuestro sí. Si no está en la lista es que se perdió el aviso, o que lo quitamos
        if (!amigo && (fuera || (p.amigos ?? []).length >= MAX_AMIGOS)) { manda(de.id, 'baja', p); return false }
        if (!amigo) suma(p, de)
        if (m.k === 'dm') c.manda({ t: 'dm', con: de.id, id: m.id, m: m.m, h: m.t, de })
        else if (Date.now() - m.t < VIDA_INV) c.manda({ t: 'invita', id: m.id, de, cod: m.cod, juego: m.juego, noche: m.noche, h: m.t })
        return !amigo
      }
    }
  }
  const buzon = async (c: ConAmigos) => {
    const l = await lee<Correo[]>('b:' + c.pid); if (!l || !c.p) return
    const ya = new Set(c.p.buz ?? []), nuevos = l.filter(m => !ya.has(m.id)); if (!nuevos.length && ya.size <= l.length) return
    c.p.buz = l.map(m => m.id); for (const m of nuevos) recibe(c, m); await o.guarda(c)
  }

  // ---------- Presencia
  const viva = (d?: Presencia | null) => !!d?.on && Date.now() - d.t < SIN_SENAL
  const presencia = async (c: ConAmigos) => {
    const p = c.p!, sala = await o.salaDe(c), f = JSON.stringify([sala, p.nombre, p.avatar, p.marco, nivelDe(p.xp).nivel])
    if (!p.amigos?.length || (f === c.am.firmaPres && Date.now() - c.am.tPres < 60e3)) return
    c.am.firmaPres = f; c.am.tPres = Date.now(); await pon('u:' + p.id, { t: Date.now(), on: true, inst: INST, c: carta(p), sala } satisfies Presencia, 30 * 86400)
  }
  const cierra = (c: ConAmigos) => {
    const p = c.p; if (!p?.amigos?.length) return
    // Al renovar la conexión el navegador puede caer en otro servidor: si ya está allá, no se le marca como desconectado
    setTimeout(async () => { if (o.porPid.has(p.id)) return; const d = await lee<Presencia>('u:' + p.id); if (d && d.inst !== INST && viva(d)) return; await pon('u:' + p.id, { t: Date.now(), on: false, inst: INST, c: carta(p), sala: null } satisfies Presencia, 30 * 86400) }, 2500)
  }
  /** Lista de amigos tal como la ve el cliente; solo se manda si cambió algo. */
  const lista = async (c: ConAmigos, forzar = false) => {
    const p = c.p; if (!p) return
    const l = await Promise.all((p.amigos ?? []).map(async a => {
      const x = o.porPid.get(a.id), v = visto.get(a.id)?.d, on = !!x?.p || viva(v), s = x?.p ? await o.salaDe(x) : on ? v!.sala : null
      return { ...(x?.p ? carta(x.p) : v?.c ?? a), on, sala: s && { juego: s.juego, estado: s.estado, cod: s.publica ? s.cod : '', hay: s.n < s.max, noche: s.noche } }
    }))
    const m = { t: 'amigos', l, solic: p.solic ?? [], pedidas: p.pedidas ?? [], enlace: enlaceDe(p) }, s = JSON.stringify(m)
    if (forzar || s !== c.am.ult) { c.am.ult = s; c.manda(m) }
  }
  const mira = async (c: ConAmigos, prisa = false) => {
    const now = Date.now(), p = c.p!; let cambio = false
    await Promise.all((p.amigos ?? []).map(async a => {
      if (o.porPid.get(a.id)?.p) return
      const v = visto.get(a.id), espera = prisa ? 3e3 : !c.am.ve ? 90e3 : viva(v?.d) ? 12e3 : 25e3; if (v && now - v.t < espera) return
      const e = { t: now, d: v?.d ?? null }; visto.set(a.id, e); e.d = await lee<Presencia>('u:' + a.id)
    }))
    for (const a of p.amigos ?? []) { const x = o.porPid.get(a.id)?.p, n = x ? carta(x) : visto.get(a.id)?.d?.c; if (n && (n.nombre !== a.nombre || n.avatar !== a.avatar || n.marco !== a.marco)) { Object.assign(a, n); cambio = true } }
    if (cambio) await o.guarda(c)
  }
  /** Un paso del reloj por persona: buzón, presencia propia y la de sus amigos, cada cosa a su ritmo para no gastar la cuota gratuita. */
  const paso = async (c: ConAmigos, prisa = false) => {
    if (!c.p || c.am.va) return; c.am.va = true
    try {
      const now = Date.now(), am = c.p.amigos ?? [], fuera = am.filter(a => !o.porPid.get(a.id)?.p), cerca = fuera.some(a => viva(visto.get(a.id)?.d))
      if (prisa || now - c.am.tBuz > (now < c.am.espera ? 3e3 : cerca || (c.am.ve && am.length) ? 5e3 : am.length ? 12e3 : 30e3)) { c.am.tBuz = now; await buzon(c) }
      if (!c.p) return
      await presencia(c); await mira(c, prisa); await lista(c)
    } catch (e) { console.error('amigos', e) } finally { c.am.va = false }
  }

  // ---------- Lo que pide el cliente
  const pide = async (c: ConAmigos, m: any) => {
    const p = c.p!, id = String(m.id ?? '').slice(0, 24), es = (p.amigos ?? []).some(a => a.id === id), lleno = (p.amigos ?? []).length >= MAX_AMIGOS, mal = (x: string) => c.manda({ t: 'aviso', m: x })
    const listo = async () => { await o.guarda(c); await lista(c) }, alta = async (a: Amigo, k: 'alta' | 'acepta') => { suma(p, a); c.am.espera = Date.now() + 30e3; await listo(); await manda(a.id, k, p); c.manda({ t: 'amigo', k: 'nuevo', de: a }); paso(c, true) }
    switch (m.t) {
      case 'am-ve': c.am.ve = !!m.ve; if (c.am.ve) { await lista(c, true); paso(c) } return
      case 'am-espera': c.am.espera = Date.now() + 4 * 60e3; return // acaba de repartir su enlace: se revisa el buzón más seguido un rato
      case 'am-enlace': {
        const a = abreEnlace(String(m.k ?? '').slice(0, 400)); if (!a) return mal('Ese enlace de amistad no está completo')
        if (a.id === p.id) return mal('Ese enlace es el tuyo: mándaselo a alguien más')
        if ((p.amigos ?? []).some(x => x.id === a.id)) return c.manda({ t: 'amigo', k: 'ya', de: a })
        return lleno ? mal(`Tu lista ya tiene ${MAX_AMIGOS} amigos`) : alta(a, 'alta')
      }
      case 'am-pide': {
        if (!id || id === p.id || es) return
        const s = (p.solic ?? []).find(a => a.id === id); if (lleno) return mal(`Tu lista ya tiene ${MAX_AMIGOS} amigos`)
        if (s) return alta(s, 'acepta')
        const x = o.enSuSala(c, id); if (!x || (p.pedidas ?? []).includes(id)) return // solo a gente con la que compartes sala
        if (++c.am.pedidos > 30) return
        p.pedidas = [...(p.pedidas ?? []), id].slice(-30); p.fuera = (p.fuera ?? []).filter(f => f !== id); c.am.espera = Date.now() + 60e3; await listo(); await manda(id, 'pide', p); return
      }
      case 'am-si': { const s = (p.solic ?? []).find(a => a.id === id); return s ? lleno ? mal(`Tu lista ya tiene ${MAX_AMIGOS} amigos`) : alta(s, 'acepta') : undefined }
      case 'am-no': p.solic = quita(p.solic, id); p.fuera = [...(p.fuera ?? []).filter(x => x !== id), id].slice(-60); return listo()
      case 'am-quita': if (!es) return; p.amigos = quita(p.amigos, id); p.fuera = [...(p.fuera ?? []).filter(x => x !== id), id].slice(-60); await listo(); await manda(id, 'baja', p); return
      case 'am-invita': {
        if (!es) return; const s = await o.salaDe(c); if (!s || s.solo) return
        const k = id + s.cod; if (Date.now() - (c.am.invs.get(k) ?? 0) < 8e3) return; if (c.am.invs.size > 200) c.am.invs.clear(); c.am.invs.set(k, Date.now())
        await manda(id, 'inv', p, { cod: s.cod, juego: s.juego, noche: s.noche || undefined }); return c.manda({ t: 'invitado', id })
      }
      case 'am-dm': {
        const x = String(m.m ?? '').replace(/\p{C}/gu, '').trim().slice(0, 300); if (!es || !x || Date.now() - c.am.tDm < 400) return; c.am.tDm = Date.now()
        const r = await manda(id, 'dm', p, { m: x }); return c.manda({ t: 'dm', con: id, id: r.id, m: x, h: r.t, mio: true })
      }
    }
  }
  /** Al sumar a una cuenta lo jugado sin ella, sus amigos cambian a la persona vieja por la nueva. */
  const muda = async (viejo: Perfil, c: ConAmigos) => { for (const a of viejo.amigos ?? []) if (a.id !== c.pid) { await manda(a.id, 'baja', viejo); await manda(a.id, 'alta', c.p!) } }
  return { paso, pide, cierra, muda }
}
