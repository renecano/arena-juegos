import http from 'node:http'
import { WebSocketServer, type WebSocket } from 'ws'
import { CATALOGO, JUEGOS, REACCIONES, type JuegoId } from '../shared/catalog'
import { nivelDe, ligaDe, misionesDe, hoy, LOGROS, TOPE_BOTS, xpDeNivel, type Perfil } from '../shared/progreso'
import { redis, redisSub, INST, abreFicha, sella, nuevoPerfil, limpiaNombre, leeFila, sigue, guardaPerfil, alDia, marca, top, tiene } from './almacen'
import { CARTA, PRECIO_CARTA, barajaValida, cartaPremio, tieneCarta } from '../shared/cartas'
import { HALLAZGOS, RAREZA } from '../shared/abismo'
import { montaAmigos, nuevoAm, type EstadoAm } from './amigos'
import { hayBase } from './base'
import { montaCuentas } from './cuentas'
import { abreReto, cierraMes, cierraReto, mesViejo, sumaTemp } from './reto'
import { mesDe, retoDe } from '../shared/reto'
import { recuerdaContexto, donde, lee, pon } from './kv'
import { limpiaLista, sorteo, nuevaNoche, premioNoche, cupoNoche, MIN_RONDAS, DESCANSO, type Corona } from '../shared/noche'
import { apuntaSalud, leeSalud } from './salud'
import { Sala, ponGrupo, type Con, type Meta, type Premio } from './salas'

const salas = new Map<string, Sala>()
interface Cli extends Con { ws: WebSocket, p: Perfil | null, sala: string, lejana: string, lobby: boolean, ficha: number, tChat: number, tReac: number, tVa: number, viva: boolean, am: EstadoAm, ip: string, ses: number }
const clis = new Set<Cli>()
const porPid = new Map<string, Cli>()
const crudo = (c: Cli, s: string) => { if (c.ws.readyState === 1) c.ws.send(s) }

// ---------- Puente entre instancias: solo se usa si una sala vive en otro servidor
const pubInst = (inst: string, m: object) => redis?.publish('i:' + inst, JSON.stringify(m)).catch(() => {})
ponGrupo((l, m) => {
  if (l[0].inst !== INST) { pubInst(l[0].inst, { k: 'out', pids: l.map(c => c.pid), m }); return }
  const s = JSON.stringify(m); for (const c of l) crudo(c as Cli, s)
})
const lejana = (pid: string, inst: string): Con => ({ pid, inst, manda: m => pubInst(inst, { k: 'out', pids: [pid], m }) })
if (redisSub) {
  redisSub.subscribe('i:' + INST).catch(() => {})
  redisSub.on('message', (_c, txt) => {
    const d = JSON.parse(txt)
    if (d.k === 'out') for (const pid of d.pids) { const c = porPid.get(pid); if (!c) continue; if (d.m.t === '_premio') premia(c, d.m.d); else if (d.m.t === '_corona') corona(c, d.m.d); else { if (d.m.t === 'sala') c.lejana = d.de ?? c.lejana; crudo(c, JSON.stringify(d.m)) } }
    else if (d.k === 'in') { const s = salas.get(d.cod); if (s) enSala(s, lejana(d.pid, d.inst), d.f, d.m); else pubInst(d.inst, { k: 'out', pids: [d.pid], m: { t: 'nosala' } }) }
    else if (d.k === 'adopta') { const s = Sala.importa(d.s); salas.set(s.cod, s); for (const pid of d.pids) { const c = porPid.get(pid); if (c) { c.lejana = ''; c.sala = s.cod; s.entra(c, asiento(c.p!), d.esp.includes(pid)) } } publica() }
  })
}
let tPub = 0
const publica = (forzar = false) => {
  if (!redis || (!forzar && Date.now() - tPub < 12e3)) return; tPub = Date.now()
  if (!salas.size) return
  const m = redis.pipeline(); m.hset('lobby', INST, JSON.stringify({ t: Date.now(), on: clis.size, l: [...salas.values()].filter(s => s.publica && s.cons.size).map(s => s.meta()) }))
  for (const s of salas.values()) if (s.cons.size) m.set('s:' + s.cod, JSON.stringify({ inst: INST, t: Date.now(), d: s.exporta() }), 'EX', 120)
  m.exec().catch(() => {})
}
let lobbyCache = { t: 0, l: [] as Meta[], on: 0 }
const lobby = async () => {
  const mias = [...salas.values()].filter(s => s.publica && s.cons.size).map(s => s.meta())
  if (redis && Date.now() - lobbyCache.t > 6000) {
    lobbyCache.t = Date.now(); let l: Meta[] = [], on = 0
    try { const h = await redis.hgetall('lobby'); for (const [i, v] of Object.entries(h)) { const d = JSON.parse(v); if (Date.now() - d.t > 40e3) { redis.hdel('lobby', i).catch(() => {}); continue } if (i !== INST) { l.push(...d.l); on += d.on } } } catch {}
    lobbyCache.l = l; lobbyCache.on = on
  }
  return { t: 'lobby', on: clis.size + lobbyCache.on, l: [...mias, ...lobbyCache.l] }
}

