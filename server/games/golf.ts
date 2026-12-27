import { HOYOS, falta, hacia } from '../../shared/hoyos'
import { armar, simula, FUERZA, type Pieza, type V3 } from '../../shared/fisica'
import { baraja, dado, type Ctx, type Juego } from '../tipos'

interface Tiro { de: V3, v: V3, t: number }
interface Bola { p: V3, n: number, est: number, mov: number, dentro: boolean, fin: boolean, fuera: boolean, bT: number, bK: number, bM: number, bV: V3, ult: Tiro | null, extra: number }
interface S { hoyos: number[], h: number, fase: 'juega' | 'tabla' | 'fin', t0: number, hasta: number, b: Record<string, Bola>, pts: Record<string, number>, total: Record<string, number>, tarjeta: Record<string, number[]>, orden: string[], tabla: any[], salio: string[] }
export const TOPE = 8
const L: Pieza[][] = HOYOS.map(h => armar(h.sol))
const arranca = (c: Ctx<S>, now: number, espera: number) => { const s = c.s, H = HOYOS[s.hoyos[s.h]]; s.fase = 'juega'; s.t0 = now + espera; s.hasta = s.t0 + 80e3; s.orden = []; s.tabla = []; s.b = Object.fromEntries(c.jug.map(j => [j.pid, { p: [...H.tee], n: 0, est: 0, mov: 0, dentro: false, fin: s.salio.includes(j.pid), fuera: s.salio.includes(j.pid), bT: s.t0 + 600 + Math.random() * 3500, bK: 0, bM: 1e9, bV: [0, 0, 1], ult: null, extra: 0 }])) }
const vista = (c: Ctx<S>, now: number) => { const s = c.s; return { k: 'hoyo', id: s.hoyos[s.h], pares: s.hoyos.map(i => HOYOS[i].par), h: s.h, n: s.hoyos.length, fase: s.fase, falta: s.t0 - now, resta: s.hasta - now, pts: s.pts, total: s.total, tarjeta: s.tarjeta, tabla: s.tabla, b: Object.fromEntries(Object.entries(s.b).map(([k, b]) => [k, { p: b.p, n: b.n, est: b.est, dentro: b.dentro, fin: b.fin, fuera: b.fuera, tiro: b.mov > now ? b.ult : null }])) } }
const tira = (c: Ctx<S>, pid: string, v: V3, t: number, now: number) => {
  const s = c.s, i = s.hoyos[s.h], b = s.b[pid], r = simula(HOYOS[i], L[i], b.p, v, t, b.est), de = b.p; b.n++; b.ult = { de, v, t }
  if (r.agua) b.n++; else b.p = [r.x, r.y, r.z]
  if (r.dentro) { b.dentro = b.fin = true; s.orden.push(pid); if (s.orden.length === 1) b.extra = 10 } else if (b.n >= TOPE) b.fin = true
  b.est = r.est; b.mov = s.t0 + r.t * 1000 + (r.agua ? 700 : 0); b.bT = b.mov + 500 + Math.random() * 1800; b.bK = 0; b.bM = 1e9
  c.todos({ k: 'tiro', pid, de, v, t, p: b.p, n: b.n, dentro: r.dentro, agua: r.agua, est: b.est, fin: b.fin, dur: r.t - t, primero: b.extra > 0 }); revisa(c, now)
}
const revisa = (c: Ctx<S>, now: number) => {
  const s = c.s; if (s.fase !== 'juega') return; const v = c.jug.filter(j => !s.b[j.pid].fin), ult = Math.max(now, ...Object.values(s.b).map(b => b.mov)); let h = s.hasta
  if (!v.length) h = ult + 1300; else if (v.every(j => j.bot)) h = Math.min(h, ult + 9000)
  if (h < s.hasta) { s.hasta = h; c.todos({ k: 'resta', ms: h - now }) }
}
/** Puntos del hoyo: par vale 60, cada golpe de menos suma 20, y uno solo vale 150. */
export const puntos = (par: number, n: number, dentro: boolean) => !dentro ? 0 : n === 1 ? 150 : Math.max(10, 60 + (par - n) * 20)
const cierra = (c: Ctx<S>, now: number) => {
  const s = c.s, H = HOYOS[s.hoyos[s.h]]
  s.tabla = c.jug.map(j => { const b = s.b[j.pid]; let est = 0; for (let k = 0; k < 3; k++) if (b.est & 1 << k) est++; if (est) c.suma(j.pid, 'est', est); if (b.dentro) { c.suma(j.pid, 'met'); if (b.n <= H.par) c.suma(j.pid, 'par'); if (b.n < H.par) c.suma(j.pid, 'baj'); if (b.n === 1) c.suma(j.pid, 'uno'); if (b.extra) c.suma(j.pid, 'pri') } const g = b.fuera ? 0 : puntos(H.par, b.n, b.dentro) + est * 15 + b.extra, n = b.dentro ? b.n : TOPE; s.pts[j.pid] += g; s.total[j.pid] += n; s.tarjeta[j.pid].push(b.dentro ? b.n : 0); return { pid: j.pid, g, n: b.dentro ? b.n : 0, est, extra: b.extra } }).sort((a, b) => b.g - a.g)
  s.fase = 'tabla'; s.hasta = now + 6000; c.todos({ k: 'tabla', tabla: s.tabla, pts: s.pts, total: s.total, tarjeta: s.tarjeta, resta: 6000, ultima: s.h === s.hoyos.length - 1 })
}
export const golf: Juego<S> = {
  crear(jug, op, now) {
    const n = [3, 6, 9].includes(+op.n) ? +op.n : 6, ceros = () => Object.fromEntries(jug.map(j => [j.pid, 0])), s = { hoyos: n === 9 ? HOYOS.map((_, i) => i) : op.sem ? baraja(HOYOS.map((_, i) => i), dado(op)).slice(0, n) : [0, ...baraja(HOYOS.map((_, i) => i).slice(1)).slice(0, n - 1)].sort((a, b) => a - b), h: 0, pts: ceros(), total: ceros(), tarjeta: Object.fromEntries(jug.map(j => [j.pid, []])), salio: [] } as unknown as S
    arranca({ s, jug } as Ctx<S>, now, 5500); return s
  },
  msg(c, pid, m, now) {
    const s = c.s, b = s.b[pid]; if (m.k !== 'tiro' || !b || b.fin || s.fase !== 'juega' || m.h !== s.h || now < s.t0 - 300 || now < b.mov - 400) return
    const a = +m.a, f = +m.f, t = +m.t, T = (now - s.t0) / 1000; if (![a, f, t].every(Number.isFinite)) return
    tira(c, pid, hacia(a, Math.max(.6, Math.min(FUERZA, f))), Math.max(0, Math.min(T + .3, Math.max(T - 2, t))), now)
  },
  tick(c, now) {
    const s = c.s; if (s.fase === 'fin') return
    if (s.fase === 'tabla') { if (now < s.hasta) return; if (s.h + 1 >= s.hoyos.length) { s.fase = 'fin'; const l = [...c.jug].sort((a, b) => s.pts[b.pid] - s.pts[a.pid]); return c.fin(l.map(j => { const pos = 1 + l.filter(q => s.pts[q.pid] > s.pts[j.pid]).length; return { pid: j.pid, pos, pts: s.pts[j.pid], gano: pos === 1 && s.pts[j.pid] > 0, mejor: s.pts[j.pid] } })) } s.h++; arranca(c, now, 4200); return c.todos(vista(c, now)) }
    if (now > s.hasta) return cierra(c, now)
    let cuota = 5; const i = s.hoyos[s.h], H = HOYOS[i]
    for (const j of c.jug) {
      const b = s.b[j.pid]; if (!j.bot || b.fin || now < b.bT) continue
      // El bot imagina varios tiros para un instante futuro y se queda con el mejor; los buenos imaginan más
      const K = [0, 7, 16, 36][j.bot], t = (b.bT + 1200 - s.t0) / 1000
      while (b.bK < K && cuota > 0) { cuota--; b.bK++; const an = Math.random() < .4 ? Math.atan2(H.copa[0] - b.p[0], H.copa[2] - b.p[2]) + (Math.random() - .5) * .5 : Math.random() * 6.283, v = hacia(an, 1.5 + Math.random() * (FUERZA - 2)), r = simula(H, L[i], b.p, v, t, b.est), d = r.dentro ? -1 : r.agua ? 60 : falta(H, r.x, r.z, r.y); if (d < b.bM) { b.bM = d; b.bV = v } }
      if (b.bK >= K && now >= b.bT + 1200) { const e = [0, .07, .03, .008][j.bot] * (Math.random() * 2 - 1), a = Math.atan2(b.bV[0], b.bV[2]) + e; tira(c, j.pid, hacia(a, Math.hypot(b.bV[0], b.bV[2]) * (1 + e)), t, now) }
    }
  },
  sale(c, pid, now) { const s = c.s, b = s.b[pid]; s.salio.push(pid); if (b && !b.fin) { b.fin = b.fuera = true; c.todos({ k: 'fuera', pid }); revisa(c, now) } },
  vista: (c, _p, now) => vista(c, now),
}
