import { crearPista, armaPista, salida, puntoDe, piensa, piensaLosetas, nuevaCabeza, RONDAS, CAE_MS, type Cabeza, type Pista } from '../../shared/pistas'
import { nuevoCuerpo, pasoCuerpo, type Cuerpo, type Pieza } from '../../shared/fisica'
import { baraja, dado, type Ctx, type Juego } from '../tipos'

interface Uno { e: number[], c?: Cuerpo, b?: Cabeza, ck: number, fin: number, muerto: number, fuera: boolean, est: number, sem: number }
interface S { rondas: { id: string, sem: number }[], r: number, fase: 'corre' | 'tabla' | 'fin', t0: number, hasta: number, u: Record<string, Uno>, pts: Record<string, number>, gano: Record<string, number>, cae: Record<number, number>, orden: string[], sim: number, ult: number, sucio: boolean, tabla: any[], salio: string[] }
const PUNTOS = [100, 80, 66, 55, 46, 38, 31, 25, 20, 15, 11, 8]
// La pista se arma de la semilla: no viaja en el estado
const cache = new Map<string, { p: Pista, L: Pieza[] }>()
const pista = (s: S) => { const q = s.rondas[s.r], k = q.id + q.sem; let c = cache.get(k); if (!c) { const p = crearPista(q.id, q.sem); c = { p, L: armaPista(p) }; if (cache.size > 40) cache.delete(cache.keys().next().value!); cache.set(k, c) } return c }
const r2 = (x: number) => Math.round(x * 100) / 100
const e = (c: Cuerpo, sem: number) => [r2(c.x), r2(c.y), r2(c.z), r2(c.a), r2(Math.hypot(c.vx, c.vz)), (c.piso ? 1 : 0) | (c.tumbo > 0 ? 2 : 0) | (c.clava > 0 ? 4 : 0), sem]
const listo = (u: Uno) => u.fin > 0 || u.muerto > 0 || u.fuera
const arranca = (c: Ctx<S>, now: number, espera: number) => {
  const s = c.s; s.fase = 'corre'; s.t0 = now + espera; s.cae = {}; s.gano = {}; s.sim = 0; s.tabla = []
  const { p } = pista(s); s.hasta = s.t0 + p.limite * 1000; s.orden = baraja(c.jug.map(j => j.pid))
  s.u = Object.fromEntries(c.jug.map(j => { const q = salida(p, s.orden.indexOf(j.pid), c.jug.length), k = nuevoCuerpo(...q); if (p.tipo === 'losetas') k.a = Math.atan2(-q[0], -q[2]); return [j.pid, { e: e(k, 0), c: j.bot ? k : undefined, b: j.bot ? nuevaCabeza(j.bot) : undefined, ck: 0, fin: 0, muerto: 0, fuera: s.salio.includes(j.pid), est: 0, sem: 0 }] }))
}
const vista = (c: Ctx<S>, now: number) => { const s = c.s; return { k: 'ronda', ...s.rondas[s.r], r: s.r, n: s.rondas.length, fase: s.fase, falta: s.t0 - now, resta: s.hasta - now, pts: s.pts, cae: s.cae, orden: s.orden, tabla: s.tabla, u: Object.fromEntries(Object.entries(s.u).map(([k, u]) => [k, { e: u.e, fin: u.fin, muerto: u.muerto, fuera: u.fuera, est: u.est, ck: u.ck }])) } }
const cierra = (c: Ctx<S>, now: number) => {
  const s = c.s, { p } = pista(s), doble = s.r === s.rondas.length - 1 && s.rondas.length > 1 ? 2 : 1, sup = p.tipo === 'losetas'
  const vale = (pid: string) => { const u = s.u[pid]; return u.fuera ? -1e9 : sup ? (u.muerto || 1e9) : u.fin ? 1e9 - u.fin : u.e[2] }
  const l = c.jug.map(j => j.pid).sort((a, b) => vale(b) - vale(a)); s.tabla = l.map((pid, i) => {
    const u = s.u[pid], lugar = l.findIndex(q => vale(q) === vale(pid)); let g = u.fuera ? 0 : c.jug.length === 1 && sup ? Math.min(100, Math.round((u.muerto || p.limite * 1000) / 500)) : PUNTOS[lugar] ?? 5; if (!sup && !u.fin) g = Math.round(g * .4)
    if (c.op.reto && !sup && u.fin) g = 40 + Math.max(0, Math.round((p.limite - u.fin / 1000) * 1.5)) // contra el reloj: cada segundo cuenta
    let est = 0; for (let k = 0; k < 3; k++) if (u.est & 1 << k) est++
    g = (g + (u.fuera ? 0 : est * 10)) * doble; s.pts[pid] += g; if (!u.fuera && (sup || u.fin)) { if (sup) c.suma(pid, 'los', Math.floor((u.muerto || now - s.t0) / 1000), true); if (lugar < 3) c.suma(pid, 'pod'); if (!lugar) c.suma(pid, 'gan') } return { pid, lugar: i + 1, g, t: sup ? u.muerto : u.fin, est }
  })
  s.fase = 'tabla'; s.hasta = now + 6500; c.todos({ k: 'tabla', tabla: s.tabla, pts: s.pts, doble: doble > 1, resta: 6500, ultima: s.r === s.rondas.length - 1 })
}
const llega = (c: Ctx<S>, pid: string, now: number) => {
  const s = c.s, u = s.u[pid]; u.fin = now - s.t0; c.suma(pid, 'lle'); if (!u.e[6]) c.suma(pid, 'lim'); const n = Object.values(s.u).filter(x => x.fin).length
  c.todos({ k: 'meta', pid, t: u.fin, pos: n }); if (n === 1) { s.hasta = Math.min(s.hasta, now + 30e3); c.todos({ k: 'resta', ms: s.hasta - now }) } revisa(c, now)
}
const muere = (c: Ctx<S>, pid: string, now: number) => { const s = c.s, u = s.u[pid]; if (listo(u)) return; u.muerto = Math.max(1, now - s.t0); c.todos({ k: 'muere', pid, quedan: c.jug.filter(j => !listo(s.u[j.pid])).length }); revisa(c, now) }
const revisa = (c: Ctx<S>, now: number) => {
  const s = c.s; if (s.fase !== 'corre') return; const v = c.jug.filter(j => !listo(s.u[j.pid])), sup = pista(s).p.tipo === 'losetas'; let h = s.hasta
  if (!v.length || (sup && v.length === 1 && c.jug.length > 1)) h = now + 1400; else if (v.every(j => j.bot)) h = Math.min(h, now + (sup ? 9000 : 15e3))
  if (h < s.hasta) { s.hasta = h; c.todos({ k: 'resta', ms: h - now }) }
}
const pisa = (c: Ctx<S>, ids: number[], now: number) => { const s = c.s, l: [number, number][] = []; for (const i of ids) if (s.cae[i] === undefined && now > s.t0) { s.cae[i] = now - s.t0; l.push([i, s.cae[i]]) } if (l.length) c.todos({ k: 'cae', l }) }

