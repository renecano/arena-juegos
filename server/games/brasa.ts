import type { Juego, Ctx } from '../tipos'
import { azar, baraja } from '../tipos'
import { PILOTOS } from '../../shared/catalog'
import { COME, F, FAMA, FINAL_MS, FLECHAS_MAX, FOGATA, HELADA, JORNADA, JORNADAS, JUNTA_MS, TALA, PARAJES, RADIO, REBROTA, RECETAS, RECURSOS, RODAR, SALIDA_MS, TIZNADO, TRAMPA, UTILES, acomoda, arbolCerca, borde, choca, crearValle, despejado, helada, momento, velocidad, type Centro, type Recurso, type RecetaId } from '../../shared/brasa'

interface Bot { mx: number, mz: number, tipo: string, pensar: number, rival: number, visto: number, dur: number, px: number, pz: number, tr: number, giro: number, tg: number, pelea: number, paz: number }
interface J {
  pid: string, nombre: string, bot: number, pil: string, asp: string, poder: string, x: number, z: number, a: number, hp: number, calor: number, panza: number, inv: Record<Recurso, number>, util: number, arco: boolean, act: number, flechas: number, trampas: number, abrigo: boolean
  fama: number, tiro: number, atora: number, rueda: number, ult: number, junta: number, nodo: number, arb: number, come: number, tDano: number, prot: number, vivo: boolean, pos: number, ks: number, sal: number, pres: number, tm: number, suc: boolean, frio: boolean, b: Bot | null
}
interface Monton { id: number, x: number, z: number, m: Partial<Record<Recurso, number>>, util: number, fl: number }
interface S {
  fase: 'salida' | 'juega', t0: number, ult: number, seg: number, c: Centro[], j: J[], nod: number[], arb: number[], arbT: number[], ali: number[], nid: number, fog: { id: number, x: number, z: number, q: number, fin: number }[], tra: { id: number, x: number, z: number, q: number, lista: number }[]
  fle: { id: number, q: number, x: number, z: number, vx: number, vz: number, d: number }[], tiz: { id: number, x: number, z: number, a: number, hp: number, tiro: number, r: number, sale: number }[], far: { id: number, x: number, z: number, cae: number, q: number }[], mon: Monton[], apl: Record<string, number>, jor: number, noche: boolean, fin: number, acabo: boolean
}
type C = Ctx<S>
const r1 = (x: number) => Math.round(x * 10) / 10, ang = (a: number) => Math.atan2(Math.sin(a), Math.cos(a)), dist = (a: Centro, b: Centro) => Math.hypot(a.x - b.x, a.z - b.z)
const NIVEL = [null, { ve: 12, reac: 1000, dano: .32, cad: 1.9, err: .2 }, { ve: 15, reac: 620, dano: .5, cad: 1.45, err: .11 }, { ve: 19, reac: 330, dano: .75, cad: 1.12, err: .05 }] as const
const TERMA = PARAJES[0], reloj = (s: S, now: number) => now - s.t0
const mochila = (j: J) => ({ k: 'inv', inv: j.inv, util: j.util, arco: j.arco, act: j.act, flechas: j.flechas, trampas: j.trampas, abrigo: j.abrigo, panza: Math.round(j.panza), fama: Math.round(j.fama), sal: j.sal })
const manda = (c: C, j: J) => { if (!j.bot) c.a(j.pid, mochila(j)) }
const banderas = (j: J, now: number) => (now - j.tDano < 180 ? F.herido : 0) | (j.atora > now ? F.atorado : 0) | (j.frio ? F.frio : 0) | (j.abrigo ? F.abrigo : 0) | (j.junta ? F.junta : 0) | (j.come ? F.come : 0) | (j.rueda > now ? F.rueda : 0)
const da = (j: J, m: Partial<Record<Recurso, number>>) => { let n = 0; for (const [k, v] of Object.entries(m) as [Recurso, number][]) { const q = Math.min(v, RECURSOS[k].max - j.inv[k]); if (q > 0) { j.inv[k] += q; n += q } } return n }
const interrumpe = (j: J) => { j.junta = 0; j.come = 0 }
const enPie = (s: S, k: number, now: number) => s.arbT[k] <= now
/** Un golpe a un árbol: suelta leña y, al último, cae. */
const hachazo = (c: C, j: J, k: number, now: number) => {
  const s = c.s, i = s.j.indexOf(j); if (!enPie(s, k, now)) return; if (s.arb[k] <= 0) s.arb[k] = TALA.vida
  const d = Math.min(s.arb[k], j.util === 2 ? 2 : 1); s.arb[k] -= d; const cae = s.arb[k] <= 0; if (cae) { s.arbT[k] = now + TALA.crece; c.suma(j.pid, 'tal') }
  da(j, { lena: d + (cae ? TALA.extra : 0) }); c.suma(j.pid, 'jun'); c.todos({ k: 'ar', n: k, i, q: s.arb[k], ms: cae ? TALA.crece : 0 }); manda(c, j)
}