// ---------- Perfil
const asiento = (p: Perfil) => ({ pid: p.id, nombre: p.nombre, avatar: p.avatar, marco: p.marco, nivel: nivelDe(p.xp).nivel, trofeos: p.trofeos, eq: p.equipo, mazo: barajaValida(p.cartas, p.mazo) ? p.mazo : undefined })
/** Si la contraseña cambió desde otro equipo, esta sesión ya no vale: no se le da una ficha nueva. */
const vigente = (c: Cli) => { if (!c.p || (c.p.ses ?? 0) === c.ses) return !!c.p; if (c.sala) fuera(c, false); ponPerfil(c, null); c.manda({ t: 'quien', cuentas: hayBase, fuera: 'sesion' }); return false }
const mandaPerfil = (c: Cli, extra: object = {}) => { if (vigente(c)) c.manda({ t: 'perfil', p: c.p, ficha: sella(c.p!), cuentas: hayBase, ...extra }) }
const ponPerfil = (c: Cli, p: Perfil | null) => {
  if (c.p && c.p.id !== p?.id) { if (porPid.get(c.pid) === c) porPid.delete(c.pid); amigos.cierra(c); c.am = nuevoAm() }
  if (p) { const otra = porPid.get(p.id); if (otra && otra !== c) { otra.manda({ t: 'otra' }); otra.p = null; setTimeout(() => otra.ws.close(4001), 100) } porPid.set(p.id, c) }
  c.p = p; c.pid = p?.id ?? ''; c.ses = p?.ses ?? 0
}
const premia = (c: Cli, d: Premio) => {
  const p = c.p; if (!p) return
  if (mesViejo(p)) { cierraMes(p).then(cierre => { if (cierre) c.manda({ t: 'temporada', cierre }); premia(c, d) }); return } // la partida terminó ya en el mes nuevo
  alDia(p); const n0 = nivelDe(p.xp).nivel, l0 = ligaDe(p.trofeos), st = p.stats[d.juego] ??= { j: 0, g: 0, mejor: 0 }
  if (!d.abandono) st.j++; if (d.gano) st.g++
  const record = (d.mejor ?? 0) > st.mejor; if (record) st.mejor = d.mejor!
  // Trofeos
  let tr = 0
  if (d.humanos >= 2) { tr = d.empate ? 5 : Math.round(30 - 48 * (d.pos - 1) / Math.max(1, d.n - 1)); if (tr < 0) tr = Math.round(tr * l0.pierde); else if (!d.publica) tr = Math.ceil(tr * .6) }
  else if (d.gano && p.trofeos < TOPE_BOTS) tr = d.solo ? 6 : [0, 6, 10, 16][d.bot]
  tr = Math.max(-p.trofeos, tr); if (d.humanos < 2) tr = Math.min(tr, TOPE_BOTS - p.trofeos); p.trofeos += tr; p.maxTrofeos = Math.max(p.maxTrofeos, p.trofeos)
  // Experiencia y monedas
  const desempeno = d.solo ? (d.gano ? 1 : .4) : 1 - (d.pos - 1) / Math.max(1, d.n), k = d.humanos >= 2 ? 1.5 : 1
  let xp = d.abandono ? 0 : Math.round((20 + 40 * desempeno + (d.gano ? 20 : 0)) * k), mo = d.abandono ? 0 : Math.round((8 + 18 * desempeno + (d.gano ? 14 : 0)) * k)
  // Misiones
  const cumplidas: string[] = []
  if (!d.abandono) for (const m of misionesDe(p.dia)) {
    if (m.juego && m.juego !== d.juego) continue
    const a = p.misiones[m.id] ?? 0; let v = a
    if (m.tipo === 'juega') v++; else if (m.tipo === 'gana') v += +d.gano; else if (m.tipo === 'gente') v += +(d.humanos >= 2)
    else { const k2 = 'x_' + d.juego; if (!p.misiones[k2]) { p.misiones[k2] = 1; v++ } }
    p.misiones[m.id] = Math.min(m.meta, v)
    if (p.misiones[m.id] >= m.meta && !p.cobradas.includes(m.id)) { p.cobradas.push(m.id); xp += m.xp; mo += m.monedas; cumplidas.push(m.texto) }
  }
  // Metas y hallazgos conseguidos dentro de la partida
  const nuevos: string[] = []; if (d.extra) { mo += d.extra.mo; for (const id of d.extra.via) { const x = HALLAZGOS.find(q => q.id === id); if (x && !(p.bit ??= []).includes(id)) { p.bit.push(id); mo += RAREZA[x.r].mo; nuevos.push(id) } } }
  const carta = d.juego === 'cartas' && d.gano && !d.abandono ? cartaPremio(p.cartas) : ''; if (carta) (p.cartas ??= []).push(carta)
  const reto = cierraReto(p, d); if (reto) mo += reto.mo
  p.xp += xp; const n1 = nivelDe(p.xp).nivel; for (let i = n0; i < n1; i++) mo += 60 + i * 10
  p.monedas += mo; p.ptsSemana += Math.max(0, tr) + Math.round(xp / 10); sumaTemp(p, Math.max(0, tr) + Math.round(xp / 10) + (reto?.pts ?? 0), !d.abandono)
  const logros = LOGROS.filter(l => !p.logros.includes(l.id) && l.ok(p)); for (const l of logros) { p.logros.push(l.id); p.monedas += l.monedas; mo += l.monedas }
  let diaria = false
  if (d.diaria && p.diaria !== hoy()) { p.diaria = hoy(); diaria = true; marca('dia:' + hoy(), p.id, d.pts, 'max', 86400 * 3) }
  const l1 = ligaDe(p.trofeos)
  guardaPerfil(p); mandaPerfil(c, { premio: { ...d, tr, xp, mo, nivel: n1 > n0 ? n1 : 0, liga: l1.i > l0.i ? l1.id : '', baja: l1.i < l0.i ? l1.id : '', div: l1.etiqueta !== l0.etiqueta ? l1.etiqueta : '', logros: logros.map(l => l.id), cumplidas, nuevos, carta, reto, record, diaria, xpNivel: xpDeNivel(n1) } })
}

