import { JUEGOS, AVATARES, ASPECTOS, PROPIO, type JuegoId } from '../shared/catalog'
import { hoy } from '../shared/progreso'
import { METAS_DE, PAGA_META, eligeMetas } from '../shared/metas'
import { DESCANSO, OP_NOCHE, cupoNoche, sumaRonda, type Corona, type Noche, type NochePub } from '../shared/noche'
import { azar, type Asiento, type Ctx, type Extra, type Juego, type Puesto } from './tipos'
import { ajedrez } from './games/ajedrez'
import { carreras } from './games/carreras'
import { cultura } from './games/cultura'
import { abismo } from './games/abismo'
import { bomba } from './games/bomba'
import { royale } from './games/royale'
import { tropezon } from './games/tropezon'
import { golf } from './games/golf'
import { garabato } from './games/garabato'
import { brasa } from './games/brasa'
import { cartas } from './games/cartas'
export const LOGICA: Record<JuegoId, Juego> = { ajedrez, carreras, cultura, abismo, bomba, royale, tropezon, golf, garabato, brasa, cartas }

export interface Con { pid: string, inst: string, manda(m: object): void }
export interface Meta { cod: string, juego: JuegoId, publica: boolean, estado: string, n: number, max: number, esp: number, host: string, noche?: { i: number, de: number }, jug: { nombre: string, avatar: string, marco: string }[] }
const BOTS = ['Canela', 'Tuerca', 'Pixel', 'Doña Chispa', 'Rayito', 'Topo', 'Clavito', 'Mostaza', 'Nube', 'Pancho', 'Lupe', 'Cometa', 'Biznaga', 'Ñoño', 'Trueno', 'Chamoy', 'Pinole', 'Tlacuache', 'Tornillo', 'Canica', 'Bolillo', 'Chicharra', 'Relámpago', 'Matraca', 'Pepita']
const PILS = ['caballero', 'maga', 'barbaro', 'picaro', 'encapuchada', 'huesos', 'nigromante', 'vikingo'], KS = ['k_rojo', 'k_azul', 'k_lima', 'k_rosa', 'k_negro', 'k_cobre', 'k_oro'], EJ = ['sombra', 'jade', 'hielo', 'infernal', 'solar']
export interface Premio { juego: JuegoId, pos: number, n: number, gano: boolean, empate: boolean, pts: number, mejor?: number, humanos: number, bot: number, publica: boolean, solo: boolean, diaria?: boolean, abandono?: boolean, rival?: string, reto?: string, extra?: Extra }

