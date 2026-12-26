import { Chess } from 'chess.js'
import type { Juego, Ctx } from '../tipos'
const VAL: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 }
interface S { pgn: string[], fen: string, reloj: [number, number], turno: number, desde: number, limite: number, inc: number, pts: [number, number], caidos: [string[], string[]], ult: any, tablas: string, fin: null | { gana: number, por: string } }
const juego = (s: S) => { const c = new Chess(); for (const m of s.pgn) c.move(m); return c }
// La partida reconstruida se guarda por estado para no repetir todas las jugadas en cada mensaje
const vivo = new WeakMap<S, Chess>()
const tab = (s: S) => { let c = vivo.get(s); if (!c) vivo.set(s, c = juego(s)); return c }
const acaba = (c: Ctx<S>, gana: number, por: string) => {
  const s = c.s; if (s.fin) return; s.fin = { gana, por }
  if (gana >= 0) s.pts[gana] += por === 'mate' ? 100 : 60
  c.todos({ k: 'fin', fin: s.fin, pts: s.pts })
  c.fin(c.jug.map((j, i) => ({ pid: j.pid, pts: s.pts[i], pos: gana < 0 ? 1 : gana === i ? 1 : 2, gano: gana === i })))
}
export const ajedrez: Juego<S> = {
  crear(jug, op, now) {
    // Blancas y negras al azar; contra bot se puede elegir
    const h = jug.findIndex(j => !j.bot), quiere = (op.color === 'b' || op.color === 'n') && jug.some(j => j.bot) ? (op.color === 'b' ? 0 : 1) : Math.random() < .5 ? 0 : 1
    if (h !== quiere) jug.reverse()
    const min = [0, 3, 5, 10, 15].includes(+op.min) ? +op.min : 10
    return { pgn: [], fen: new Chess().fen(), reloj: [min * 60e3, min * 60e3], turno: 0, desde: now + 3500, limite: min, inc: min && min <= 5 ? 2000 : 0, pts: [0, 0], caidos: [[], []], ult: null, tablas: '', fin: null }
  },
  msg(c, pid, m, now) {
    const s = c.s; if (s.fin) return
    let i = c.jug.findIndex(j => j.pid === pid); if (i < 0) return
    if (m.k === 'mov') {
      // El navegador de quien juega contra un bot calcula también las jugadas del bot
      if (m.bot && c.jug[1 - i].bot) i = 1 - i
      if (i !== s.turno) return
      const g = tab(s); let r
      try { r = g.move({ from: String(m.de), to: String(m.a), promotion: 'qrbn'.includes(m.pr) ? m.pr : 'q' }) } catch { return }
      if (s.limite) { s.reloj[i] = Math.max(0, s.reloj[i] - Math.max(0, now - s.desde)) + s.inc }
      s.desde = now; s.turno = 1 - i; s.pgn.push(r.san); s.fen = g.fen(); s.tablas = ''
      let gano = 0
      if (r.captured) { gano += VAL[r.captured] * 10; s.caidos[i].push(r.captured); c.suma(c.jug[i].pid, 'cap'); c.suma(c.jug[i].pid, 'cap_' + r.captured) }
      if (r.promotion) { gano += 20; c.suma(c.jug[i].pid, 'cor') }
      if (g.isCheck()) { gano += 5; c.suma(c.jug[i].pid, 'jaq') }
      if (/^O-O/.test(r.san)) c.suma(c.jug[i].pid, 'enr'); if (g.isCheckmate()) c.suma(c.jug[i].pid, 'mate')
      s.pts[i] += gano
      s.ult = { de: r.from, a: r.to, san: r.san, pieza: r.piece, cap: r.captured, pr: r.promotion, fl: r.flags, i }
      c.todos({ k: 'mov', ...s.ult, n: s.pgn.length, fen: s.fen, reloj: s.reloj, desde: s.desde, now, pts: s.pts, gano, jaque: g.isCheck(), caidos: s.caidos })
      if (g.isCheckmate()) acaba(c, i, 'mate')
      else if (g.isStalemate()) acaba(c, -1, 'ahogado')
      else if (g.isThreefoldRepetition()) acaba(c, -1, 'repetición')
      else if (g.isInsufficientMaterial()) acaba(c, -1, 'material insuficiente')
      else if (g.isDraw()) acaba(c, -1, 'regla de 50 jugadas')
    } else if (m.k === 'rinde') acaba(c, 1 - i, 'rendición')
    else if (m.k === 'tablas') {
      if (c.jug[1 - i].bot) { if (s.pgn.length > 30 && Math.abs(s.pts[0] - s.pts[1]) < 30) acaba(c, -1, 'acuerdo'); else c.a(pid, { k: 'aviso', t: 'Tu rival rechaza las tablas' }) }
      else if (s.tablas && s.tablas !== pid) acaba(c, -1, 'acuerdo')
      else { s.tablas = pid; c.todos({ k: 'ofrece', pid }) }
    } else if (m.k === 'no') { s.tablas = ''; c.todos({ k: 'ofrece', pid: '' }) }
  },
  tick(c, now) { const s = c.s; if (!s.fin && s.limite && s.reloj[s.turno] - (now - s.desde) <= 0) { s.reloj[s.turno] = 0; acaba(c, 1 - s.turno, 'tiempo') } },
  sale(c, pid) { const i = c.jug.findIndex(j => j.pid === pid); if (i >= 0) acaba(c, 1 - i, 'abandono') },
  vista(c, _p, now) { return { ...c.s, now } },
}
