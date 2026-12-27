import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { SILABAS } from '../../shared/silabas'
import { azar, dado, type Juego, type Ctx } from '../tipos'
let dic: Set<string> | null = null, lista: string[] = []
export const diccionario = () => {
  if (dic) return dic
  const f = [path.join(process.cwd(), 'data/palabras.txt.gz'), path.join(__dirname, '../data/palabras.txt.gz')].find(p => fs.existsSync(p))!
  lista = zlib.gunzipSync(fs.readFileSync(f)).toString('utf8').split('\n'); return dic = new Set(lista)
}
export const limpia = (s: string) => s.toLowerCase().replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ').replace(/[^a-zñ]/g, '')
const ABC = 'abcdefghijlmnopqrstuvz'
interface S { sil: string, turno: string, hasta: number, dur: number, vidas: Record<string, number>, usadas: string[], bien: Record<string, number>, letras: Record<string, string>, ronda: number, fallos: number, muertos: string[], fase: 'entra' | 'juega' | 'fin', botT: number, txt: string, solo: boolean }
const nueva = (s: S, op: Record<string, any>) => { const f = s.ronda < 6 ? 0 : s.ronda < 16 ? .5 : .75, R = dado(op, s.ronda), r = R(); s.sil = azar(r > f ? SILABAS.facil : r > f * .35 ? SILABAS.media : SILABAS.dificil, R) }
const pub = (c: Ctx<S>, now: number) => ({ k: 'estado', sil: c.s.sil, turno: c.s.turno, falta: c.s.hasta - now, dur: c.s.dur, vidas: c.s.vidas, bien: c.s.bien, letras: c.s.letras, ronda: c.s.ronda, fase: c.s.fase, txt: c.s.txt, solo: c.s.solo })
const sigue = (c: Ctx<S>, now: number, cambia: boolean) => {
  const s = c.s, v = c.jug.filter(j => s.vidas[j.pid] > 0)
  if (v.length === 0 || (!s.solo && v.length === 1)) {
    s.fase = 'fin'; for (const j of v) s.muertos.push(j.pid)
    const o = [...s.muertos].reverse()
    c.todos(pub(c, now)); return c.fin(o.map((pid, i) => ({ pid, pos: i + 1, pts: s.bien[pid], gano: i === 0 && (!s.solo || s.bien[pid] >= 8), mejor: s.bien[pid] })))
  }
  const i = c.jug.findIndex(j => j.pid === s.turno); let k = i
  do k = (k + 1) % c.jug.length; while (!(s.vidas[c.jug[k].pid] > 0))
  s.turno = c.jug[k].pid; s.ronda++; s.txt = ''
  if (cambia) { nueva(s, c.op); s.fallos = 0 }
  s.dur = Math.max(5000, 13000 - s.ronda * (s.solo ? 170 : 110)); s.hasta = now + s.dur
  const b = c.jug[k].bot; s.botT = b ? now + 1300 + Math.random() * [0, 7500, 5200, 3200][b] : 0
  c.todos(pub(c, now))
}
const acierta = (c: Ctx<S>, pid: string, p: string, now: number) => {
  const s = c.s; s.usadas.push(p); s.bien[pid]++
  c.suma(pid, 'pal'); c.suma(pid, 'lar', p.length, true); if (s.dur - (s.hasta - now) < 4000) c.suma(pid, 'rap')
  let vida = false; const l = new Set(s.letras[pid]); for (const x of p) if (ABC.includes(x)) l.add(x)
  if (l.size === ABC.length) { l.clear(); if (s.vidas[pid] < 4) s.vidas[pid]++; vida = true; c.suma(pid, 'vid') }
  s.letras[pid] = [...l].join('')
  c.todos({ k: 'bien', pid, p, vida }); sigue(c, now, true)
}
export const bomba: Juego<S> = {
  crear(jug, op, now) {
    diccionario(); const m = (v: any) => Object.fromEntries(jug.map(j => [j.pid, v]))
    const s: S = { sil: '', turno: jug[jug.length - 1].pid, hasta: now + 3500, dur: 13000, vidas: m(3), usadas: [], bien: m(0), letras: m(''), ronda: 0, fallos: 0, muertos: [], fase: 'entra', botT: 0, txt: '', solo: jug.length === 1 }
    nueva(s, op); return s
  },
  msg(c, pid, m, now) {
    const s = c.s; if (s.fase !== 'juega' || s.turno !== pid) return
    const p = limpia(String(m.t ?? '')).slice(0, 24)
    if (m.k === 'esc') { s.txt = p; return c.todos({ k: 'esc', pid, t: p }) }
    if (m.k !== 'pal' || !p) return
    const mal = !p.includes(s.sil) ? 'sil' : s.usadas.includes(p) ? 'usada' : !diccionario().has(p) ? 'no' : ''
    if (mal) return c.todos({ k: 'mal', pid, p, por: mal })
    acierta(c, pid, p, now)
  },
  tick(c, now) {
    const s = c.s; if (s.fase === 'fin') return
    if (s.fase === 'entra') { if (now >= s.hasta) { s.fase = 'juega'; sigue(c, now, true) } return }
    const j = c.jug.find(x => x.pid === s.turno)
    if (j?.bot && s.botT && now >= s.botT) {
      s.botT = 0
      if (Math.random() < [0, .74, .87, .95][j.bot] - Math.max(0, s.ronda - 20) * .006) {
        diccionario(); const i0 = Math.floor(Math.random() * lista.length)
        for (let k = 0; k < lista.length; k++) { const p = lista[(i0 + k) % lista.length]; if (p.length < 11 && p.includes(s.sil) && !s.usadas.includes(p)) return acierta(c, j.pid, p, now) }
      }
    }
    if (now >= s.hasta) {
      const pid = s.turno; s.vidas[pid]--; s.fallos++
      diccionario(); let ej = ''; const i0 = Math.floor(Math.random() * lista.length); for (let k = 0; k < lista.length && !ej; k++) { const p = lista[(i0 + k) % lista.length]; if (p.length < 9 && p.includes(s.sil)) ej = p }
      c.todos({ k: 'bum', pid, vidas: s.vidas[pid], ej }); if (s.vidas[pid] <= 0) s.muertos.push(pid)
      sigue(c, now, s.fallos >= 2 || s.solo)
    }
  },
  sale(c, pid, now) { const s = c.s; if (s.fase === 'fin' || !(s.vidas[pid] > 0)) return; s.vidas[pid] = 0; s.muertos.push(pid); if (s.turno === pid) sigue(c, now, true); else if (c.jug.filter(j => s.vidas[j.pid] > 0).length <= 1) sigue(c, now, true); else c.todos(pub(c, now)) },
  vista: (c, _p, now) => pub(c, now),
}
