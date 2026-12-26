import { BARAJAS, EN_BARAJA, PROPIA, CARTA, CARRILES, MANO, TURNOS, VIDA, dura, energia, nuevoLado, piensa, resuelve, type Ev, type Jugada, type Lado } from '../../shared/cartas'
import { azar, baraja, puestos, type Ctx, type Juego } from '../tipos'
interface C { u: number, id: string }
interface S { fase: 'elige' | 'turno' | 'anima' | 'fin', t: number, hasta: number, dur: number, L: [Lado, Lado], pid: [string, string], bar: [string, string], mazo: [C[], C[]], mano: [C[], C[]], en: [number, number], plan: [Jugada[], Jugada[]], ok: [boolean, boolean], bot: [number, number], uid: number, min: [number, number], /** Las barajas que armó cada quien. */ mias?: (string[] | null)[] }
const ELIGE = 25e3, TURNO = 45e3
const toma = (s: S, p: number, n: number) => { for (let i = 0; i < n && s.mazo[p].length && s.mano[p].length < MANO; i++) s.mano[p].push(s.mazo[p].pop()!) }
const quien = (s: S, pid: string | null) => pid === null ? -1 : s.pid.indexOf(pid)
/** Lo que ve cada quien: su mano completa y de la otra solo cuántas cartas hay. */
const pub = (s: S, pid: string | null, now: number) => { const p = quien(s, pid); return { k: 'estado', de: p, fase: s.fase, t: s.t, resta: s.hasta - now, dur: s.dur, L: s.L, pid: s.pid, mia: p >= 0 && s.fase === 'elige' ? s.mias?.[p] ?? null : null, bar: s.fase === 'elige' ? s.bar.map((b, i) => i === p ? b : '') : s.bar, n: s.mano.map(m => m.length), mazo: s.mazo.map(m => m.length), ok: s.ok, mano: p < 0 ? [] : s.mano[p], en: s.en, plan: p < 0 ? [] : s.plan[p] } }
const avisa = (c: Ctx<S>, now: number, pid = '') => { if (pid) return c.a(pid, pub(c.s, pid, now)); c.todos(pub(c.s, null, now)); for (const j of c.jug) if (!j.bot) c.a(j.pid, pub(c.s, j.pid, now)) }
const turno = (c: Ctx<S>, now: number) => {
  const s = c.s; s.t++; s.fase = 'turno'; s.ok = [false, false]; s.plan = [[], []]
  for (const p of [0, 1]) { toma(s, p, (s.t === 1 ? 4 : 1) + s.L[p].roba); s.L[p].roba = 0; s.en[p] = energia(s.t, s.L[p].ext); s.L[p].ext = 0; s.bot[p] = c.jug[p].bot ? now + 2200 + Math.random() * 3800 : 0 }
  s.dur = TURNO; s.hasta = now + TURNO; avisa(c, now)
}
const termina = (c: Ctx<S>) => {
  const s = c.s, v = s.L.map(l => Math.max(0, l.cor)), g = v[0] === v[1] ? -1 : v[0] > v[1] ? 0 : 1; s.fase = 'fin'
  if (g !== -1) { if (s.min[g] >= 10) c.suma(s.pid[g], 'lim'); if (s.t <= 7) c.suma(s.pid[g], 'rap') }
  const r = puestos(s.pid.map((pid, i) => ({ pid, pts: (i === g ? 200 : 0) + v[i] * 10 + (g < 0 ? 0 : s.L[i].baj * 5) }))); r.forEach(x => { const i = s.pid.indexOf(x.pid); x.pos = g < 0 || i === g ? 1 : 2; x.gano = i === g; x.mejor = s.L[i].baj }); c.fin(r)
}
const juega = (c: Ctx<S>, now: number) => {
  const s = c.s, antes = s.L.map(l => ({ baj: l.baj, pod: l.pod, dan: l.dan }))
  for (const p of [0, 1]) { const us = new Set(s.plan[p].map(j => j.u)); s.mano[p] = s.mano[p].filter(x => !us.has(x.u)); s.en[p] -= s.plan[p].reduce((a, j) => a + CARTA.get(j.id)!.c, 0) }
  const ev: Ev[] = resuelve(s.L, s.plan, s.t % 2 ? 0 : 1)
  for (const p of [0, 1]) { const l = s.L[p], pid = s.pid[p]; for (const id of l.vuelve) if (s.mano[p].length < MANO) s.mano[p].push({ u: s.uid++, id }); l.vuelve = []; s.min[p] = Math.min(s.min[p], l.cor); if (s.plan[p].length) c.suma(pid, 'sal', s.plan[p].length); if (l.baj > antes[p].baj) c.suma(pid, 'baj', l.baj - antes[p].baj); if (l.pod > antes[p].pod) c.suma(pid, 'pod', l.pod - antes[p].pod); if (l.dan > antes[p].dan) c.suma(pid, 'cor', l.dan - antes[p].dan) }
  s.fase = 'anima'; s.dur = ev.reduce((a, e) => a + dura(e), 700); s.hasta = now + s.dur
  c.todos({ k: 'resuelve', ev, t: s.t, ms: s.dur, L: s.L, n: s.mano.map(m => m.length) })
}
const valida = (s: S, p: number, j: any): Jugada[] => { const r: Jugada[] = []; let q = s.en[p]; if (Array.isArray(j)) for (const x of j.slice(0, CARRILES)) { const c = s.mano[p].find(y => y.u === x?.u), l = x?.l; if (!c || ![0, 1, 2].includes(l) || r.some(y => y.u === c.u || y.l === l)) continue; const k = CARTA.get(c.id)!.c; if (k > q) continue; q -= k; r.push({ ...c, l }) } return r }
export const cartas: Juego<S> = {
  crear: (jug, _op, now) => ({ fase: 'elige', t: 0, hasta: now + ELIGE, dur: ELIGE, L: [nuevoLado(), nuevoLado()], pid: [jug[0].pid, jug[1].pid], bar: jug.map(j => j.bot ? azar(BARAJAS).id : '') as [string, string], mazo: [[], []], mano: [[], []], en: [0, 0], plan: [[], []], ok: jug.map(j => !!j.bot) as [boolean, boolean], bot: [0, 0], uid: 1, min: [VIDA, VIDA], mias: jug.map(j => j.mazo?.length === EN_BARAJA ? j.mazo : null) }),
  msg(c, pid, m, now) {
    const s = c.s, p = quien(s, pid); if (p < 0) return
    if (m.k === 'baraja' && s.fase === 'elige' && !s.ok[p] && (BARAJAS.some(b => b.id === m.b) || m.b === PROPIA && s.mias?.[p])) { s.bar[p] = m.b; s.ok[p] = true; return avisa(c, now) }
    if (s.fase !== 'turno' || s.ok[p] || m.t !== s.t) return
    if (m.k === 'plan' || m.k === 'listo') { s.plan[p] = valida(s, p, m.j); if (m.k === 'listo') { s.ok[p] = true; c.todos({ k: 'ok', ok: s.ok }) } }
  },
  tick(c, now) {
    const s = c.s; if (s.fase === 'fin') return
    if (s.fase === 'elige') { if (!(s.ok[0] && s.ok[1]) && now < s.hasta) return; for (const p of [0, 1]) { s.bar[p] ||= azar(BARAJAS).id; s.mazo[p] = baraja((s.bar[p] === PROPIA ? s.mias![p]! : BARAJAS.find(b => b.id === s.bar[p])!.cartas).map(id => ({ u: s.uid++, id }))); // Siempre hay algo que jugar en los primeros turnos
      for (const tope of [2, 1]) { const m = s.mazo[p], i = m.findIndex(x => CARTA.get(x.id)!.c <= tope); if (i >= 0) m.push(m.splice(i, 1)[0]) } } return turno(c, now) }
    if (s.fase === 'turno') {
      for (const p of [0, 1]) if (s.bot[p] && now >= s.bot[p]) { s.bot[p] = 0; s.plan[p] = piensa(s.L, p, s.mano[p], s.en[p], c.jug[p].bot); s.ok[p] = true; c.todos({ k: 'ok', ok: s.ok }) }
      if ((s.ok[0] && s.ok[1]) || now >= s.hasta + 400) juega(c, now)
    } else if (now >= s.hasta) { if (s.L.some(l => l.cor <= 0) || s.t >= TURNOS || (!s.L.some(l => l.mesa.some(Boolean)) && !s.mano.some(m => m.length) && !s.mazo.some(m => m.length))) return termina(c); turno(c, now) }
  },
  sale(c, pid) { const s = c.s, p = quien(s, pid); if (s.fase === 'fin' || p < 0) return; s.L[p].cor = 0; if (s.L[1 - p].cor <= 0) s.L[1 - p].cor = 1; termina(c) },
  vista: (c, pid, now) => pub(c.s, pid, now),
}