/** Premio de la noche de juegos, aparte de lo que cada partida ya pagó. */
const corona = (c: Cli, d: Corona) => {
  const p = c.p; if (!p) return
  let mo = premioNoche(d.lugar, d.campeon, d.humanos, d.rondas); if (d.campeon && d.humanos >= 2) p.noches = (p.noches ?? 0) + 1
  const logros = LOGROS.filter(l => !p.logros.includes(l.id) && l.ok(p)); for (const l of logros) { p.logros.push(l.id); mo += l.monedas }
  p.monedas += mo; guardaPerfil(p); mandaPerfil(c, { corona: { ...d, mo, logros: logros.map(l => l.id) } })
}

// ---------- Salas
const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
const codigo = () => { let c; do c = Array.from({ length: 4 }, () => LETRAS[Math.floor(Math.random() * LETRAS.length)]).join(''); while (salas.has(c)); return c }
const limpiaOp = (o: any) => { const r: Record<string, any> = {}; if (o && typeof o === 'object') for (const k of ['min', 'color', 'nivel', 'pista', 'vueltas', 'n', 'cats', 'diaria', 'rel', 'ronda', 'seg']) if (k in o) r[k] = k === 'cats' ? (Array.isArray(o[k]) ? o[k].slice(0, 20).map(String) : []) : typeof o[k] === 'object' ? undefined : o[k]; if (r.diaria) r.dia = hoy(); return r }
const fuera = (c: Cli, abandono = true) => {
  if (c.lejana) pubInst(c.lejana, { k: 'in', cod: c.sala, pid: c.pid, inst: INST, m: { t: 'salir' } })
  else { const s = salas.get(c.sala); if (s) saleDe(s, c, abandono) }
  c.sala = c.lejana = ''
}
const saleDe = (s: Sala, c: Con, castiga: boolean) => {
  if (castiga && s.estado === 'juega' && s.humanos >= 2 && s.jug.some(j => j.pid === c.pid)) { const m = { t: '_premio', d: { juego: s.juego, pos: s.jug.length, n: s.jug.length, gano: false, empate: false, pts: 0, humanos: s.humanos, bot: 0, publica: s.publica, solo: false, abandono: true } satisfies Premio }; c.inst === INST ? premia(c as Cli, m.d) : c.manda(m) }
  s.sale(c.pid)
}
// Registro de salas abiertas: al que no encuentra la suya aquí le dice si vale la pena buscarla en otras copias
const anota = (s: Sala) => { s.nota = Date.now(); return Promise.all([pon('s:' + s.cod, { t: Date.now() }, 200), pon('salas', { t: Date.now() }, 200)]) }
/** Solo se afirma que no existe si el registro responde; si está en pausa o vacío, no se sabe y hay que seguir buscando. */
const noExiste = async (cod: string) => !await lee('s:' + cod) && !!await lee('salas')
const entra = async (c: Cli, cod: string, ver: boolean, vuelta = 0) => {
  cod = cod.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4)
  if (c.sala && c.sala !== cod) fuera(c)
  let s = salas.get(cod)
  if (!s && redis) {
    const j = await redis.get('s:' + cod).catch(() => null), d = j ? JSON.parse(j) : null
    if (d && d.inst !== INST && Date.now() - d.t < 40e3) { c.sala = cod; c.lejana = d.inst; pubInst(d.inst, { k: 'in', cod, pid: c.pid, inst: INST, f: asiento(c.p!), m: { t: 'entra', ver } }); return }
    if (d) { s = Sala.importa(d.d); salas.set(cod, s) } // su servidor se apagó: seguimos desde la última copia
  }
  if (!s) { c.sala = ''; return c.manda({ t: 'nosala', no: !vuelta && !redis && await noExiste(cod) }) }
  c.sala = cod; c.lejana = ''; s.entra(c, asiento(c.p!), ver); publica()
}
const enSala = (s: Sala, c: Con, f: any, m: any) => {
  s.toca = Date.now(); const soy = s.host === c.pid, n = s.noche
  switch (m.t) {
    case 'entra': return s.entra(c, f, m.ver)
    case 'cae': return s.cae(c.pid)
    case 'salir': return saleDe(s, c, true)
    case 'g': if (s.estado === 'juega' && s.s) m.d && typeof m.d === 'object' && s.L.msg?.(s.ctx(), c.pid, m.d, Date.now()); return
    case 'reac': return s.todos({ t: 'reac', pid: c.pid, e: m.e })
    case 'chat': { const x = { pid: c.pid, n: m.n, m: m.m }; s.chat.push(x); if (s.chat.length > 40) s.chat.shift(); return s.todos({ t: 'chat', ...x }) }
    case 'listo': { const j = s.jug.find(x => x.pid === c.pid); if (j) { j.listo = !j.listo; s.avisa() } return }
    case 'sentar': { // de espectador a jugador, o al revés
      if (s.estado === 'juega') return
      const i = s.jug.findIndex(x => x.pid === c.pid)
      if (i >= 0) { const [j] = s.jug.splice(i, 1); s.esp.set(c.pid, { nombre: j.nombre, avatar: j.avatar }) } else if (s.jug.length < s.cupo) { s.esp.delete(c.pid); s.jug.push({ ...f, bot: 0, ok: true, listo: false }) }
      return s.avisa()
    }
    case 'op': if (soy && s.estado !== 'juega') { if (!n) Object.assign(s.op, limpiaOp(m.op)); if ('publica' in m) s.publica = !!m.publica; s.avisa() } return
    case 'bot': if (soy && s.estado !== 'juega') { if (m.quita) s.jug = s.jug.filter(j => !(j.bot && j.pid === m.quita)); else if (m.sube) { const j = s.jug.find(x => x.pid === m.sube && x.bot); if (j) { j.bot = j.bot % 3 + 1; j.nivel = j.bot * 5; j.trofeos = j.bot * 260 } } else s.bot(m.nivel); s.avisa() } return
    case 'saca': if (soy && m.pid !== c.pid && s.estado !== 'juega') { s.a(m.pid, { t: 'fuera' }); s.sale(m.pid) } return
    case 'noche': {
      if (!soy || !n || s.estado === 'juega') return
      if (m.k === 'juegos' && s.estado === 'espera') {
        const l = m.azar ? sorteo(Math.max(MIN_RONDAS, Math.min(7, m.azar | 0)), s.jug.length) : limpiaLista(m.l); if (l.length < MIN_RONDAS) return c.manda({ t: 'aviso', m: `Una noche lleva al menos ${MIN_RONDAS} juegos` })
        if (cupoNoche(l) < s.jug.length) { const j = l.find(x => JUEGOS[x].max < s.jug.length)!; return c.manda({ t: 'aviso', m: `En ${JUEGOS[j].nombre} caben ${JUEGOS[j].max} y ya son ${s.jug.length}` }) }
        n.juegos = l; s.juego = l[0]
      } else if (m.k === 'pausa' && s.estado === 'fin' && !n.fin) { n.pausa = !n.pausa; n.sig = n.pausa ? 0 : Date.now() + DESCANSO / 2 }
      else if (m.k === 'otra' && n.fin) { s.noche = nuevaNoche(n.juegos); s.noche.quieren = n.quieren; s.juego = n.juegos[0]; s.estado = 'espera'; s.s = null; s.res = null; s.metas = []; s.jug = s.jug.filter(j => j.bot || j.ok); s.sienta() } else return
      return s.avisa()
    }
    case 'iniciar': if (soy && !n?.fin) { const e = s.empieza(); if (e) c.manda({ t: 'aviso', m: e }) } return
  }
}