const fama = (c: C, j: J, n: number, now: number) => {
  if (!j.vivo) return; j.fama += n
  if (j.fama >= FAMA.lleno) { j.fama -= FAMA.lleno; const s = c.s, a = Math.random() * 6.28, p = acomoda({ x: j.x + Math.cos(a) * 3.4, z: j.z + Math.sin(a) * 3.4 }, .8), f = { id: ++s.nid, x: r1(p.x), z: r1(p.z), cae: now + 4200, q: s.j.indexOf(j) }; s.far.push(f); c.suma(j.pid, 'far'); c.todos({ k: 'far', id: f.id, x: f.x, z: f.z, ms: 4200, q: f.q }) }
}
const suelta = (c: C, x: number, z: number, m: Monton['m'], util = 0, fl = 0) => { const q: Monton = { id: ++c.s.nid, x: r1(x), z: r1(z), m, util, fl }; c.s.mon.push(q); c.todos({ k: '+', m: q }) }
const muere = (c: C, v: J, de: number, w: string, now: number) => {
  const s = c.s, i = s.j.indexOf(v); if (!v.vivo) return
  v.pos = s.j.filter(x => x.vivo).length; v.vivo = false; v.hp = 0; interrumpe(v)
  const m = de >= 0 && de !== i ? s.j[de] : null; if (m) { m.ks++; c.suma(m.pid, 'baj'); if (m.vivo) { m.calor = Math.min(100, m.calor + 35); m.hp = Math.min(100, m.hp + 12) } fama(c, m, FAMA.baja, now); manda(c, m) }
  c.todos({ k: 'x', i, de: m ? de : -1, w, q: v.pos - 1 }); suelta(c, v.x, v.z, { lena: v.inv.lena + 2, piedra: v.inv.piedra, fibra: v.inv.fibra, comida: v.inv.comida + 1 }, v.util, v.flechas + (v.arco ? 2 : 0))
  const vivos = s.j.filter(x => x.vivo); if (!s.fin && (vivos.length <= 1 || !vivos.some(x => !x.bot))) s.fin = now + (vivos.length <= 1 ? 2800 : 4200)
}
const lastima = (c: C, v: J, d: number, de: number, w: string, now: number) => {
  const s = c.s; if (!v.vivo || s.fase !== 'juega' || (s.fin && s.j.filter(x => x.vivo).length <= 1) || v.prot > now && de !== -1) return
  const q = de >= 0 ? s.j[de] : null; if (q?.bot) d *= v.bot ? [.2, .27, .42][s.jor] : NIVEL[q.bot]!.dano; if (v.poder === 'Escudo' && w !== 'frio') d *= .85; d = Math.max(1, Math.round(d))
  v.hp -= d; v.tDano = now; if (w !== 'frio' && w !== 'hambre') { interrumpe(v); c.todos({ k: 'h', i: s.j.indexOf(v), d, de }) }
  if (q && q !== v) { c.suma(q.pid, 'dan', d); fama(c, q, FAMA.golpe, now); if (v.b) { v.b.rival = de; v.b.visto = now; v.b.pensar = Math.min(v.b.pensar, now + 150) } }
  if (v.hp <= 0) muere(c, v, de, w, now)
}
const pega = (c: C, i: number, d: number, de: number, now: number) => { const s = c.s, t = s.tiz[i]; t.hp -= d; c.todos({ k: 'th', id: t.id, d: Math.round(d), de }); if (t.hp <= 0) { s.tiz.splice(i, 1); c.todos({ k: 'tx', id: t.id }); const q = s.j[de]; if (q) { c.suma(q.pid, 'tiz'); fama(c, q, FAMA.tiznado, now); suelta(c, t.x, t.z, { lena: 2 }) } } }

