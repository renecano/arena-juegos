import type { Perfil } from '../shared/progreso'
import type { NochePub } from '../shared/noche'
export interface Asiento { pid: string, nombre: string, avatar: string, marco: string, nivel: number, trofeos: number, bot: number, ok: boolean, listo: boolean, eq: { ejercito: string, piloto: string, kart: string, aspecto?: string } }
export interface SalaPub { cod: string, juego: any, publica: boolean, solo: boolean, estado: 'espera' | 'juega' | 'fin', host: string, op: any, jug: Asiento[], esp: { pid: string, nombre: string, avatar: string }[], res: any, noche?: NochePub | null }
type M = Record<string, any>
const INTENTOS = 45
class Red extends EventTarget {
  ws: WebSocket | null = null; p: Perfil | null = null; sala: SalaPub | null = null; lista = false; /** Hay base de datos y se pueden crear cuentas. */ cuentas = false; estado: 'conecta' | 'ok' | 'cae' = 'conecta'; private espera = 800; private quiere = ''; private quiereVer = false; private relevo = 0; cola: M[] = []; nombre = ''; private relevando = false; private busca = ''; private buscaVer = false; private vueltas = 0
  on(t: string, f: (m: any) => void) { const g = (e: Event) => f((e as CustomEvent).detail); this.addEventListener(t, g); return () => this.removeEventListener(t, g) }
  emite(t: string, d: any = {}) { this.dispatchEvent(new CustomEvent(t, { detail: d })) }
  destino(cod: string, ver = false) { this.quiere = cod; this.quiereVer = ver }
  /** Conexiones que cayeron en otra copia del servidor. Se quedan abiertas mientras se busca: si se cerraran, Vercel volvería a mandarnos a la misma copia, que ya quedó libre. */
  private apartadas: WebSocket[] = []
  private aparta(ws: WebSocket) { ws.onclose = null; ws.onmessage = null; this.apartadas.push(ws) }
  private suelta() { for (const w of this.apartadas.splice(0)) w.close() }
  conecta(sustituye = false) {
    // Hay varias copias del servidor y cada sala vive en una: si caemos en otra, se vuelve a intentar hasta dar con ella
    let perfil: M | null = null
    const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/ws`); if (!sustituye) this.ws = ws
    ws.onopen = () => { const s = this.sala, cod = s?.cod || this.quiere, ver = s ? !s.jug.some(j => j.pid === this.p?.id) : this.quiereVer; if (cod && cod !== this.busca) { this.busca = cod; this.vueltas = 0 } this.buscaVer = ver; ws.send(JSON.stringify({ t: 'hola', ficha: localStorage.getItem('ficha') ?? undefined, nombre: this.nombre || undefined, sala: cod || undefined, ver, v: this.vueltas || undefined })) }
    ws.onmessage = e => {
      const m = JSON.parse(e.data)
      if (sustituye) {
        // La conexión nueva solo releva a la vieja cuando ya encontró la sala
        if (m.t === 'perfil' && this.sala) { perfil = m; return }
        if (m.t === 'nosala' && ++this.vueltas < INTENTOS) { this.aparta(ws); setTimeout(() => this.conecta(true), 80); return }
        this.suelta(); if (m.t === 'nosala') { ws.close(); return }
        const v = this.ws; this.ws = ws; sustituye = false; this.relevando = false; if (v && v !== ws) { v.onclose = null; v.onmessage = null; v.close() }
        if (perfil) this.llega(perfil)
      }
      if (ws === this.ws && m.t === 'nosala' && (!m.no || this.sala) && this.busca && ++this.vueltas < INTENTOS) { this.quiere = this.busca; this.quiereVer = this.buscaVer; if (this.vueltas === 2) this.emite('buscando'); this.lista = false; clearTimeout(this.relevo); this.aparta(ws); setTimeout(() => this.conecta(), this.vueltas < 3 ? 100 : 30); return }
      if (ws !== this.ws || (this.relevando && m.t === 'otra')) return
      this.llega(m)
    }
    ws.onclose = () => {
      if (sustituye) { this.relevando = false; if (this.ws?.readyState === 1) { this.lista = true; this.relevo = window.setTimeout(() => this.releva(), 9000) } else this.conecta(); return }
      if (ws !== this.ws || this.relevando) return
      clearTimeout(this.relevo); this.lista = false; if (this.estado === 'cae') return
      this.vueltas = 0; this.suelta(); this.estado = 'conecta'; this.emite('estado'); setTimeout(() => this.conecta(), this.espera); this.espera = Math.min(12e3, this.espera * 1.7)
    }
  }
  private releva() { this.lista = false; this.vueltas = 0; this.relevando = true; this.conecta(true) }
  private llega(m: M) {
    if ('cuentas' in m) this.cuentas = m.cuentas
    if (m.t === 'perfil') {
      if (m.sumado) localStorage.removeItem('ficha-antes')
      this.p = m.p; localStorage.setItem('ficha', m.ficha)
      if (!this.lista) {
        this.lista = true; this.estado = 'ok'; this.espera = 800; this.emite('estado'); clearTimeout(this.relevo)
        // Vercel corta cada conexión a los pocos minutos: abrimos la nueva antes de soltar la vieja
        this.relevo = window.setTimeout(() => this.releva(), 225e3 + Math.random() * 20e3)
        for (const x of this.cola.splice(0)) this.envia(x)
      }
      this.quiere = ''
    } else if (m.t === 'ficha') { this.p = m.p; localStorage.setItem('ficha', m.ficha); return }
    else if (m.t === 'quien') { if (m.fuera) { this.p = null; this.lista = false; this.sala = null; this.nombre = ''; const antes = localStorage.getItem('ficha-antes'); if (m.fuera === 'borrada' && antes) { localStorage.setItem('ficha', antes); localStorage.removeItem('ficha-antes'); location.reload(); return } localStorage.removeItem('ficha') } }
    else if (m.t === 'sala') { this.sala = m.s; this.busca = ''; this.vueltas = 0; this.suelta() }
    else if (m.t === 'nosala' || m.t === 'fuera') { this.sala = null; this.quiere = this.busca = ''; this.suelta() }
    else if (m.t === 'otra') { this.estado = 'cae'; this.emite('estado') }
    this.emite(m.t, m)
  }
  envia(m: M) { if (m.t === 'unir') { this.busca = String(m.cod).toUpperCase(); this.buscaVer = !!m.ver; this.vueltas = 0 } if (this.ws?.readyState === 1 && this.p) this.ws.send(JSON.stringify(m)); else if (!['g', 'ping'].includes(m.t)) this.cola.push(m) }
  presentar(nombre: string) { this.nombre = nombre; if (this.ws?.readyState === 1) this.ws.send(JSON.stringify({ t: 'hola', nombre, sala: this.quiere || undefined, ver: this.quiereVer })) }
  /** Mensajes de cuenta: se pueden mandar aunque todavía no se sepa quién es. */
  cuenta(m: M) { if (this.ws?.readyState !== 1) return false; this.ws.send(JSON.stringify({ ...m, sala: this.quiere || undefined, ver: this.quiereVer })); return true }
  /** Guarda aparte el progreso sin cuenta de este navegador, para volver a él al cerrar sesión. */
  guardaSuelto() { const f = localStorage.getItem('ficha'); if (f && this.p && !this.p.cta) localStorage.setItem('ficha-antes', f) }
  sale() { const f = localStorage.getItem('ficha-antes'); localStorage.removeItem('ficha-antes'); if (f) localStorage.setItem('ficha', f); else localStorage.removeItem('ficha'); if (this.ws) this.ws.onmessage = null; location.replace(location.pathname) }
  salir() { this.envia({ t: 'salir' }); this.sala = null; this.quiere = this.busca = '' }
}
export const red = new Red()
