import type { Juego, Ctx } from '../tipos'
interface Auto { e: number[], prog: number, fin: number, dnf?: boolean }
interface S { pista: number, vueltas: number, sale: number, autos: Record<string, Auto>, orden: string[], lug: string[], cierra: number, sucio: boolean, ult: number, min: number, fin: boolean }
const MINIMO = 14e3 // nadie completa una vuelta en menos
const acaba = (c: Ctx<S>) => {
  const s = c.s; if (s.fin) return; s.fin = true
  const l = [...c.jug].sort((a, b) => { const x = s.autos[a.pid], y = s.autos[b.pid]; return (x.fin ? 0 : 1) - (y.fin ? 0 : 1) || (x.fin && y.fin ? x.fin - y.fin : y.prog - x.prog) })
  c.fin(l.map((j, i) => ({ pid: j.pid, pos: i + 1, pts: s.autos[j.pid].fin, gano: i === 0 && s.autos[j.pid].fin > 0, mejor: undefined })))
}
const mueve = (c: Ctx<S>, pid: string, de: string, e: any) => {
  if (de !== pid && !(c.jug.find(j => j.pid === de)?.bot && c.jug.find(j => !j.bot && j.ok)?.pid === pid)) return
  const a = c.s.autos[de]; if (a && Array.isArray(e) && e.length === 9 && e.every(Number.isFinite)) { a.e = e; a.prog = e[6]; c.s.sucio = true }
}
export const carreras: Juego<S> = {
  crear(jug, op, now) {
    const pista = [0, 1, 2].includes(+op.pista) ? +op.pista : Math.floor(Math.random() * 3), vueltas = [1, 2, 3, 5].includes(+op.vueltas) ? +op.vueltas : 3
    return { pista, vueltas, sale: now + 9000, autos: Object.fromEntries(jug.map(j => [j.pid, { e: [], prog: 0, fin: 0 }])), orden: jug.map(j => j.pid), lug: [], cierra: 0, sucio: false, ult: 0, min: MINIMO * vueltas, fin: false }
  },
  msg(c, pid, m, now) {
    const s = c.s; if (s.fin) return
    // El anfitrión simula a los bots y habla en su nombre
    if (m.k === 'e' && Array.isArray(m.l)) { for (const x of m.l.slice(0, 12)) if (Array.isArray(x)) mueve(c, pid, x[0], x[1]); return }
    const quien = m.de && c.jug.find(j => j.pid === m.de)?.bot && c.jug.find(j => !j.bot && j.ok)?.pid === pid ? m.de : pid
    const a = s.autos[quien]; if (!a) return
    if (m.k === 'der') return c.suma(pid, 'der')
    if (m.k === 'pod') return c.suma(pid, 'pod')
    if (m.k === 'ev') c.todos({ k: 'ev', de: quien, t: String(m.t).slice(0, 12), a: m.a, p: Array.isArray(m.p) ? m.p.slice(0, 4).map(Number) : undefined })
    else if (m.k === 'meta' && !a.fin && now - s.sale > s.min) {
      a.fin = now - s.sale; const pos = Object.values(s.autos).filter(x => x.fin).length
      c.todos({ k: 'meta', pid: quien, t: a.fin, pos }); if (!s.cierra) s.cierra = now + 25e3
      if (c.jug.every(j => s.autos[j.pid].fin || s.autos[j.pid].dnf)) s.cierra = now + 1800
      else if (c.jug.every(j => j.bot || s.autos[j.pid].fin || s.autos[j.pid].dnf)) s.cierra = Math.min(s.cierra, now + 6000)
    }
  },
  tick(c, now) {
    const s = c.s; if (s.fin) return
    if (s.sucio && now - s.ult > 75) { s.ult = now; s.sucio = false; c.todos({ k: 'e', t: now - s.sale, a: Object.fromEntries(c.jug.filter(j => s.autos[j.pid].e.length).map(j => [j.pid, s.autos[j.pid].e])) }) }
    // Rebases: se comparan los lugares cada medio segundo, ya pasada la salida
    if (now - s.sale > 6000 && Math.floor(now / 500) !== Math.floor((now - 50) / 500)) { const o = c.jug.filter(j => !s.autos[j.pid].fin).sort((a, b) => s.autos[b.pid].prog - s.autos[a.pid].prog).map(j => j.pid); for (const j of c.jug) if (!j.bot && s.lug.includes(j.pid) && o.includes(j.pid)) { const n = s.lug.filter((p, i) => i < s.lug.indexOf(j.pid) && o.indexOf(p) > o.indexOf(j.pid)).length; if (n) c.suma(j.pid, 'reb', n) } s.lug = o }
    if ((s.cierra && now > s.cierra) || now > s.sale + s.vueltas * 150e3) acaba(c)
  },
  sale(c, pid, now) { const a = c.s.autos[pid]; if (a && !a.fin) { a.dnf = true; c.todos({ k: 'fuera', pid }) } if (c.jug.every(j => j.bot || c.s.autos[j.pid].dnf || c.s.autos[j.pid].fin)) c.s.cierra ||= now + 1000 },
  vista(c, _p, now) { const s = c.s; return { pista: s.pista, vueltas: s.vueltas, falta: s.sale - now, orden: s.orden, metas: Object.fromEntries(Object.entries(s.autos).filter(([, a]) => a.fin).map(([k, a]) => [k, a.fin])), autos: Object.fromEntries(Object.entries(s.autos).map(([k, a]) => [k, a.e])) } },
}