const ataca = (c: C, j: J, a: number, now: number) => {
  const s = c.s, i = s.j.indexOf(j), arco = j.act === 1 && j.arco, U = UTILES[arco ? 3 : j.util]; if (now < j.tiro + U.cad * (j.bot ? NIVEL[j.bot]!.cad : .85) || j.rueda > now) return
  if (arco && j.flechas <= 0) return
  j.tiro = now; j.a = a; interrumpe(j); j.prot = 0; c.todos({ k: 't', i, w: arco ? 3 : j.util, a: Math.round(a * 1000) / 1000 })
  if (arco) { j.flechas--; s.fle.push({ id: ++s.nid, q: i, x: j.x + Math.sin(a) * .6, z: j.z + Math.cos(a) * .6, vx: Math.sin(a) * U.vel!, vz: Math.cos(a) * U.vel!, d: U.alc }); c.todos({ k: 'fl', id: s.nid, q: i, x: r1(j.x), z: r1(j.z), a: Math.round(a * 1000) / 1000 }); manda(c, j); return }
  let dio = false; const d = U.dano * (j.poder === 'Terremoto' ? 1.2 : 1), mg = j.bot ? 0 : .45, da2 = (p: Centro) => { const q = dist(p, j); return q < U.alc + RADIO + mg && (q < 1 || Math.abs(ang(Math.atan2(p.x - j.x, p.z - j.z) - a)) < U.abre + .12) }
  for (const v of [...s.j]) if (v !== j && v.vivo && !(v.rueda > now) && da2(v)) { dio = true; lastima(c, v, d, i, U.id, now) }
  for (let k = s.tiz.length; k--;) if (da2(s.tiz[k])) { dio = true; pega(c, k, d, i, now) }
  if (!dio && !j.bot && j.inv.lena < RECURSOS.lena.max) { const k = arbolCerca(j, q => { const t = crearValle().arboles[q]; return enPie(s, q, now) && Math.abs(ang(Math.atan2(t.x - j.x, t.z - j.z) - a)) < .8 }); if (k >= 0) hachazo(c, j, k, now) }
}
const fabrica = (c: C, j: J, id: RecetaId, now: number): string => {
  const s = c.s, R = RECETAS.find(x => x.id === id), i = s.j.indexOf(j); if (!R) return ''
  for (const [k, v] of Object.entries(R.pide) as [Recurso, number][]) if (j.inv[k] < v) return `Te falta ${RECURSOS[k].n.toLowerCase()}`
  if (id === 'lanza' && j.util >= 1) return 'Ya traes algo igual o mejor'; if (id === 'arco' && j.arco) return 'Ya traes un arco'; if (id === 'abrigo' && j.abrigo) return 'Ya traes abrigo'; if (id === 'flechas' && (!j.arco || j.flechas >= FLECHAS_MAX)) return j.arco ? 'Ya no te caben flechas' : 'Primero necesitas un arco'; if (id === 'trampa' && j.trampas >= TRAMPA.max) return 'Ya traes 3 trampas'
  if (id === 'fogata') { if (PARAJES[2] && dist(j, PARAJES[2]) < PARAJES[2].r * .8) return 'Sobre el hielo no prende'; const p = acomoda({ x: j.x + Math.sin(j.a) * 1.7, z: j.z + Math.cos(j.a) * 1.7 }, .6), mias = s.fog.filter(f => f.q === i); if (mias.length >= FOGATA.max) mias[0].fin = now; const ms = FOGATA.ms * (j.poder === 'Rayo' ? 1.5 : 1), f = { id: ++s.nid, x: r1(p.x), z: r1(p.z), q: i, fin: now + ms }; s.fog.push(f); c.suma(j.pid, 'fog'); c.todos({ k: 'fog', id: f.id, x: f.x, z: f.z, q: i, ms }) }
  for (const [k, v] of Object.entries(R.pide) as [Recurso, number][]) j.inv[k] -= v
  if (id === 'lanza') j.util = 1; if (id === 'arco') { j.arco = true; j.flechas = Math.min(FLECHAS_MAX, j.flechas + 6) } if (id === 'flechas') j.flechas = Math.min(FLECHAS_MAX, j.flechas + 4); if (id === 'abrigo') j.abrigo = true; if (id === 'trampa') j.trampas++
  c.suma(j.pid, 'fab'); fama(c, j, FAMA.fabrica, now); c.todos({ k: 'fab', i, id }); manda(c, j); return ''
}
const ponTrampa = (c: C, j: J, now: number) => { if (!j.trampas) return; j.trampas--; const s = c.s, q = s.j.indexOf(j), t = { id: ++s.nid, x: r1(j.x), z: r1(j.z), q, lista: now + 1200 }; s.tra.push(t); c.a(j.pid, { k: 'tra', id: t.id, x: t.x, z: t.z }); manda(c, j) }
/** Lo que haya más a la mano: farol, montón, alijo o algo que juntar. */
const usa = (c: C, j: J, now: number) => {
  const s = c.s, V = crearValle(), i = s.j.indexOf(j); if (j.junta || j.atora > now) return false
  const f = s.far.findIndex(q => now > q.cae && dist(q, j) < 2.4); if (f >= 0) { const q = s.far.splice(f, 1)[0]; const r = azar([0, 1, 2, 3]); da(j, { lena: 3, comida: 2 }); if (r === 0) { if (j.arco) j.flechas = Math.min(FLECHAS_MAX, j.flechas + 7); else { j.arco = true; j.flechas = 6 } } else if (r === 1) j.abrigo = true; else if (r === 2) j.util = 2; j.hp = Math.min(100, j.hp + 35); j.calor = Math.min(100, j.calor + 40); c.todos({ k: 'far-', id: q.id, i }); manda(c, j); return true }
  const m = s.mon.findIndex(q => dist(q, j) < 2.2); if (m >= 0) { const q = s.mon[m]; da(j, q.m); if (q.util > j.util) j.util = q.util; if (q.fl) j.flechas = Math.min(FLECHAS_MAX, j.flechas + q.fl); s.mon.splice(m, 1); c.todos({ k: '-', id: q.id, i }); manda(c, j); return true }
  const a = V.alijos.findIndex((q, k) => !s.ali[k] && dist(q, j) < 2.5); if (a >= 0) { s.ali[a] = 1; c.suma(j.pid, 'ali'); fama(c, j, FAMA.alijo, now); c.todos({ k: 'ali', a, i }); const u = Math.random(); suelta(c, V.alijos[a].x + (j.x - V.alijos[a].x) * .5, V.alijos[a].z + (j.z - V.alijos[a].z) * .5, { comida: 2, lena: 2, ...(u < .5 ? { fibra: 3 } : { piedra: 3 }) }, u < .42 ? 2 : u < .7 ? 1 : 0, u > .6 ? 6 : 0); return true }
  let k = -1, md = 2.3; V.nodos.forEach((q, n) => { const d = dist(q, j); if (s.nod[n] < now && d < md && j.inv[q.t] < RECURSOS[q.t].max) { md = d; k = n } })
  const empieza = (p: Centro, ms: number, ar: number) => { j.junta = now + ms; j.nodo = ar < 0 ? k : -1; j.arb = ar; j.come = 0; if (j.bot) j.a = Math.atan2(p.x - j.x, p.z - j.z); c.todos({ k: 'ju', i, n: j.nodo, ar, ms }); return true }
  if (k >= 0) return empieza(V.nodos[k], JUNTA_MS, -1)
  const ar = j.inv.lena < RECURSOS.lena.max ? arbolCerca(j, q => enPie(s, q, now)) : -1; return ar >= 0 && empieza(V.arboles[ar], TALA.ms, ar)
}
const come = (c: C, j: J, now: number) => { if (j.inv.comida && !j.come && (j.panza < 96 || j.hp < 100)) { j.come = now + COME.ms; j.junta = 0; c.todos({ k: 'co', i: c.s.j.indexOf(j) }) } }

