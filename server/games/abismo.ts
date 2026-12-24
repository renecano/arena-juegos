import { RETOS, buscar } from '../abismo-banco'
import { diccionario } from './bomba'
import { hash, hoy } from '../../shared/progreso'
import { baraja, puestos, type Juego, type Ctx } from '../tipos'
const RONDAS = 7
interface S { ids: number[], n: number, fase: 'entra' | 'pregunta' | 'revela' | 'fin', hasta: number, dur: number, prof: Record<string, number>, resp: Record<string, { n: string, m: number, t: number }>, malas: Record<string, number>, botT: Record<string, number>, hist: Record<string, number[]>, raras: { n: string, m: number }[], choque: string[] }
const pub = (c: Ctx<S>, now: number, pid: string | null) => {
  const s = c.s, R = RETOS[s.ids[Math.max(0, s.n)]], ver = s.fase === 'revela' || s.fase === 'fin'
  return { k: 'estado', n: s.n, de: RONDAS, fase: s.fase, falta: s.hasta - now, dur: s.dur, prof: s.prof, hist: s.hist, ...(s.n >= 0 ? { tema: R.tema, q: R.q, total: R.r.length } : {}), ya: Object.keys(s.resp), mia: pid ? s.resp[pid] ?? null : null, ...(ver ? { resp: s.resp, raras: s.raras, choque: s.choque } : {}) }
}
const manda = (c: Ctx<S>, now: number) => { c.todos(pub(c, now, null)) }
const abre = (c: Ctx<S>, now: number) => {
  const s = c.s; s.fase = 'pregunta'; s.hasta = now + s.dur; s.resp = {}; s.malas = {}; s.choque = []; s.raras = []; s.botT = {}
  for (const j of c.jug) if (j.bot) s.botT[j.pid] = now + 5000 + Math.random() * 15000
  manda(c, now)
}
const cierra = (c: Ctx<S>, now: number) => {
  const s = c.s, R = RETOS[s.ids[s.n]], cuenta: Record<string, number> = {}
  for (const r of Object.values(s.resp)) cuenta[r.n] = (cuenta[r.n] ?? 0) + 1
  for (const j of c.jug) {
    const r = s.resp[j.pid]; let m = r?.m ?? 0
    if (r && cuenta[r.n] > 1) { m = r.m = Math.round(m * .7 / 5) * 5; s.choque.push(j.pid) }
    s.prof[j.pid] += m; s.hist[j.pid].push(m)
  }
  s.raras = baraja(R.r.slice(Math.floor(R.r.length * .7))).slice(0, 3).sort((a, b) => a.m - b.m).map(r => ({ n: r.n, m: r.m }))
  s.fase = 'revela'; s.hasta = now + 6500; manda(c, now)
}
export const abismo: Juego<S> = {
  crear(jug, op, now) {
    const todos = RETOS.map(r => r.id); let ids: number[]
    if (op.diaria) { let h = hash('abismo' + hoy(now)); ids = []; while (ids.length < RONDAS) { const r = todos.splice(h % todos.length, 1)[0]; ids.push(r); h = Math.imul(h ^ (h >>> 13), 1597334677) >>> 0 } }
    else {
      // Una pregunta por tema como máximo mientras se pueda
      const vistos = new Set<string>(), mez = baraja(todos); ids = mez.filter(i => { const t = RETOS[i].tema; if (vistos.has(t)) return false; vistos.add(t); return true }).slice(0, RONDAS)
      for (const i of mez) if (ids.length < RONDAS && !ids.includes(i)) ids.push(i)
    }
    return { ids, n: -1, fase: 'entra', hasta: now + 3200, dur: 25e3, prof: Object.fromEntries(jug.map(j => [j.pid, 0])), resp: {}, malas: {}, botT: {}, hist: Object.fromEntries(jug.map(j => [j.pid, []])), raras: [], choque: [] }
  },
  msg(c, pid, m, now) {
    const s = c.s; if (m.k !== 'resp' || s.fase !== 'pregunta' || s.resp[pid] || !(pid in s.prof)) return
    if ((s.malas[pid] ?? 0) > 40) return
    const r = buscar(RETOS[s.ids[s.n]], String(m.t ?? ''), diccionario())
    if (!r) { s.malas[pid] = (s.malas[pid] ?? 0) + 1; return c.a(pid, { k: 'no', t: String(m.t).slice(0, 40) }) }
    s.resp[pid] = { n: r.n, m: r.m, t: s.dur - (s.hasta - now) }
    c.a(pid, { k: 'si', ...s.resp[pid] }); c.todos({ k: 'ya', pid })
  },
  tick(c, now) {
    const s = c.s; if (s.fase === 'fin') return
    if (s.fase === 'pregunta') {
      const R = RETOS[s.ids[s.n]]
      for (const j of c.jug) if (j.bot && !s.resp[j.pid] && now >= s.botT[j.pid]) {
        const e = [0, 2.6, 1.5, .85][j.bot], r = R.r[Math.min(R.r.length - 1, Math.floor(Math.pow(Math.random(), e) * R.r.length))]
        s.resp[j.pid] = { n: r.n, m: r.m, t: 0 }; c.todos({ k: 'ya', pid: j.pid })
      }
      if (now >= s.hasta || c.jug.every(j => s.resp[j.pid] || (!j.bot && !j.ok))) return cierra(c, now)
    }
    if (now < s.hasta) return
    if (s.fase === 'entra') { s.n = 0; abre(c, now) }
    else if (s.fase === 'revela') {
      if (s.n + 1 < RONDAS) { s.n++; abre(c, now) }
      else { s.fase = 'fin'; c.fin(puestos(c.jug.map(j => ({ pid: j.pid, pts: s.prof[j.pid] }))).map(p => ({ ...p, mejor: p.pts }))) }
    }
  },
  vista: (c, pid, now) => pub(c, now, pid),
}
