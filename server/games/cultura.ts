import { PREGUNTAS } from '../preguntas'
import { CATEGORIAS, type CatId } from '../../shared/categorias'
import { azar, baraja, dado, puestos, type Juego, type Ctx } from '../tipos'
interface S { qs: string[], n: number, fase: 'previa' | 'pregunta' | 'revela' | 'fin', hasta: number, dur: number, orden: string[], pts: Record<string, number>, racha: Record<string, number>, bien: Record<string, number>, resp: Record<string, { r: number, t: number }>, com: Record<string, { m: number, d: number }>, doble: string[], botT: Record<string, number>, sum: Record<string, number> }
const Q = new Map(PREGUNTAS.map(p => [p.id, p]))
const DUR = 14e3
const abre = (c: Ctx<S>, now: number) => {
  const s = c.s, p = Q.get(s.qs[s.n])!
  s.fase = 'previa'; s.hasta = now + 2200; s.orden = baraja([p.ok, ...p.no], dado(c.op, s.n + 1)); s.resp = {}; s.doble = []; s.botT = {}; s.sum = {}
  for (const j of c.jug) if (j.bot) s.botT[j.pid] = now + 2200 + 2500 + Math.random() * 9000 / (1 + j.bot * .3)
  c.todos({ k: 'estado', ...pub(c, now) })
}
const pub = (c: Ctx<S>, now: number) => {
  const s = c.s, p = Q.get(s.qs[s.n])!
  return { n: s.n, de: s.qs.length, fase: s.fase, falta: s.hasta - now, dur: s.dur, cat: p.cat, dif: p.dif, q: p.q, op: s.fase === 'previa' ? null : s.orden, pts: s.pts, racha: s.racha, ya: Object.keys(s.resp), ...(s.fase === 'revela' || s.fase === 'fin' ? { ok: s.orden.indexOf(p.ok), resp: s.resp, sum: s.sum } : {}) }
}
const cierra = (c: Ctx<S>, now: number) => {
  const s = c.s, p = Q.get(s.qs[s.n])!, ok = s.orden.indexOf(p.ok)
  for (const j of c.jug) {
    const r = s.resp[j.pid]
    if (r && r.r === ok) {
      s.racha[j.pid] = (s.racha[j.pid] ?? 0) + 1; s.bien[j.pid] = (s.bien[j.pid] ?? 0) + 1
      const g = Math.round((400 + 100 * p.dif + 500 * (1 - r.t / s.dur) + Math.min(5, s.racha[j.pid] - 1) * 60) * (s.doble.includes(j.pid) ? 2 : 1))
      s.sum[j.pid] = g; s.pts[j.pid] += g; c.suma(j.pid, 'bien'); c.suma(j.pid, 'rac', s.racha[j.pid], true); if (r.t < 4000) c.suma(j.pid, 'rap'); if (s.doble.includes(j.pid)) c.suma(j.pid, 'dob'); if (p.dif > 2) c.suma(j.pid, 'dif')
    } else { s.racha[j.pid] = 0; s.sum[j.pid] = 0 }
  }
  s.fase = 'revela'; s.hasta = now + 5200; c.todos({ k: 'estado', ...pub(c, now) })
}
export const cultura: Juego<S> = {
  crear(jug, op, now) {
    const todas = Object.keys(CATEGORIAS) as CatId[], ask = (Array.isArray(op.cats) ? op.cats : []).filter((x: any) => todas.includes(x)) as CatId[]
    const cats = ask.length ? ask : todas, n = [7, 10, 15].includes(+op.n) ? +op.n : 10, qs: string[] = [], R = dado(op)
    // Reparte por tema para que nunca salgan todas de lo mismo
    let cola: CatId[] = []
    while (qs.length < n) { if (!cola.length) cola = baraja([...cats], R); const cat = cola.pop()!, l = PREGUNTAS.filter(p => p.cat === cat && !qs.includes(p.id)); if (l.length) qs.push(azar(l, R).id) }
    const cero = () => Object.fromEntries(jug.map(j => [j.pid, 0]))
    return { qs, n: -1, fase: 'previa', hasta: now + 3200, dur: DUR, orden: [], pts: cero(), racha: cero(), bien: cero(), resp: {}, com: Object.fromEntries(jug.map(j => [j.pid, { m: 1, d: 1 }])), doble: [], botT: {}, sum: {} }
  },
  msg(c, pid, m, now) {
    const s = c.s; if (s.n < 0 || s.fase !== 'pregunta' || s.resp[pid] || !(pid in s.pts)) return
    if (m.k === 'resp' && m.r >= 0 && m.r < 4) { s.resp[pid] = { r: m.r | 0, t: Math.max(0, s.dur - (s.hasta - now)) }; c.todos({ k: 'ya', pid }) }
    else if (m.k === 'mitad' && s.com[pid].m > 0) { s.com[pid].m--; const p = Q.get(s.qs[s.n])!; c.a(pid, { k: 'mitad', fuera: baraja([0, 1, 2, 3].filter(i => s.orden[i] !== p.ok)).slice(0, 2) }) }
    else if (m.k === 'doble' && s.com[pid].d > 0) { s.com[pid].d--; s.doble.push(pid); c.a(pid, { k: 'doble' }) }
  },
  tick(c, now) {
    const s = c.s; if (s.fase === 'fin') return
    if (s.fase === 'pregunta') {
      const p = Q.get(s.qs[s.n])!
      for (const j of c.jug) if (j.bot && !s.resp[j.pid] && now >= s.botT[j.pid]) {
        const sabe = Math.random() < [0, .42, .6, .8][j.bot] - (p.dif - 2) * .12, ok = s.orden.indexOf(p.ok)
        s.resp[j.pid] = { r: sabe ? ok : azar([0, 1, 2, 3].filter(i => i !== ok)), t: s.dur - (s.hasta - now) }; c.todos({ k: 'ya', pid: j.pid })
      }
      if (now >= s.hasta || c.jug.every(j => s.resp[j.pid] || (!j.bot && !j.ok))) return cierra(c, now)
    }
    if (now < s.hasta) return
    if (s.n < 0) { s.n = 0; return abre(c, now) }
    if (s.fase === 'previa') { s.fase = 'pregunta'; s.hasta = now + s.dur; c.todos({ k: 'estado', ...pub(c, now) }) }
    else if (s.fase === 'revela') {
      if (s.n + 1 < s.qs.length) { s.n++; abre(c, now) }
      else { s.fase = 'fin'; c.fin(puestos(c.jug.map(j => ({ pid: j.pid, pts: s.pts[j.pid] }))).map(p => ({ ...p, mejor: p.pts }))) }
    }
  },
  vista(c, pid, now) { return c.s.n < 0 ? { k: 'estado', n: -1, falta: c.s.hasta - now, pts: c.s.pts } : { k: 'estado', ...pub(c, now), com: pid ? c.s.com[pid] : null, mia: pid ? c.s.resp[pid]?.r : null } },
}