// ---------- Bots
const piensa = (c: C, j: J, i: number, now: number) => {
  const s = c.s, b = j.b!, N = NIVEL[j.bot]!, V = crearValle(), t = reloj(s, now), m = momento(t), Z = helada(s.c, t), sig = s.c[Math.min(3, m.j + 1)], rs = HELADA[m.j + 1]; b.pensar = now + 260 + Math.random() * 200
  const va = (p: Centro, tipo: string) => { b.mx = p.x; b.mz = p.z; b.tipo = tipo }
  let rv = -1, md = N.ve * (m.osc > .5 ? .75 : 1); s.j.forEach((v, k) => { if (k === i || !v.vivo) return; const d = dist(v, j) - (k === b.rival ? 3 : 0); if (d < md && (d < 4 || despejado(j.x, j.z, v.x, v.z))) { md = d; rv = k } })
  if (rv >= 0) { if (rv !== b.rival || now - b.visto > 3000) b.dur = now + N.reac * (.7 + Math.random() * .6); b.rival = rv; b.visto = now } else if (now - b.visto > 3000 || (b.rival >= 0 && !s.j[b.rival].vivo)) b.rival = -1
  if (j.panza < 50 || j.hp < 55) { if (j.inv.comida && now - j.tDano > 2500 && (rv < 0 || md > 9)) come(c, j, now) }
  const lejos = dist(j, Z) - Z.r + 2.5; if (lejos > 0) return va({ x: Z.x + (Math.random() - .5) * Z.r * .7, z: Z.z + (Math.random() - .5) * Z.r * .7 }, 'huye')
  const ls = dist(j, sig) - rs; if (!m.final && ls > 0 && (m.noche || m.falta / 1000 < ls / 5 + 4)) { const a = Math.random() * 6.28, r = rs * .6 * Math.random(); if (b.tipo !== 'zona') va({ x: sig.x + Math.cos(a) * r, z: sig.z + Math.sin(a) * r }, 'zona'); return }
  // De noche manda el frío
  const fr = [...s.fog].filter(f => dist(f, Z) < Z.r).sort((p, q) => dist(p, j) - dist(q, j))[0], df = fr ? dist(fr, j) : 99
  if ((m.noche || m.final) && j.calor < 62 && df > FOGATA.radio) { if (j.inv.lena >= 3 && df > 16) { if (!fabrica(c, j, 'fogata', now)) return } else if (fr && df < 34) return va({ x: fr.x + (j.x - fr.x) / df * 2.4, z: fr.z + (j.z - fr.z) / df * 2.4 }, 'fuego') }
  const v = b.rival >= 0 ? s.j[b.rival] : null; if (v?.vivo) { const d = dist(v, j); j.act = j.arco && j.flechas > 0 && d > 4.5 ? 1 : 0; if (j.hp < 28 && v.hp > j.hp && d > 3) { const a = Math.atan2(j.x - v.x, j.z - v.z) + (Math.random() - .5); return va(acomoda({ x: j.x + Math.sin(a) * 11, z: j.z + Math.cos(a) * 11 }), 'corre') } if ((v.bot || m.j === 0 && j.bot < 3) && !m.final) { // las peleas tempranas se sueltan a los pocos segundos
      if (now < b.paz) { if (d < 7 && now - j.tDano < 2500) { const a = Math.atan2(j.x - v.x, j.z - v.z) + (Math.random() - .5); return va(acomoda({ x: j.x + Math.sin(a) * 10, z: j.z + Math.cos(a) * 10 }), 'corre') } }
      else if (b.tipo !== 'pelea') b.pelea = now; else if (now - b.pelea > [5000, 7000, 12000][m.j]) { b.paz = now + [16e3, 12e3, 6e3][m.j]; b.tipo = '' }
    }
    const picado = now - j.tDano < 4000 || d < 3.2, bravo = t > 12e3 && (i * 7 + Math.floor(t / 9000) * 5) % 10 < [3, 5, 8][m.j] + (v.bot ? 0 : j.bot - 2); if (((!v.bot && (m.j > 0 || j.bot > 2)) || now > b.paz) && !(j.hp < 48 && !m.final && !picado) && (picado || bravo) && d < (j.act ? 17 : 12) || m.final) { if (j.trampas && d < 6 && Math.random() < .12) ponTrampa(c, j, now); b.tipo = 'pelea'; return } }
  if (b.tipo === 'pelea') b.tipo = ''
  if (!j.junta) { for (const id of ['lanza', 'arco', 'flechas', 'abrigo', 'trampa'] as RecetaId[]) { if (id === 'flechas' && j.flechas > 5) continue; const guarda = m.noche ? 0 : id === 'lanza' ? 0 : 3; if (j.inv.lena - (RECETAS.find(r => r.id === id)!.pide.lena ?? 0) >= guarda && !fabrica(c, j, id, now)) break } }
  if ((m.noche || m.final) && fr && df < FOGATA.radio && j.calor < 90) return va(j, 'fuego')
  // Botín más conveniente
  let w = 34, o: Centro | null = null; const mira = (p: Centro, k: number) => { const d = dist(p, j) * k; if (d < w && dist(p, Z) < Z.r - 1 && (dist(p, sig) < rs || m.falta > 16e3 && !m.noche)) { w = d; o = p } }
  s.far.forEach(q => mira(q, .35)); s.mon.forEach(q => mira(q, .45)); V.alijos.forEach((q, k) => { if (!s.ali[k]) mira(q, .5) }); V.nodos.forEach((q, k) => { if (s.nod[k] < now) { const h = j.inv[q.t], tope = { lena: 7, piedra: j.util ? 2 : 4, fibra: j.arco && j.abrigo ? 3 : 6, comida: 3 }[q.t]; if (h < tope) mira(q, 1 + h * .12) } }); if (j.inv.lena < 5) V.arboles.forEach((q, k) => { if (enPie(s, k, now)) mira(q, 1.35 + j.inv.lena * .12) })
  if (o) { if (dist(o, j) < 1.9) { usa(c, j, now); va(j, 'junta') } else va(o, 'botin'); return }
  if (b.tipo !== 'pasea' || Math.hypot(b.mx - j.x, b.mz - j.z) < 2) { const a = Math.random() * 6.28, r = Math.max(2, Math.min(rs, Z.r) * .8) * Math.sqrt(Math.random()); va(acomoda({ x: sig.x + Math.cos(a) * r, z: sig.z + Math.sin(a) * r }), 'pasea') }
}
const mueveBot = (c: C, j: J, i: number, dt: number, now: number) => {
  const s = c.s, b = j.b!, N = NIVEL[j.bot]!; if (now > b.pensar) piensa(c, j, i, now); if (!j.vivo) return
  const v = b.tipo === 'pelea' && b.rival >= 0 ? s.j[b.rival] : null; let a = -9, k = 1, mira = j.a
  if (v?.vivo) { const d = dist(v, j), av = Math.atan2(v.x - j.x, v.z - j.z), U = UTILES[j.act && j.arco ? 3 : j.util], q = j.act ? 11 : U.alc * .8; mira = av; if (now > b.tg) { b.tg = now + 500 + Math.random() * 900; b.giro = azar([-1, 1, 1, -1, 0]) } a = d > q + .4 ? av + b.giro * (d < 8 ? .35 : .1) : d < q - (j.act ? 4 : 1.1) ? av + Math.PI : av + 1.57 * b.giro; k = d > q + .4 || d < q - 1.1 ? 1 : b.giro ? .55 : 0
    if (now > b.dur && d < U.alc + (j.act ? 0 : .3) && (!j.act || despejado(j.x, j.z, v.x, v.z)) && Math.random() < dt * 9) ataca(c, j, av + (Math.random() - .5) * 2 * N.err, now) }
  else { const t = s.tiz.find(q => dist(q, j) < 3.6); if (t) { j.act = 0; const q = Math.atan2(t.x - j.x, t.z - j.z); mira = q; ataca(c, j, q, now) } const d = Math.hypot(b.mx - j.x, b.mz - j.z); if (d > (b.tipo === 'botin' ? 1.6 : .8)) a = Math.atan2(b.mx - j.x, b.mz - j.z); else if (b.tipo === 'botin') b.pensar = Math.min(b.pensar, now + 40); if (!t && a > -9) mira = a }
  const vel = velocidad(banderas(j, now), j.poder, j.panza) * (j.bot === 1 ? .86 : .94) * k
  if (a > -9 && vel) { for (const g of [0, .5, -.5, 1, -1, 1.6, -1.6]) if (!choca(j.x + Math.sin(a + g) * 1.5, j.z + Math.cos(a + g) * 1.5, RADIO)) { a += g; break } j.x += Math.sin(a) * vel * dt; j.z += Math.cos(a) * vel * dt; acomoda(j) }
  b.tr += dt; if (b.tr > 1) { if (a > -9 && vel && Math.hypot(j.x - b.px, j.z - b.pz) < .5 && b.tipo !== 'pelea') { const q = Math.random() * 6.28; b.mx = j.x + Math.sin(q) * 4; b.mz = j.z + Math.cos(q) * 4; b.tipo = 'pasea'; b.pensar = now + 700 } b.tr = 0; b.px = j.x; b.pz = j.z }
  j.a += ang(mira - j.a) * Math.min(1, dt * 12)
}
const acaba = (c: C) => { const s = c.s; if (s.acabo) return; s.acabo = true; const v = s.j.filter(x => x.vivo).sort((a, b) => b.hp + b.ks * 20 - a.hp - a.ks * 20); v.forEach((x, i) => x.pos = i + 1); c.fin(s.j.filter(x => c.jug.some(q => q.pid === x.pid)).map(x => ({ pid: x.pid, pos: x.pos, pts: x.ks, gano: x.pos === 1, mejor: x.ks }))) }