export class Sala {
  nota = 0
  jug: Asiento[] = []; cons = new Map<string, Con>(); esp = new Map<string, { nombre: string, avatar: string }>(); lejos = new Map<string, number>()
  estado: 'espera' | 'juega' | 'fin' = 'espera'; host = ''; s: any = null; op: Record<string, any> = {}; res: any = null; tFin = 0; humanos = 0; toca = Date.now(); vacia = 0; chat: any[] = []; publica = false; solo = false; metas: string[] = []; cue: Record<string, Record<string, number>> = {}
  noche: Noche | null = null
  constructor(public cod: string, public juego: JuegoId) {}
  get info() { return JUEGOS[this.juego] }
  /** Lugares para sentarse. En una noche manda el juego más chico de la lista. */
  get cupo() { return this.noche ? cupoNoche(this.noche.juegos) : this.info.max }
  /** Se puede tomar asiento: antes de empezar o, en una noche, también entre un juego y otro. */
  get abierta() { return this.estado === 'espera' || (!!this.noche && this.estado === 'fin' && !this.noche.fin) }
  get L() { return LOGICA[this.juego] }
  ctx(): Ctx<any> { return { s: this.s, jug: this.jug, op: this.op, todos: m => this.todos({ t: 'g', d: m }), a: (p, m) => this.a(p, { t: 'g', d: m }), fin: p => this.termina(p), suma: (p, k, v = 1, max) => this.suma(p, k, v, max) } }
  lasMetas() { return (METAS_DE[this.juego] ?? []).filter(m => this.metas.includes(m.id)) }
  suma(pid: string, k: string, v: number, max = false) {
    if (this.jug.find(j => j.pid === pid)?.bot !== 0) return; const q = this.cue[pid] ??= {}; q[k] = max ? Math.max(q[k] ?? 0, v) : (q[k] ?? 0) + v
    if (this.lasMetas().some(m => m.k === k)) this.a(pid, { t: 'metas', ids: this.metas, c: q })
  }
  todos(m: object) { const porInst = new Map<string, Con[]>(); for (const c of this.cons.values()) { const l = porInst.get(c.inst); l ? l.push(c) : porInst.set(c.inst, [c]) } for (const l of porInst.values()) grupo(l, m) }
  a(pid: string, m: object) { this.cons.get(pid)?.manda(m) }
  meta(): Meta { return { cod: this.cod, juego: this.juego, publica: this.publica, estado: this.estado, n: this.jug.length, max: this.cupo, esp: this.esp.size, noche: this.noche ? { i: this.noche.i, de: this.noche.juegos.length } : undefined, host: this.jug.find(j => j.pid === this.host)?.nombre ?? '', jug: this.jug.map(j => ({ nombre: j.nombre, avatar: j.avatar, marco: j.marco })) } }
  pub() { return { cod: this.cod, juego: this.juego, publica: this.publica, solo: this.solo, estado: this.estado, host: this.host, op: this.op, jug: this.jug.map(({ mazo: _, ...j }) => j), esp: [...this.esp].map(([pid, e]) => ({ pid, ...e })), res: this.res, noche: this.nochePub() } }
  nochePub(): NochePub | null { if (!this.noche) return null; const { sig, quieren: _, ...n } = this.noche; return { ...n, t: n.fin ? n.t : n.t.map(x => ({ ...x, esta: this.jug.some(j => j.pid === x.pid) })), falta: Math.max(0, sig - Date.now()) } }
  avisa() { this.todos({ t: 'sala', s: this.pub() }) }
  entra(c: Con, f: Omit<Asiento, 'ok' | 'listo' | 'bot'>, ver = false) {
    this.toca = Date.now(); this.vacia = 0; this.cons.set(c.pid, c); this.lejos.delete(c.pid)
    const j = this.jug.find(x => x.pid === c.pid)
    if (j) { j.ok = true; Object.assign(j, f, { pid: c.pid }) }
    else if (!ver && this.abierta && this.jug.length < this.cupo) { this.esp.delete(c.pid); this.jug.push({ ...f, bot: 0, ok: true, listo: false }) }
    else { this.esp.set(c.pid, { nombre: f.nombre, avatar: f.avatar }); const n = this.noche; if (n && !ver && !n.quieren.includes(c.pid)) { n.quieren.push(c.pid); this.fichas.set(c.pid, f) } }
    if (!this.jug.some(x => x.pid === this.host && !x.bot)) this.host = this.jug.find(x => !x.bot)?.pid ?? c.pid
    this.avisa(); this.a(c.pid, { t: 'chats', l: this.chat.slice(-30) })
    if (this.s && j && this.metas.length) this.a(c.pid, { t: 'metas', ids: this.metas, c: this.cue[c.pid] ?? {} })
    if (this.s) this.a(c.pid, { t: 'juego', v: this.L.vista(this.ctx(), j ? c.pid : null, Date.now()) })
  }
  /** Fichas de quienes esperan la siguiente ronda de la noche. */
  fichas = new Map<string, Omit<Asiento, 'ok' | 'listo' | 'bot'>>()
  /** Sienta a quienes llegaron a media ronda, hasta donde quepan. */
  sienta() { const n = this.noche!; for (const pid of n.quieren) { const f = this.fichas.get(pid); if (f && this.esp.has(pid) && this.jug.length < this.cupo && !this.jug.some(j => j.pid === pid)) { this.esp.delete(pid); this.jug.push({ ...f, bot: 0, ok: true, listo: false }) } } n.quieren = n.quieren.filter(pid => this.esp.has(pid)) }
  /** Se cayó la conexión: se le guarda el lugar un momento. */
  cae(pid: string) { this.cons.delete(pid); const j = this.jug.find(x => x.pid === pid); if (j) { j.ok = false; this.lejos.set(pid, Date.now()); this.avisa() } else if (this.esp.delete(pid)) this.avisa() }
  sale(pid: string) {
    this.cons.delete(pid); this.lejos.delete(pid); this.esp.delete(pid)
    const i = this.jug.findIndex(x => x.pid === pid)
    if (i >= 0) {
      if (this.estado === 'juega') { this.jug[i].ok = false; this.L.sale?.(this.ctx(), pid, Date.now()) }
      if (this.estado !== 'juega') this.jug.splice(i, 1)
    }
    if (this.host === pid) this.host = this.jug.find(x => !x.bot && x.ok)?.pid ?? [...this.esp.keys()][0] ?? ''
    this.avisa()
  }
  bot(nivel: number, tope = this.cupo) {
    if (this.estado === 'juega' || this.jug.length >= tope) return
    const usados = new Set(this.jug.map(j => j.nombre)), nombre = azar(BOTS.filter(b => !usados.has(b))), n = Math.max(1, Math.min(3, nivel | 0 || 2)), pil = PILS.filter(p => !this.jug.some(j => j.eq.piloto === p)), asp = ASPECTOS.filter(a => !this.jug.some(j => j.eq.aspecto === a.id))
    this.jug.push({ pid: 'bot-' + Math.random().toString(36).slice(2, 9), nombre, avatar: azar(AVATARES).id, marco: 'm_liso', nivel: n * 5, trofeos: n * 260, bot: n, ok: true, listo: true, eq: { ejercito: azar(EJ), piloto: azar(pil.length ? pil : PILS), kart: azar(KS), aspecto: Math.random() < .55 ? azar(asp.length ? asp : ASPECTOS).id : PROPIO } })
  }
  empieza() {
    if (this.estado === 'juega') return ''
    this.jug = this.jug.filter(j => j.bot || j.ok)
    if (this.noche) { const j = this.noche.juegos[this.noche.i]; if (this.jug.length < 2) return 'Falta un rival: invita a alguien o añade un bot.'; this.juego = j; this.op = { ...OP_NOCHE[j] }; this.noche.sig = 0; this.noche.pausa = false }
    // En la isla y en el valle los lugares vacíos se llenan con bots, y se van al terminar para dejar entrar a más gente
    if (['royale', 'brasa'].includes(this.juego) && !this.solo) { const n = this.op.rel ?? 2; while (n && this.jug.length < this.info.max) { this.bot(n, this.info.max); this.jug[this.jug.length - 1].rel = true } if (this.jug.length < 2) return 'Falta un rival: invita a alguien o activa los bots.' }
    if (this.jug.length < this.info.min) return `Faltan jugadores: mínimo ${this.info.min}. Puedes añadir un bot.`
    this.estado = 'juega'; this.res = null; this.humanos = this.jug.filter(j => !j.bot).length; this.toca = Date.now()
    this.s = this.L.crear(this.jug, this.op, Date.now()); this.metas = eligeMetas(this.juego, this.jug.length); this.cue = {}; this.avisa()
    if (this.metas.length) for (const j of this.jug) if (!j.bot) this.a(j.pid, { t: 'metas', ids: this.metas, c: {} })
    for (const pid of this.cons.keys()) this.a(pid, { t: 'juego', nuevo: true, v: this.L.vista(this.ctx(), this.jug.some(j => j.pid === pid) ? pid : null, Date.now()) })
    return ''
  }
  termina(p: Puesto[]) {
    if (this.estado !== 'juega') return
    for (const x of p) { if (x.gano || x.pos === 1) this.suma(x.pid, 'top1', 1); if (x.pos <= 3) this.suma(x.pid, 'top3', 1); if (x.pos <= 5) this.suma(x.pid, 'top5', 1); if (!x.extra && this.metas.length) { const ok = this.lasMetas().filter(m => (this.cue[x.pid]?.[m.k] ?? 0) >= m.n); x.extra = { mo: ok.reduce((a, m) => a + PAGA_META[m.nivel], 0), metas: ok.map(m => m.txt), via: [] } } }
    this.estado = 'fin'; this.tFin = Date.now(); const n = this.jug.length, UMB: Record<JuegoId, number> = { ajedrez: 0, carreras: 1, cultura: 5000, abismo: 3500, bomba: 8, royale: 3, tropezon: 150, golf: 250, garabato: 900, brasa: 3, cartas: 0 }
    if (n === 1) p[0].gano = p[0].pts >= UMB[this.juego]
    const empate = n > 1 && p.every(x => x.pos === 1) && !p.some(x => x.gano)
    this.res = [...p].sort((a, b) => a.pos - b.pos).map(x => { const j = this.jug.find(q => q.pid === x.pid)!; return { ...x, nombre: j.nombre, avatar: j.avatar, marco: j.marco, bot: j.bot } })
    for (const x of p) { const j = this.jug.find(q => q.pid === x.pid); if (j && !j.bot) this.a(j.pid, { t: '_premio', d: { juego: this.juego, pos: x.pos, n, gano: x.gano, empate, pts: x.pts, mejor: x.mejor, extra: x.extra, humanos: this.humanos, bot: Math.max(0, ...this.jug.map(q => q.bot)), publica: this.publica, solo: n === 1, diaria: !!this.op.diaria && n === 1 && this.op.dia === hoy(), reto: n === 1 ? this.op.reto : undefined } satisfies Premio }) }
    this.jug.forEach(j => j.listo = false); this.jug = this.jug.filter(j => !j.rel); if (this.noche) this.cierraRonda(p); this.avisa()
  }
  cierraRonda(p: Puesto[]) {
    const n = this.noche!, vieja = new Map(n.t.map(x => [x.pid, x]))
    sumaRonda(n, p.filter(x => this.jug.some(j => j.pid === x.pid)), pid => {
      const j = this.jug.find(q => q.pid === pid), v = vieja.get(pid)
      if (!j) return { pid, nombre: v!.nombre, avatar: v!.avatar, marco: v!.marco, bot: v!.bot, eq: v!.eq, esta: false }
      return { pid, nombre: j.nombre, avatar: j.avatar, marco: j.marco, bot: j.bot, eq: { piloto: j.eq.piloto, aspecto: j.eq.aspecto }, esta: !!j.bot || j.ok || this.lejos.has(pid) }
    })
    if (n.fin) { const van = n.t.filter(x => x.esta), humanos = van.filter(x => !x.bot).length; van.forEach((x, i) => { if (!x.bot) this.a(x.pid, { t: '_corona', d: { lugar: i + 1, campeon: n.campeon.includes(x.pid), humanos, rondas: x.jugo } satisfies Corona }) }); return }
    // Quien abandonó ya no ocupa lugar; quien solo se quedó sin señal lo conserva un momento
    this.jug = this.jug.filter(j => j.bot || j.ok || this.lejos.has(j.pid)); this.sienta(); n.sig = Date.now() + DESCANSO
  }
  /** Entre juegos: arranca sola la que sigue, antes si todos dicen que están listos. */
  descanso(now: number) {
    const n = this.noche; if (!n || n.fin || n.pausa || !n.sig || this.estado !== 'fin') return
    const van = this.jug.filter(j => !j.bot && j.ok); if (!van.length) { n.sig = Math.max(n.sig, now + 5e3); return }
    if (van.every(j => j.listo) && n.sig > now + 3e3) { n.sig = now + 3e3; this.avisa() }
    if (now >= n.sig) { const e = this.empieza(); if (e) { n.pausa = true; n.sig = 0; this.avisa(); this.a(this.host, { t: 'aviso', m: e }) } }
  }
  tick(now: number) {
    this.descanso(now)
    for (const [pid, t] of this.lejos) if (now - t > (this.estado === 'juega' ? 30e3 : 12e3)) this.sale(pid)
    if (this.estado === 'juega' && this.s) try { this.L.tick?.(this.ctx(), now) } catch (e) { console.error('tick', this.juego, e) }
    if (!this.cons.size) this.vacia ||= now; else this.vacia = 0
  }
  get muerta() { return this.vacia > 0 && Date.now() - this.vacia > 45e3 }
  exporta() { return { cod: this.cod, juego: this.juego, jug: this.jug, estado: this.estado, host: this.host, s: this.s, op: this.op, res: this.res, humanos: this.humanos, chat: this.chat.slice(-30), publica: this.publica, solo: this.solo, noche: this.noche } }
  static importa(d: any) { const s = new Sala(d.cod, d.juego); Object.assign(s, d); const n = Date.now(); for (const j of s.jug) if (!j.bot) { j.ok = false; s.lejos.set(j.pid, n) } s.vacia = 0; s.toca = n; return s }
}
/** Manda un mismo mensaje a varias conexiones serializando una sola vez. */
export let grupo = (l: Con[], m: object) => { for (const c of l) c.manda(m) }
export const ponGrupo = (f: typeof grupo) => { grupo = f }