// ---------- Amigos
const salaDe = async (c: Cli) => {
  if (!c.sala) return null
  let s: any = salas.get(c.sala); if (!s && c.lejana && redis) { const j = await redis.get('s:' + c.sala).catch(() => null); s = j && JSON.parse(j).d }
  return s ? { cod: s.cod, juego: s.juego, estado: s.estado, publica: s.publica, solo: s.solo, n: s.jug.length, max: s.noche ? cupoNoche(s.noche.juegos) : JUEGOS[s.juego as JuegoId].max, noche: !!s.noche } : null
}
const amigos = montaAmigos({ porPid, salaDe, enSuSala: (c: Cli, id) => porPid.get(id)?.sala === c.sala && c.sala ? porPid.get(id)!.p && asiento(porPid.get(id)!.p!) : salas.get(c.sala)?.jug.find(j => j.pid === id && !j.bot) ?? null, guarda: async (c: Cli) => { await guardaPerfil(c.p!); if (vigente(c)) c.manda({ t: 'ficha', p: c.p, ficha: sella(c.p!) }) } })

const cuentas = montaCuentas<Cli>({ pon: ponPerfil, perfil: mandaPerfil, mudaAmigos: amigos.muda, luego: async (c, m) => {
  const cierre = await cierraMes(c.p!), bono = alDia(c.p!); if (cierre) c.manda({ t: 'temporada', cierre }); if (bono || cierre) { await guardaPerfil(c.p!); mandaPerfil(c, { bono, racha: c.p!.racha }) }
  if (m.sala) await entra(c, String(m.sala), !!m.ver); amigos.paso(c, true)
} })