export const brasa: Juego<S> = {
  crear(jug, _op, now) {
    const V = crearValle(), sit = baraja(V.salidas.map((_, i) => i)), c: Centro[] = [{ x: 0, z: 0 }]
    for (let k = 1; k <= JORNADAS; k++) { const p = c[k - 1], libre = HELADA[k - 1] - HELADA[k]; let q = p; for (let n = 0; n < 60; n++) { const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * libre * .75, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d; if (Math.hypot(x, z) < borde(x, z) - HELADA[k] * .7 && !choca(x, z, 1.5)) { q = { x: r1(x), z: r1(z) }; break } } c.push(q) }
    const j = jug.map((q, i): J => { const p = PILOTOS.find(x => x.id === q.eq.piloto) ?? PILOTOS[0], o = V.salidas[sit[i % sit.length]]
      return { pid: q.pid, nombre: q.nombre, bot: q.bot, pil: p.id, asp: q.eq.aspecto ?? '', poder: p.poder, x: o.x, z: o.z, a: Math.atan2(-o.x, -o.z), hp: 100, calor: 100, panza: 75, inv: { lena: p.poder === 'Rayo' ? 3 : 0, piedra: 0, fibra: 0, comida: 1 }, util: 0, arco: false, act: 0, flechas: 0, trampas: p.poder === 'Aceite' ? 1 : 0, abrigo: false, fama: 0, tiro: 0, atora: 0, rueda: 0, ult: 0, junta: 0, nodo: -1, arb: -1, come: 0, tDano: 0, prot: now + SALIDA_MS + 8000, vivo: true, pos: 0, ks: 0, sal: 0, pres: 1, tm: 0, suc: true, frio: false, b: q.bot ? { mx: 0, mz: 0, tipo: '', pensar: now + SALIDA_MS + Math.random() * 900, rival: -1, visto: 0, dur: 0, px: 0, pz: 0, tr: 0, giro: 1, tg: 0, pelea: 0, paz: 0 } : null } })
    return { fase: 'salida', t0: now + SALIDA_MS, ult: now, seg: 0, c, j, nod: V.nodos.map(() => 0), arb: V.arboles.map(() => TALA.vida), arbT: V.arboles.map(() => 0), ali: V.alijos.map(() => 0), nid: 0, fog: [], tra: [], fle: [], tiz: [], far: [], mon: [], apl: {}, jor: 0, noche: false, fin: 0, acabo: false }
  },
  msg(c, pid, m, now) {
    const s = c.s, j = s.j.find(x => x.pid === pid), num = (x: any): x is number => typeof x === 'number' && Number.isFinite(x); if (s.acabo || s.fase !== 'juega') return
    if (m.k === 'apl') { // quien ya cayó, o solo mira, aplaude a alguien
      const v = s.j[m.i]; if (j?.vivo || !v?.vivo || now < (s.apl[pid] ?? 0)) return; s.apl[pid] = now + FAMA.cadaAplauso; fama(c, v, FAMA.aplauso, now); c.todos({ k: 'apl', i: m.i, n: j?.nombre ?? '' }); manda(c, v); return
    }
    if (!j?.vivo) return
    switch (m.k) {
      case 'm': {
        if (!num(m.x) || !num(m.z) || !num(m.a) || m.s !== j.sal) return
        const dt = Math.min(.6, (now - (j.tm || now - 50)) / 1000); j.tm = now; j.a = m.a; const tope = velocidad(banderas(j, now), j.poder, j.panza) * 1.13 * dt + j.pres, dx = m.x - j.x, dz = m.z - j.z, d = Math.hypot(dx, dz), k = d > tope ? tope / d : 1; j.pres = Math.min(1.3, tope - d * k); j.x += dx * k; j.z += dz * k; acomoda(j)
        if (Math.hypot(j.x - m.x, j.z - m.z) > 1.7) { j.sal++; c.a(pid, { k: 'mueve', x: j.x, z: j.z, sal: j.sal }) } return
      }
      case 'f': if (num(m.a)) ataca(c, j, m.a, now); return
      case 'e': usa(c, j, now); return
      case 'come': come(c, j, now); return
      case 'fab': { const e = fabrica(c, j, m.id, now); if (e) c.a(pid, { k: 'nota', m: e }); return }
      case 'tra': ponTrampa(c, j, now); return
      case 'act': if (m.n === 0 || (m.n === 1 && j.arco)) { j.act = m.n; manda(c, j) } return
      case 'roda': if (now > j.ult + RODAR.cada * .93 && j.atora < now) { j.ult = now; j.rueda = now + RODAR.ms; j.pres += RODAR.dist; interrumpe(j); c.todos({ k: 'roda', i: s.j.indexOf(j) }) } return
    }
  },
  tick(c, now) {
    const s = c.s, V = crearValle(); if (s.acabo) return; const dt = Math.min(.2, (now - s.ult) / 1000); s.ult = now
    if (s.fase === 'salida') { if (now < s.t0) return; s.fase = 'juega'; c.todos({ k: 'ya' }) }
    const t = reloj(s, now), m = momento(t), Z = helada(s.c, t)
    if (m.noche !== s.noche || m.j !== s.jor) {
      if (!m.noche && m.j !== s.jor) { s.ali = s.ali.map(() => 0); s.tiz = []; for (const j of s.j) if (j.vivo) { c.suma(j.pid, 'noc'); fama(c, j, 25, now); manda(c, j) } }
      else if (m.noche) { const n = 3 + m.j * 2; for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, r = Z.r * (.5 + Math.random() * .45), p = acomoda({ x: Z.x + Math.cos(a) * r, z: Z.z + Math.sin(a) * r }); s.tiz.push({ id: ++s.nid, x: p.x, z: p.z, a: 0, hp: TIZNADO.vida, tiro: 0, r: -1, sale: now + 1500 + Math.random() * 9000 }) } }
      s.noche = m.noche; s.jor = m.j; c.todos({ k: 'mom', j: m.j, noche: m.noche, t })
    }
    // Calor, hambre y heridas, dos veces por segundo
    const lento = now - s.seg > 500; if (lento) {
      s.seg = now; for (const j of [...s.j]) if (j.vivo) {
        const fuera = dist(j, Z) > Z.r, fuego = s.fog.some(f => f.fin > now && dist(f, j) < FOGATA.radio), terma = dist(j, TERMA) < 7.5 && !fuera, h = .5
        let d = fuera ? (m.final ? -20 : -13) : m.noche || m.final ? -3.1 - m.j * .5 : 2.6; if (d < 0 && j.abrigo) d *= .5; if (fuego) d = Math.max(d, 0) + (fuera ? 0 : 15); else if (terma) d += 6
        j.calor = Math.max(0, Math.min(100, j.calor + d * h)); j.frio = j.calor < 25; j.panza = Math.max(0, j.panza - .55 * h)
        if (fuera) lastima(c, j, (m.final ? 9 : 4) * h, -1, 'frio', now); else if (j.calor <= 0) lastima(c, j, 4 * h, -1, 'frio', now)
        if (j.vivo && j.panza <= 0) lastima(c, j, 2 * h, -1, 'hambre', now); if (j.vivo && j.panza > 45 && j.calor > 40 && now - j.tDano > 5000) j.hp = Math.min(100, j.hp + 1.6 * h)
      }
      s.fog = s.fog.filter(f => { if (f.fin > now) return true; c.todos({ k: 'fog-', id: f.id }); return false })
    }
    s.j.forEach((j, i) => {
      if (!j.vivo) return; if (j.b) mueveBot(c, j, i, dt, now); if (!j.vivo) return
      if (j.junta && now >= j.junta) { j.junta = 0; const t = V.arboles[j.arb], q = V.nodos[j.nodo]; if (t) { if (dist(t, j) < t.r + TALA.alc + .7) hachazo(c, j, j.arb, now) } else if (q && s.nod[j.nodo] < now && dist(q, j) < 3) { s.nod[j.nodo] = now + REBROTA; da(j, { [q.t]: q.t === 'comida' ? 1 : 2 }); c.suma(j.pid, 'jun'); c.todos({ k: 'nod', n: j.nodo, i, ms: REBROTA }); manda(c, j) } }
      if (j.come && now >= j.come) { j.come = 0; if (j.inv.comida) { const k = j.poder === 'Portal' ? 2 : 1; j.inv.comida--; j.panza = Math.min(100, j.panza + COME.panza * k); j.hp = Math.min(100, j.hp + COME.vida * k); c.suma(j.pid, 'com'); c.todos({ k: 'com', i }); manda(c, j) } }
      const k = s.tra.findIndex(q => q.q !== i && q.lista < now && dist(q, j) < TRAMPA.radio); if (k >= 0 && j.rueda < now) { const q = s.tra.splice(k, 1)[0]; j.atora = now + TRAMPA.ms; c.todos({ k: 'tra-', id: q.id, x: q.x, z: q.z, i }); c.suma(s.j[q.q].pid, 'tra'); lastima(c, j, TRAMPA.dano * (s.j[q.q].poder === 'Aceite' ? 2 : 1), q.q, 'trampa', now) }
      if (lento && !j.bot) manda(c, j)
    })
    // Flechas
    for (let k = s.fle.length; k--;) { const f = s.fle[k], v = UTILES[3].vel! * dt, n = Math.max(1, Math.ceil(v / .5)); let fin = false; for (let q = 0; q < n && !fin; q++) { f.x += f.vx * dt / n; f.z += f.vz * dt / n; f.d -= v / n; const i = s.j.findIndex((x, p) => p !== f.q && x.vivo && !(x.rueda > now) && dist(x, f) < RADIO + (s.j[f.q].bot ? .25 : .5)); if (i >= 0) { fin = true; lastima(c, s.j[i], UTILES[3].dano, f.q, 'arco', now); break } const z = s.tiz.findIndex(x => dist(x, f) < .95); if (z >= 0) { fin = true; pega(c, z, UTILES[3].dano, f.q, now); break } if (f.d <= 0 || choca(f.x, f.z)) fin = true } if (fin) { s.fle.splice(k, 1); c.todos({ k: 'fl-', id: f.id, x: r1(f.x), z: r1(f.z) }) } }
    // Tiznados: buscan a quien ande lejos de la lumbre
    for (const q of s.tiz) {
      if (q.sale > now) continue; const luz = s.fog.find(f => f.fin > now && dist(f, q) < FOGATA.radio + 1.6); let md = TIZNADO.ve, v: J | null = null
      for (const x of s.j) if (x.vivo && !s.fog.some(f => f.fin > now && dist(f, x) < FOGATA.radio)) { const d = dist(x, q) * (x.poder === 'Fantasma' ? 2.6 : 1); if (d < md) { md = d; v = x } }
      let a = q.a, vel = TIZNADO.vel * .35; if (luz) { a = Math.atan2(q.x - luz.x, q.z - luz.z); vel = TIZNADO.vel } else if (v) { a = Math.atan2(v.x - q.x, v.z - q.z); vel = dist(v, q) > 1.5 ? TIZNADO.vel : 0; if (dist(v, q) < 1.9 && now > q.tiro + TIZNADO.cad) { q.tiro = now; c.todos({ k: 'tm', id: q.id }); lastima(c, v, TIZNADO.dano * (v.bot ? .6 : 1), -2, 'tiznado', now) } } else { if (Math.random() < dt * .5) a += (Math.random() - .5) * 2; if (dist(q, Z) > Z.r) a = Math.atan2(Z.x - q.x, Z.z - q.z) }
      q.a = a; q.x += Math.sin(a) * vel * dt; q.z += Math.cos(a) * vel * dt; acomoda(q)
    }
    c.todos({ k: 'e', t: Math.round(t), j: s.j.flatMap((j, i) => j.vivo ? [[i, Math.round(j.x * 50), Math.round(j.z * 50), Math.round(ang(j.a) * 100), banderas(j, now), Math.ceil(j.hp), Math.ceil(j.calor), j.act && j.arco ? 3 : j.util]] : []), z: s.tiz.flatMap(q => q.sale > now ? [] : [[q.id, Math.round(q.x * 50), Math.round(q.z * 50), Math.round(ang(q.a) * 100), Math.ceil(q.hp)]]) })
    const vivos = s.j.filter(x => x.vivo); if (!s.fin && (vivos.length <= 1 || !vivos.some(x => !x.bot))) s.fin = now + 2800; if ((s.fin && now > s.fin) || t > JORNADA * JORNADAS + FINAL_MS + 30e3) acaba(c)
  },
  sale(c, pid, now) { const j = c.s.j.find(x => x.pid === pid); if (j?.vivo) muere(c, j, -1, 'fue', now) },
  vista(c, pid, now) {
    const s = c.s, i = pid ? s.j.findIndex(x => x.pid === pid) : -1, y = s.j[i]
    return { fase: s.fase, t: reloj(s, now), c: s.c, yo: i, j: s.j.map(j => ({ pid: j.pid, nombre: j.nombre, bot: j.bot, pil: j.pil, asp: j.asp, x: j.x, z: j.z, a: j.a, hp: j.hp, calor: j.calor, vivo: j.vivo, ks: j.ks, pos: j.pos, w: j.act && j.arco ? 3 : j.util })), nod: s.nod.map(q => Math.max(0, q - now)), arb: s.arbT.flatMap((q, k) => q > now ? [[k, q - now]] : []), ali: s.ali, fog: s.fog.map(f => ({ ...f, ms: f.fin - now })), tra: s.tra.filter(q => q.q === i).map(({ id, x, z }) => ({ id, x, z })), far: s.far.map(f => ({ ...f, ms: f.cae - now })), mon: s.mon, inv: y ? mochila(y) : null }
  },
}