export const tropezon: Juego<S> = {
  crear(jug, op, now) {
    const n = [1, 3, 5].includes(+op.n) ? +op.n : 3, R = dado(op), car = baraja(RONDAS.filter(x => x !== 'losetas'), R), l = n === 1 ? [RONDAS.includes(op.ronda) ? op.ronda : R() < .3 ? 'losetas' : car[0]] : n === 3 ? [car[0], 'losetas', car[1]] : [car[0], 'losetas', car[1], 'losetas', car[2]]
    const s = { rondas: l.map(id => ({ id, sem: Math.floor(R() * 1e6) })), r: 0, pts: Object.fromEntries(jug.map(j => [j.pid, 0])), ult: 0, sucio: false, salio: [] } as unknown as S
    arranca({ s, jug } as Ctx<S>, now, 8500); return s
  },
  msg(c, pid, m, now) {
    const s = c.s, u = s.u[pid]; if (!u || s.fase !== 'corre' || m.r !== s.r) return; const { p } = pista(s)
    if (m.k === 'e' && Array.isArray(m.e) && m.e.length === 7 && m.e.every(Number.isFinite)) {
      u.e = m.e; s.sucio = true; if (p.tipo === 'carrera' && m.e[1] > -2) u.ck = Math.max(u.ck, puntoDe(p, m.e[2])); if (Array.isArray(m.p)) pisa(c, m.p.slice(0, 8).filter((i: any) => Number.isInteger(i) && i >= 0 && i < p.sol.length), now)
    } else if (listo(u) || now < s.t0) return
    else if (m.k === 'meta' && p.tipo === 'carrera' && u.e[2] > p.meta - 3 && now - s.t0 > p.meta / 12 * 1000) llega(c, pid, now)
    else if (m.k === 'muere' && p.tipo === 'losetas') muere(c, pid, now)
    else if (m.k === 'est' && p.est[m.i] && !(u.est & 1 << m.i) && Math.hypot(u.e[0] - p.est[m.i][0], u.e[2] - p.est[m.i][2]) < 7) { u.est |= 1 << m.i; c.suma(pid, 'est'); c.todos({ k: 'est', pid, i: m.i }) }
    else if (m.k === 'empuja') { const v = s.u[m.a]; if (!v || listo(v) || Math.hypot(v.e[0] - u.e[0], v.e[2] - u.e[2]) > 4) return; if (!v.c || v.c.inmune <= 0) c.suma(pid, 'emp'); const a = u.e[3], x = Math.sin(a), z = Math.cos(a); if (v.c) { if (v.c.inmune <= 0) Object.assign(v.c, { vx: x * 8, vz: z * 8, vy: 5, tumbo: .7, inmune: 1.2, piso: false }) } else c.a(m.a, { k: 'empujon', de: pid, x, z }); c.todos({ k: 'golpe', pid: m.a, de: pid }) }
  },
  tick(c, now) {
    const s = c.s; if (s.fase === 'fin') return
    if (s.fase === 'tabla') { if (now < s.hasta) return; if (s.r + 1 >= s.rondas.length) { s.fase = 'fin'; const l = [...c.jug].sort((a, b) => s.pts[b.pid] - s.pts[a.pid]); return c.fin(l.map(j => { const pos = 1 + l.filter(q => s.pts[q.pid] > s.pts[j.pid]).length; return { pid: j.pid, pos, pts: s.pts[j.pid], gano: pos === 1 && s.pts[j.pid] > 0, mejor: s.pts[j.pid] } })) } s.r++; arranca(c, now, 6000); return c.todos(vista(c, now)) }
    if (now > s.hasta) return cierra(c, now)
    const { p, L } = pista(s), t = (now - s.t0) / 1000
    if (t > 0) {
      if (s.sim < t - .4) s.sim = t - .05; const viva = (i: number) => s.cae[i] === undefined || now - s.t0 < s.cae[i] + CAE_MS, nuevas: number[] = []
      if (p.tipo === 'losetas' && t > 40) { const k = Math.floor((t - 40) * 3); for (let i = 0; i < k && i < p.sol.length; i++) { const id = (i * 137 + 11) % p.sol.length; if (s.cae[id] === undefined) nuevas.push(id) } }
      while (s.sim + 1 / 60 <= t) {
        s.sim += 1 / 60
        for (const j of c.jug) {
          const u = s.u[j.pid]; if (!u.c || !u.b || u.muerto) continue; const q = u.c
          if (u.fin) { pasoCuerpo(q, { x: 0, z: 0, salta: q.piso && Math.random() < .03, clava: false }, L, s.sim, 1 / 60, x => x.id !== -2); continue }
          if (p.tipo === 'losetas') { pasoCuerpo(q, t < .4 ? { x: 0, z: 0, salta: false, clava: false } : piensaLosetas(p, q, u.b, viva, 1 / 60), L, s.sim, 1 / 60, x => viva(x.id!)); if (q.pisa >= 0) nuevas.push(q.pisa); if (q.y < p.fondo) muere(c, j.pid, now) }
          else {
            if (s.sim < .15 + (3 - j.bot) * .25) continue
            pasoCuerpo(q, piensa(p, L, q, u.b, s.sim, 1 / 60), L, s.sim, 1 / 60, x => x.id !== -2); if (q.y > -2) u.ck = Math.max(u.ck, puntoDe(p, q.z))
            const k = p.check[u.ck]; if (q.y < p.fondo || q.y < k[1] - 9) { Object.assign(q, nuevoCuerpo(k[0] + Math.random() * 3 - 1.5, k[1] + 1.2, k[2])); u.sem++ }
            p.est.forEach((x, i) => { if (!(u.est & 1 << i) && Math.hypot(q.x - x[0], q.y + .8 - x[1], q.z - x[2]) < 1.5) { u.est |= 1 << i; c.todos({ k: 'est', pid: j.pid, i }) } })
            if (q.z > p.meta) llega(c, j.pid, now)
          }
        }
      }
      for (const j of c.jug) { const u = s.u[j.pid]; if (u.c && !u.muerto) { u.e = e(u.c, u.sem); s.sucio = true } } if (nuevas.length) pisa(c, [...new Set(nuevas)], now)
    }
    if (s.sucio && now - s.ult > 70) { s.ult = now; s.sucio = false; c.todos({ k: 'e', a: Object.fromEntries(c.jug.filter(j => !s.u[j.pid].fuera && !s.u[j.pid].muerto).map(j => [j.pid, s.u[j.pid].e])) }) }
  },
  sale(c, pid, now) { const s = c.s, u = s.u[pid]; s.salio.push(pid); if (u && !u.fuera) { u.fuera = !u.fin; c.todos({ k: 'fuera', pid }); revisa(c, now) } },
  vista: (c, _p, now) => vista(c, now),
}
