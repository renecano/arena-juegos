import { DIBUJOS, EXTRAS, llano } from '../../shared/palabras-dibujo'
import { azar, baraja, puestos, type Ctx, type Juego } from '../tipos'
import { datos, mira } from '../ojo'

/** Trazo: color, grueso y puntos [x, y…] en un papel de 1000x700. Con `r` es un relleno desde el primer punto. */
interface Trazo { c: string, w: number, p: number[], r?: number }
interface Opcion { n: string, a: string[], i: number }
interface S { turnos: string[], i: number, fase: 'elige' | 'dibuja' | 'muestra' | 'fin', hasta: number, dur: number, ops: Opcion[], pal: Opcion | null, tr: Trazo[], np: number, ya: Record<string, number>, pts: Record<string, number>, ve: number[], usadas: string[], plan: { t: number, k: number, x: number, y: number, c: string }[], bot: Record<string, number>, dichas: string[], casa: boolean, solo: boolean, ult: number, aciertos: number }
const CASA = 'casa', LETRA = /[a-zñáéíóúü]/i, COLORES = ['#1d1b26', '#2456d6', '#d1344b', '#137a4a', '#7a35c9', '#b8560f']
const mascara = (s: S) => s.pal ? [...s.pal.n].map((x, i) => !LETRA.test(x) ? x : s.ve.includes(i) ? x : '_').join('') : ''
const quien = (s: S) => s.turnos[s.i]
const pub = (s: S, now: number) => ({ k: 'estado', i: s.i, n: s.turnos.length, de: quien(s), fase: s.fase, resta: s.hasta - now, dur: s.dur, mas: mascara(s), ya: s.ya, pts: s.pts, casa: s.casa, pal: s.fase === 'muestra' ? s.pal?.n : undefined })
const avisa = (c: Ctx<S>, now: number) => { const s = c.s; c.todos(pub(s, now)); if (s.fase === 'elige') c.a(quien(s), { k: 'ops', l: s.ops.map(o => o.n) }); if (s.fase === 'dibuja') c.a(quien(s), { k: 'palabra', p: s.pal!.n }) }
const saca = (s: S, conBots: boolean) => { const l: Opcion[] = []; while (l.length < 3) { const deExtra = !conBots && !s.casa && Math.random() < .4, i = Math.floor(Math.random() * (deExtra ? EXTRAS : DIBUJOS).length), x = (deExtra ? EXTRAS : DIBUJOS)[i], q = { n: x.n, a: x.a, i: deExtra ? -1 : i }; if (!s.usadas.includes(q.n) && !l.some(o => o.n === q.n)) l.push(q) } return l }
const turno = (c: Ctx<S>, now: number) => {
  const s = c.s; while (s.i < s.turnos.length && !s.casa && !c.jug.some(j => j.pid === quien(s) && (j.bot || j.ok))) s.i++
  if (s.i >= s.turnos.length) { s.fase = 'fin'; c.todos(pub({ ...s, i: s.turnos.length - 1 } as S, now)); return c.fin(puestos(c.jug.map(j => ({ pid: j.pid, pts: s.pts[j.pid] }))).map(p => ({ ...p, mejor: p.pts }))) }
  s.tr = []; s.np = 0; s.ya = {}; s.ve = []; s.plan = []; s.dichas = []; s.pal = null; s.aciertos = 0; s.ops = saca(s, c.jug.some(j => j.bot))
  const b = c.jug.find(j => j.pid === quien(s))?.bot; s.fase = 'elige'; s.hasta = now + (s.casa ? 900 : b ? 2600 : 12e3); if (s.casa || b) s.ops = s.ops.filter(o => o.i >= 0).slice(0, 1); avisa(c, now)
}
const empieza = (c: Ctx<S>, k: number, now: number) => {
  const s = c.s, seg = s.dur; s.pal = s.ops[k] ?? s.ops[0]; s.usadas.push(s.pal.n); s.fase = 'dibuja'; s.hasta = now + seg; const b = c.jug.find(j => j.pid === quien(s))?.bot
  if (s.casa || b) { // Un dibujo de verdad, trazo por trazo, a lo largo de la primera parte del turno
    const d = azar<number[][]>(datos().m[s.pal.i]), col = azar(COLORES), tot = d.reduce((n, t) => n + t.length / 2 + 5, 0), paso = Math.min(150, seg * .55 / tot); let t = now + 900
    let y1 = 0, x1 = 0; for (const q of d) for (let i = 0; i < q.length; i += 2) { x1 = Math.max(x1, q[i]); y1 = Math.max(y1, q[i + 1]) } const e = 2.35, ox = 500 - x1 * e / 2, oy = 350 - y1 * e / 2
    d.forEach((q, j) => { for (let i = 0; i < q.length; i += 2) { s.plan.push({ t, k: i ? 1 : 0, x: Math.round(ox + q[i] * e), y: Math.round(oy + q[i + 1] * e), c: col }); t += paso } t += paso * 5 + (j ? 0 : 60) })
  }
  for (const j of c.jug) if (j.bot) s.bot[j.pid] = now + seg * [0, .4, .3, .2][j.bot] * (.8 + Math.random() * .5) + (b ? 5000 : 0)
  c.todos({ k: 'limpia' }); avisa(c, now)
}
const muestra = (c: Ctx<S>, now: number) => {
  const s = c.s; s.fase = 'muestra'; s.hasta = now + 5200; const d = quien(s), otros = c.jug.filter(j => j.pid !== d && (j.bot || j.ok)).length
  if (!s.casa && s.aciertos && otros) { const g = Math.round(280 * s.aciertos / otros / 10) * 10; s.ya[d] = g; s.pts[d] += g } avisa(c, now)
}
const lejos = (a: string, b: string) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + +(a[i - 1] !== b[j - 1])); p = q } return p[b.length] }
const sinArt = (x: string) => x.replace(/^(un|una|unos|unas|el|la|los|las) /, '')
const dice = (c: Ctx<S>, pid: string, txt: string, now: number) => {
  const s = c.s; if (s.fase !== 'dibuja' || !s.pal || pid === quien(s) || s.ya[pid] !== undefined || !c.jug.some(j => j.pid === pid)) return
  const t = sinArt(llano(txt)), l = [s.pal.n, ...s.pal.a].map(llano); if (!t) return
  if (l.some(x => x === t || x.replace(/ /g, '') === t.replace(/ /g, '') || (x.length > 4 && (x + 's' === t || x + 'es' === t || x === t + 's')))) {
    const g = Math.round((100 + 300 * Math.max(0, s.hasta - now) / s.dur) / 10) * 10 + (s.aciertos ? 0 : 50); if (!s.aciertos) { c.suma(pid, 'pri'); if (!s.casa) c.suma(quien(s), 'dib') } c.suma(pid, 'bien'); if (s.dur - (s.hasta - now) < 20e3) c.suma(pid, 'rap'); if (!s.ve.length) c.suma(pid, 'cie'); s.aciertos++; s.ya[pid] = g; s.pts[pid] += g; c.todos({ k: 'bien', pid, g, pts: s.pts, ya: s.ya }); c.a(pid, { k: 'palabra', p: s.pal.n })
    if (c.jug.every(j => j.pid === quien(s) || s.ya[j.pid] !== undefined || (!j.bot && !j.ok))) { s.hasta = Math.min(s.hasta, now + 900); c.todos({ k: 'resta', ms: s.hasta - now }) } return
  }
  const cerca = l.some(x => x.length > 3 && lejos(x, t) <= (x.length > 7 ? 2 : 1)); s.dichas.push(t); c.todos({ k: 'dijo', pid, t: txt, ...(cerca ? { cerca: true } : {}) })
}
const entero = (x: any, a: number, b: number) => Math.max(a, Math.min(b, Math.round(+x) || 0))
export const garabato: Juego<S> = {
  crear(jug, op, now) {
    datos(); const solo = jug.length === 1, n = [1, 2, 3].includes(+op.n) ? +op.n : 2, seg = [45, 60, 80].includes(+op.seg) ? +op.seg : 60
    const s = { turnos: solo ? Array(8).fill(CASA) : Array.from({ length: n }, () => baraja(jug.map(j => j.pid))).flat(), i: 0, dur: (solo ? 40 : seg) * 1000, pts: Object.fromEntries(jug.map(j => [j.pid, 0])), usadas: [], bot: {}, casa: solo, solo, ult: 0, tr: [], np: 0, ya: {}, ve: [], plan: [], dichas: [], pal: null, aciertos: 0, fase: 'elige', hasta: now + 3200, ops: [] } as unknown as S
    s.i = -1; return s
  },
  msg(c, pid, m, now) {
    const s = c.s, mio = quien(s) === pid
    if (m.k === 'a') return dice(c, pid, String(m.t ?? '').replace(/\p{C}/gu, '').trim().slice(0, 40), now)
    if (!mio) return
    if (m.k === 'elige' && s.fase === 'elige' && s.ops[m.i]) return empieza(c, m.i, now)
    if (s.fase !== 'dibuja') return
    if (m.k === 't' && Array.isArray(m.p) && m.p.length >= 2 && m.p.length <= 160 && m.p.length % 2 === 0 && s.np < 9000) {
      const p = m.p.map((x: any, i: number) => entero(x, -20, i % 2 ? 720 : 1020)), c0 = /^#[0-9a-f]{6}$/i.test(m.c) ? m.c : '#1d1b26', w = entero(m.w, 2, 60); s.np += p.length / 2
      if (m.r) s.tr.push({ c: c0, w, p: p.slice(0, 2), r: 1 }); else if (m.n || !s.tr.length || s.tr[s.tr.length - 1].r) s.tr.push({ c: c0, w, p }); else s.tr[s.tr.length - 1].p.push(...p)
      return c.todos({ k: 't', de: pid, n: m.n || m.r ? 1 : 0, r: m.r ? 1 : 0, c: c0, w, p })
    }
    if (m.k === 'borra') { s.tr = []; s.np = 0; return c.todos({ k: 'limpia', de: pid }) }
    if (m.k === 'atras') { s.tr.pop(); return c.todos({ k: 'atras', de: pid }) }
  },
  tick(c, now) {
    const s = c.s; if (s.fase === 'fin') return
    if (now >= s.hasta) { if (s.fase === 'elige' && s.i >= 0) return empieza(c, Math.floor(Math.random() * s.ops.length), now); if (s.fase === 'dibuja') return muestra(c, now); s.i++; return turno(c, now) }
    if (s.fase !== 'dibuja') return
    if (s.plan.length && now - s.ult > 90) {
      s.ult = now; let ac: number[] = [], n = 0, col = ''; const suelta = () => { if (ac.length) c.todos({ k: 't', de: quien(s), n, r: 0, c: col, w: 9, p: ac }); ac = [] }
      while (s.plan.length && s.plan[0].t <= now) { const q = s.plan.shift()!; col = q.c; if (!q.k) { suelta(); n = 1; s.tr.push({ c: q.c, w: 9, p: [q.x, q.y] }); ac = [q.x, q.y] } else { if (!ac.length) n = 0; s.tr[s.tr.length - 1].p.push(q.x, q.y); ac.push(q.x, q.y) } } suelta()
    }
    // Pistas: una letra a media partida y otra cerca del final
    const u = 1 - (s.hasta - now) / s.dur, letras = [...s.pal!.n].map((x, i) => LETRA.test(x) ? i : -1).filter(i => i >= 0), tope = letras.length < 4 ? 1 : letras.length > 8 ? 3 : 2, toca = u > .82 ? 3 : u > .65 ? 2 : u > .45 ? 1 : 0
    if (s.ve.length < Math.min(tope, toca)) { s.ve.push(azar(letras.filter(i => !s.ve.includes(i)))); c.todos({ k: 'pista', mas: mascara(s) }) }
    // Los bots miran los trazos: si el dibujo no se entiende, tampoco ellos lo entienden
    for (const j of c.jug) {
      if (!j.bot || j.pid === quien(s) || s.ya[j.pid] !== undefined || now < s.bot[j.pid]) continue
      s.bot[j.pid] = now + [0, 9000, 6200, 4200][j.bot] * (.7 + Math.random() * .7); const d = s.tr.filter(t => !t.r && t.c !== '#ffffff' && t.p.length >= 4).map(t => t.p); if (!d.length || d.reduce((n, t) => n + t.length, 0) < 16) break
      const o = mira(d), mas = mascara(s), l = DIBUJOS.map((x, i) => ({ x, v: o[i] })).filter(({ x }) => x.n.length === mas.length && !s.dichas.includes(sinArt(llano(x.n))) && [...x.n].every((q, i) => mas[i] === '_' ? LETRA.test(q) : mas[i] === q)).sort((a, b) => b.v - a.v)
      if (!l.length) break; const e = l.slice(0, [0, 6, 4, 2][j.bot]), w = e.map(q => Math.exp((q.v - e[0].v) * .8)), tot = w.reduce((a, b) => a + b, 0); let r = Math.random() * tot, k = 0; while (k < e.length - 1 && (r -= w[k]) > 0) k++
      dice(c, j.pid, e[k].x.n, now); break
    }
  },
  sale(c, pid, now) { const s = c.s; if (quien(s) === pid && (s.fase === 'elige' || s.fase === 'dibuja')) { if (s.pal) muestra(c, now); else { s.i++; turno(c, now) } } },
  vista(c, pid, now) { const s = c.s, sabe = !!pid && (pid === quien(s) || s.ya[pid] !== undefined); return { ...pub(s, now), tr: s.tr, ops: pid === quien(s) && s.fase === 'elige' ? s.ops.map(o => o.n) : undefined, palabra: sabe ? s.pal?.n : undefined } },
}