const maneja = async (c: Cli, m: any) => {
  if (m.t === 'hola') {
    let p = m.ficha ? abreFicha(m.ficha) : null, base: Perfil | null | undefined
    if (p && hayBase) try {
      let f = await leeFila(p.id)
      // Si la ficha va adelante, casi siempre es que la copia anterior sigue guardando: se le espera para no contar dos veces lo mismo
      for (const ms of [120, 350, 800]) { if (!f || f.unido || f.rev >= p.rev) break; await new Promise(r => setTimeout(r, ms)); f = await leeFila(p.id) }
      base = f?.datos ?? null
      if (f && (f.unido || (f.datos.ses ?? 0) !== (p.ses ?? 0))) return c.manda({ t: 'quien', cuentas: hayBase, fuera: f.unido === 'borrada' ? 'borrada' : f.unido ? 'unida' : 'sesion' })
      // Si aun así va adelante, la base falló al guardar
      if (f && !(p.rev > f.rev && p.xp >= f.datos.xp)) p = structuredClone(f.datos)
    } catch { base = undefined }
    if (!p) { if (!m.nombre) return c.manda({ t: 'quien', cuentas: hayBase }); p = nuevoPerfil(m.nombre); base = null }
    sigue(p, base); ponPerfil(c, p); const cierre = await cierraMes(p), bono = alDia(p); await guardaPerfil(p)
    mandaPerfil(c, { bono, racha: p.racha, fijo: hayBase }); if (!c.p) return; if (cierre) c.manda({ t: 'temporada', cierre }); if (m.sala) await entra(c, m.sala, !!m.ver, m.v | 0); if (!m.sala || c.sala) amigos.paso(c, true); return
  }
  if (String(m.t).startsWith('cta-')) return cuentas(c, m)
  const p = c.p; if (!p) return
  if (String(m.t).startsWith('am-')) return amigos.pide(c, m)
  switch (m.t) {
    case 'lobby': c.lobby = !!m.ver; if (c.lobby) c.manda(await lobby()); return
    case 'crear': {
      const lista = m.noche ? limpiaLista(m.noche) : null; if (lista && lista.length < MIN_RONDAS) lista.splice(0, 9, ...sorteo(5, 1)); if (lista) m = { ...m, juego: lista[0], solo: false }
      if (!(m.juego in JUEGOS)) return; fuera(c); const s = new Sala(codigo(), m.juego); if (lista) s.noche = nuevaNoche(lista); s.publica = !!m.publica && !m.solo; s.solo = !!m.solo; s.op = limpiaOp(m.op); salas.set(s.cod, s); anota(s)
      c.sala = s.cod; s.host = c.pid; s.entra(c, asiento(p)); const nb = Math.max(0, Math.min(s.cupo - 1, m.bots | 0)); for (let i = 0; i < nb; i++) s.bot(m.nivel)
      if (m.ya) s.empieza(); else s.avisa(); publica(true); return
    }
    case 'reto': {
      fuera(c); const r = abreReto(p); await guardaPerfil(p); mandaPerfil(c); if (!r.cuenta) c.manda({ t: 'aviso', m: 'Tu resultado de hoy ya quedó. Este intento es por gusto.', bien: true })
      const s = new Sala(codigo(), r.juego); s.solo = true; s.op = r.op; salas.set(s.cod, s); anota(s); c.sala = s.cod; s.host = c.pid; s.entra(c, asiento(p)); s.empieza(); publica(true); return
    }
    case 'rapida': {
      if (!(m.juego in JUEGOS)) return
      const l = (await lobby()).l.filter(x => x.juego === m.juego && !x.noche && x.estado === 'espera' && x.n < x.max && x.cod !== c.sala).sort((a, b) => b.n - a.n)
      if (l.length) return entra(c, l[0].cod, false)
      return maneja(c, { t: 'crear', juego: m.juego, publica: true, op: {} })
    }
    case 'unir': return entra(c, String(m.cod ?? ''), !!m.ver)
    case 'salir': fuera(c); return
    case 'rank': { const k = m.k === 'reto' ? 'reto:' + retoDe().dia : m.k === 'temporada' ? 'tem:' + mesDe() : m.k === 'dia' ? 'dia:' + hoy() : m.k === 'semana' ? 'sem:' + p.semana : m.k === 'liga' ? 'liga' : m.k in JUEGOS ? 'g:' + m.k : 'liga'; return c.manda({ t: 'rank', k: m.k, ...await top(k, p.id) }) }
    case 'comprar': {
      const i = CATALOGO.get(m.id); if (!i || tiene(p, i.id)) return
      if (i.temporada) return c.manda({ t: 'aviso', m: 'Ese se gana al cerrar una temporada, no se compra' })
      if (i.logro) return c.manda({ t: 'aviso', m: 'Ese se gana con un logro, no se compra' })
      if (nivelDe(p.xp).nivel < i.nivel) return c.manda({ t: 'aviso', m: `Se desbloquea en el nivel ${i.nivel}` })
      if (p.monedas < i.precio) return c.manda({ t: 'aviso', m: `Te faltan ${i.precio - p.monedas} monedas` })
      p.monedas -= i.precio; p.items.push(i.id); equipa(p, i); await guardaPerfil(p); return mandaPerfil(c, { compra: i.id })
    }
    case 'carta': {
      const k = CARTA.get(m.id); if (!k || tieneCarta(p.cartas, k.id)) return; const precio = PRECIO_CARTA[k.c]
      if (p.monedas < precio) return c.manda({ t: 'aviso', m: `Te faltan ${precio - p.monedas} monedas` })
      p.monedas -= precio; (p.cartas ??= []).push(k.id); for (const l of LOGROS) if (l.id === 'album' && !p.logros.includes(l.id) && l.ok(p)) { p.logros.push(l.id); p.monedas += l.monedas; c.manda({ t: 'aviso', m: `Logro: ${l.nombre}, +${l.monedas} monedas` }) }
      await guardaPerfil(p); return mandaPerfil(c, { carta: k.id })
    }
    case 'mazo': { if (!barajaValida(p.cartas, m.l)) return c.manda({ t: 'aviso', m: 'Tu baraja necesita 12 cartas distintas de las que ya tienes' }); p.mazo = [...m.l]; await guardaPerfil(p); mandaPerfil(c, { mazo: true }); refresca(c); return }
    case 'equipar': { const i = CATALOGO.get(m.id); if (!i || !tiene(p, i.id)) return; equipa(p, i); await guardaPerfil(p); mandaPerfil(c); refresca(c); return }
    case 'nombre': { const n = limpiaNombre(m.n); if (n.length < 2) return; p.nombre = n; await guardaPerfil(p); mandaPerfil(c); refresca(c); return }
    case 'va': if (Date.now() - c.tVa > 20e3) { c.tVa = Date.now(); apuntaSalud(m.d) } return
    case 'ping': return c.manda({ t: 'pong', x: m.x, now: Date.now() })
  }
  if (!c.sala) return
  if (m.t === 'reac') { const r = REACCIONES.find(x => x.id === m.e); if (!r || !tiene(p, r.id) || Date.now() - c.tReac < 250) return; c.tReac = Date.now(); m = { t: 'reac', e: r.valor } }
  if (m.t === 'chat') { const x = String(m.m ?? '').replace(/\p{C}/gu, '').trim().slice(0, 140); if (!x || Date.now() - c.tChat < 600) return; c.tChat = Date.now(); m = { t: 'chat', m: x, n: p.nombre } }
  if (['entra', 'cae'].includes(m.t)) return
  if (c.lejana) pubInst(c.lejana, { k: 'in', cod: c.sala, pid: c.pid, inst: INST, f: asiento(p), m })
  else { const s = salas.get(c.sala); if (s) enSala(s, c, asiento(p), m); else c.manda({ t: 'nosala' }) }
}
const equipa = (p: Perfil, i: { id: string, tipo: string }) => { if (i.tipo === 'avatar') p.avatar = i.id; else if (i.tipo === 'marco') p.marco = i.id; else if (i.tipo === 'ejercito' || i.tipo === 'piloto' || i.tipo === 'kart' || i.tipo === 'aspecto') p.equipo[i.tipo] = i.id }
const refresca = (c: Cli) => { const s = salas.get(c.sala), j = s?.jug.find(x => x.pid === c.pid); if (s && j && s.estado !== 'juega') { Object.assign(j, asiento(c.p!)); s.avisa() } }

