import { RETOS, buscar } from '../abismo-banco'
import { diccionario } from './bomba'
import { hash, hoy } from '../../shared/progreso'
import { FONDO, HALLAZGOS, METAS, MONEDAS_META, RARA, ZONAS, type Cuenta, type EventoId, type HerrId } from '../../shared/abismo'
import { baraja, puestos, type Juego, type Ctx } from '../tipos'
const RONDAS = 7
type Resp = { n: string, m: number, t: number }
interface Suma { b: number, m: number, rep?: boolean, ra?: number, x2?: boolean, ex?: number, ban?: number[], cof?: HerrId[], via?: string[], de: number }
interface S {
  ids: number[], ev: EventoId[], n: number, fase: 'entra' | 'pregunta' | 'revela' | 'fin', hasta: number, dur: number, prof: Record<string, number>, resp: Record<string, Resp>, malas: Record<string, number>, botT: Record<string, number>
  cof: { m: number, h: HerrId }[], via: { m: number, id: string }[], ban: Record<number, string>, metas: string[], cue: Record<string, Cuenta>, her: Record<string, Record<HerrId, number>>, las: Record<string, boolean>, suma: Record<string, Suma>, raras: { n: string, m: number }[]
}
const pub = (c: Ctx<S>, now: number, pid: string | null) => {
  const s = c.s, R = RETOS[s.ids[Math.max(0, s.n)]], ver = s.fase === 'revela' || s.fase === 'fin'
  return { k: 'estado', n: s.n, de: RONDAS, fase: s.fase, falta: s.hasta - now, dur: s.dur, prof: s.prof, cof: s.cof.map(x => x.m), via: s.via, ban: s.ban, metas: s.metas, cue: s.cue, her: s.her, las: s.las, ev: s.ev[Math.max(0, s.n)], ...(s.n >= 0 ? { tema: R.tema, q: R.q, total: R.r.length } : {}), ya: Object.keys(s.resp), mia: pid ? s.resp[pid] ?? null : null, ...(ver ? { resp: s.resp, suma: s.suma, raras: s.raras } : {}) }
}
const manda = (c: Ctx<S>, now: number) => { c.todos(pub(c, now, null)) }
const abre = (c: Ctx<S>, now: number) => {
  const s = c.s; s.fase = 'pregunta'; s.hasta = now + s.dur; s.resp = {}; s.malas = {}; s.suma = {}; s.raras = []; s.botT = {}; s.las = {}
  for (const j of c.jug) if (j.bot) { s.botT[j.pid] = now + 5000 + Math.random() * 14000; if (s.her[j.pid].lastre && j.bot > 1 && Math.random() < .3) { s.her[j.pid].lastre--; s.las[j.pid] = true } }
  manda(c, now)
}
const cierra = (c: Ctx<S>, now: number) => {
  const s = c.s, R = RETOS[s.ids[s.n]], ev = s.ev[s.n], cuenta: Record<string, number> = {}, nuevo: Record<string, number> = {}
  for (const r of Object.values(s.resp)) cuenta[r.n] = (cuenta[r.n] ?? 0) + 1
  const conR = c.jug.filter(j => s.resp[j.pid]), max = Math.max(0, ...conR.map(j => s.resp[j.pid].m)), rap = [...conR].sort((a, b) => s.resp[a.pid].t - s.resp[b.pid].t)
  s.suma = {}
  for (const j of c.jug) {
    const r = s.resp[j.pid], C = s.cue[j.pid], u: Suma = { b: r?.m ?? 0, m: r?.m ?? 0, de: s.prof[j.pid] }; s.suma[j.pid] = u
    if (r) {
      if (cuenta[r.n] > 1) { u.rep = true; u.m *= .7 } else C.sin++
      C.may = Math.max(C.may, u.b); if (u.b >= 700) C.gor++
      if (u.b >= RARA) { C.ra++; C.raM = Math.max(C.raM, C.ra); if (C.ra > 1) { u.ra = C.ra; u.m *= 1 + .1 * Math.min(4, C.ra - 1) } } else C.ra = 0
      if (s.las[j.pid]) { u.x2 = true; u.m *= 2 }
      if (ev === 'doble') u.m *= 2
      if (ev === 'corona' && r.m === max) u.ex = 300
      if (ev === 'rapida') { const x = [200, 120, 60][rap.indexOf(j)]; if (x) u.ex = x }
      u.m = Math.round((u.m + (u.ex ?? 0)) / 5) * 5
    } else C.ra = 0
    nuevo[j.pid] = Math.min(FONDO, s.prof[j.pid] + u.m)
  }
  // Cada bandera es de quien llegue más hondo en la ronda en que alguien pisa la zona
  ZONAS.forEach((z, i) => { if (!i || s.ban[i]) return; const l = c.jug.filter(j => nuevo[j.pid] >= z.desde).sort((a, b) => nuevo[b.pid] - nuevo[a.pid])[0]; if (l) { s.ban[i] = l.pid; s.cue[l.pid].ban++; (s.suma[l.pid].ban ??= []).push(i) } })
  for (const j of c.jug) {
    const u = s.suma[j.pid], C = s.cue[j.pid], a = s.prof[j.pid], b = Math.min(FONDO, nuevo[j.pid] + 50 * (u.ban?.length ?? 0)); s.prof[j.pid] = b
    for (const x of s.cof) if (x.m > a && x.m <= b) { C.cof++; const h = x.h === 'tinta' && c.jug.length < 2 ? 'sonar' : x.h; s.her[j.pid][h]++; (u.cof ??= []).push(h) }
    for (const x of s.via) if (x.m > a && x.m <= b) { C.via.push(x.id); (u.via ??= []).push(x.id) }
  }
  s.raras = baraja(R.r.slice(Math.floor(R.r.length * .7)).filter(r => !cuenta[r.n])).slice(0, 3).sort((a, b) => a.m - b.m).map(r => ({ n: r.n, m: r.m }))
  s.fase = 'revela'; s.hasta = now + 7800; manda(c, now)
}
export const abismo: Juego<S> = {
  crear(jug, op, now) {
    // La inmersión del día sale igual para todos
    let h = op.diaria ? hash('abismo' + hoy(now)) : Math.floor(Math.random() * 2 ** 32); const R = () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 2 ** 32 }, uno = <T>(l: T[]) => l[Math.floor(R() * l.length)]
    const mez = RETOS.map(r => ({ i: r.id, k: R() })).sort((a, b) => a.k - b.k).map(x => x.i), vistos = new Set<string>()
    // Una pregunta por tema como máximo mientras se pueda
    const ids = mez.filter(i => { const t = RETOS[i].tema; if (vistos.has(t)) return false; vistos.add(t); return true }).slice(0, RONDAS); for (const i of mez) if (ids.length < RONDAS && !ids.includes(i)) ids.push(i)
    const varios = jug.length > 1, ev: EventoId[] = Array(RONDAS).fill(''); ev[RONDAS - 1] = 'doble'; if (varios) { const a = R() < .5; ev[2] = a ? 'corona' : 'rapida'; ev[4] = a ? 'rapida' : 'corona' }
    const her: HerrId[] = varios ? ['sonar', 'lastre', 'cambio', 'tinta'] : ['sonar', 'lastre', 'cambio']
    return {
      ids, ev, n: -1, fase: 'entra', hasta: now + 5200, dur: 25e3, prof: Object.fromEntries(jug.map(j => [j.pid, 0])), resp: {}, malas: {}, botT: {}, ban: {}, las: {}, suma: {}, raras: [],
      cof: [350, 1050, 2000, 3200, 4600, 6200, 8200].map(m => ({ m: m + Math.round(R() * 30) * 10, h: uno(her) })),
      via: ZONAS.map((z, i) => { const f = ZONAS[i + 1]?.desde ?? 10000, r = R(), q = r < .58 ? 0 : r < .88 ? 1 : 2; return { m: Math.round((z.desde + (f - z.desde) * (.3 + R() * .5)) / 10) * 10, id: HALLAZGOS.find(x => x.zona === i && x.r === q)!.id } }),
      metas: [0, 1, 2].map(n => uno(METAS.filter(m => m.nivel === n && (varios || !m.multi))).id),
      cue: Object.fromEntries(jug.map(j => [j.pid, { cof: 0, ban: 0, ra: 0, raM: 0, may: 0, gor: 0, sin: 0, via: [] }])), her: Object.fromEntries(jug.map(j => [j.pid, { sonar: 1, lastre: 1, cambio: 0, tinta: 0 }])),
    }
  },
  msg(c, pid, m, now) {
    const s = c.s; if (s.fase !== 'pregunta' || !(pid in s.prof)) return
    if (m.k === 'usa') {
      const h = m.h as HerrId, H = s.her[pid]; if (!['sonar', 'lastre', 'cambio', 'tinta'].includes(h) || !(H[h] > 0)) return; const ya = !!s.resp[pid]
      if (h === 'cambio' ? !ya : h !== 'tinta' && ya) return
      if (h === 'lastre' && s.las[pid]) return
      H[h]--; c.todos({ k: 'her', pid, h, her: H })
      if (h === 'sonar') { const R = RETOS[s.ids[s.n]], l = R.r.slice(Math.floor(R.r.length * .55), Math.ceil(R.r.length * .92)), r = l[Math.floor(Math.random() * l.length)], v = Math.min(3, Math.max(1, Math.round(r.n.length * .3))); c.a(pid, { k: 'pista', p: [...r.n].map((x, i) => i < v || /[^\p{L}\d]/u.test(x) ? x : '_').join(''), m: r.m }) }
      if (h === 'lastre') s.las[pid] = true
      if (h === 'cambio') { delete s.resp[pid]; c.a(pid, { k: 'otra' }); c.todos({ k: 'noya', pid }) }
      return
    }
    if (m.k !== 'resp' || s.resp[pid] || (s.malas[pid] ?? 0) > 40) return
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
        s.resp[j.pid] = { n: r.n, m: r.m, t: s.dur - (s.hasta - now) }; c.todos({ k: 'ya', pid: j.pid })
        if (s.her[j.pid].tinta && j.bot > 1 && Math.random() < .5) { s.her[j.pid].tinta--; c.todos({ k: 'her', pid: j.pid, h: 'tinta', her: s.her[j.pid] }) }
      }
      // Con todas las respuestas dentro quedan dos segundos por si alguien usa Cambio
      if (s.hasta - now > 2200 && c.jug.every(j => s.resp[j.pid] || (!j.bot && !j.ok))) { const puede = c.jug.some(j => !j.bot && s.her[j.pid].cambio > 0); if (!puede) return cierra(c, now); s.hasta = now + 2200; c.todos({ k: 'apura', falta: 2200 }) }
      if (now >= s.hasta) return cierra(c, now)
    }
    if (now < s.hasta) return
    if (s.fase === 'entra') { s.n = 0; abre(c, now) }
    else if (s.fase === 'revela') {
      if (s.n + 1 < RONDAS) { s.n++; abre(c, now) }
      else {
        s.fase = 'fin'
        c.fin(puestos(c.jug.map(j => ({ pid: j.pid, pts: s.prof[j.pid] }))).map(p => { const C = s.cue[p.pid], ok = METAS.filter(m => s.metas.includes(m.id) && m.v(C, p.pts) >= m.n); return { ...p, mejor: p.pts, extra: { mo: ok.reduce((a, m) => a + MONEDAS_META[m.nivel], 0), metas: ok.map(m => m.txt), via: C.via } } }))
      }
    }
  },
  vista: (c, pid, now) => pub(c, now, pid),
}