// ---------- Servidor
const server = http.createServer(async (req, res) => {
  res.setHeader('content-type', 'application/json'); if (/[?&]celulares\b/.test(req.url ?? '')) { res.setHeader('cache-control', 'public, s-maxage=60'); res.end(JSON.stringify(await leeSalud())); return }
  res.end(JSON.stringify({ ok: true, salas: salas.size, en: clis.size, base: hayBase, redis: !!redis, inst: INST, apuntes: donde() }))
})
const wss = new WebSocketServer({ server, maxPayload: 32 * 1024 })
wss.on('connection', (ws, req) => {
  const c: Cli = { ws, pid: '', inst: INST, p: null, sala: '', lejana: '', lobby: false, ficha: 60, tChat: 0, tReac: 0, tVa: 0, viva: true, am: nuevoAm(), ip: String(req.headers['x-real-ip'] ?? req.socket.remoteAddress ?? ''), ses: 0, manda: m => { if ((m as any).t === '_premio') premia(c, (m as any).d); else if ((m as any).t === '_corona') corona(c, (m as any).d); else crudo(c, JSON.stringify(m)) } }
  recuerdaContexto(); clis.add(c); reloj(); let cola = Promise.resolve()
  ws.on('message', d => {
    if (--c.ficha < 0) return
    let m: any; try { m = JSON.parse(String(d)) } catch { return }
    if (!m || typeof m !== 'object') return
    cola = cola.then(() => maneja(c, m)).catch(e => console.error('msg', m.t, e))
  })
  ws.on('close', () => {
    clis.delete(c); if (porPid.get(c.pid) === c) {
      porPid.delete(c.pid); amigos.cierra(c)
      if (c.lejana) pubInst(c.lejana, { k: 'in', cod: c.sala, pid: c.pid, inst: INST, m: { t: 'cae' } })
      else { const s = salas.get(c.sala); if (s && s.cons.get(c.pid) === c) { s.cae(c.pid); muda(s) } }
    }
  })
  ws.on('error', () => {})
})
/** Si en esta instancia ya no queda nadie de la sala, se la pasa a donde sí hay gente antes de dormirse. */
const muda = (s: Sala) => {
  if (!redis || !s.cons.size || [...s.cons.values()].some(c => c.inst === INST)) return
  const inst = [...s.cons.values()][0].inst, pids = [...s.cons.keys()]
  salas.delete(s.cod); pubInst(inst, { k: 'adopta', s: s.exporta(), pids, esp: [...s.esp.keys()] })
}
let rel: NodeJS.Timeout | null = null, n = 0
const reloj = () => { rel ??= setInterval(() => {
  n++; const now = Date.now()
  for (const c of clis) c.ficha = Math.min(90, c.ficha + 3)
  for (const s of salas.values()) { s.tick(now); if (!redis && s.cons.size && now - s.nota > 80e3) anota(s); if (s.muerta) { salas.delete(s.cod); redis?.del('s:' + s.cod).catch(() => {}) } }
  if (n % 20 === 0) for (const c of clis) amigos.paso(c)
  if (n % 40 === 0) { publica(); const l = [...clis].filter(c => c.lobby && !c.sala); if (l.length) lobby().then(m => { const s = JSON.stringify(m); for (const c of l) crudo(c, s) }) }
  if (!clis.size && !salas.size) { clearInterval(rel!); rel = null }
}, 50) }
if (process.env.PUERTO) server.listen(+process.env.PUERTO, () => console.log('ws en', process.env.PUERTO))
export default server
