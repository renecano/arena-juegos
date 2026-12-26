import type { Juego, Ctx } from '../tipos'
import { azar } from '../tipos'
import { PILOTOS } from '../../shared/catalog'
import { ARMAS, BANDERA as B, BARRIL, BOMBA, CAIDA_MS, COSAS, LUGARES, MAPA_MS, PODERES, R0, RADIO, RAREZAS, RODAR, TORMENTA, acomoda, borde, crearMapa, dentro, enMata, linea, rafaga, velocidad, zonaEn, type CosaId, type Zona } from '../../shared/isla'

interface Slot { w: number, r: number, m: number }
interface Bot { ruta: number[], meta: [number, number] | null, tipo: string, pensar: number, repaso: number, rival: number, visto: number, lado: number, tLado: number, err: number, trabado: number, px: number, pz: number, dur: number }
interface J {
  /** Último bot que le pegó y cuándo: si varios se le van encima a la vez, pegan la mitad. */
  agr?: [number, number]
  pid: string, nombre: string, bot: number, pil: string, asp?: string, poder: string, x: number, z: number, a: number, hp: number, es: number, ar: (Slot | null)[], act: number, tiro: number, rec: number, usa: CosaId | '', usaFin: number, vida: number, escudo: number, bomba: number
  listo: number, inv: number, turbo: number, lento: number, fant: number, visto: number, sal: number, pres: number, tm: number, roda: number, vivo: boolean, pos: number, ks: number, dano: number, H: number[], lag: number, pin: boolean, ult: number, tDano: number, sucio: boolean, b: Bot | null
}
interface Item { id: number, x: number, z: number, w?: number, r?: number, m?: number, c?: CosaId }
interface Bala { q: number, n: number, x: number, z: number, vx: number, vz: number, d: number, w: number, r: number, k: number }
interface S { fase: 'mapa' | 'caida' | 'juega' | 'fin', t: number, ini: number, j: J[], bal: Bala[], cof: number[], bar: number[], it: Item[], nit: number, zona: Zona, char: { x: number, z: number, q: number, fin: number }[], bom: { x: number, z: number, q: number, t: number }[], ray: { x: number, z: number, q: number, t: number }[], cajas: { x: number, z: number, cae: number, ab: boolean }[], ult: number, quema: number, fin: number, acabo: boolean }
type C = Ctx<S>

const r1 = (x: number) => Math.round(x * 10) / 10, NIVEL = [null, { ve: 15, reac: 1000, err: .2, duty: .45, dano: .34 }, { ve: 19, reac: 600, err: .13, duty: .62, dano: .42 }, { ve: 24, reac: 320, err: .055, duty: .95, dano: .62 }] as const
const BOLSA = [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6, 6]
const rareza = (p: number[]) => { let u = Math.random(); for (let i = 0; i < 4; i++) if ((u -= p[i]) < 0) return i; return 0 }
const arma = (p: number[]) => { const w = azar(BOLSA); return { w, r: rareza(p), m: ARMAS[w].carga } }
const cosa = (): CosaId => { const u = Math.random(); return u < .4 ? 'vida' : u < .75 ? 'escudo' : 'bomba' }
const actual = (j: J) => j.ar[j.act], idx = (c: C, pid: string) => c.s.j.findIndex(x => x.pid === pid)
const banderas = (j: J, now: number) => (now - j.tDano < 180 ? B.herido : 0) | (j.inv > now ? B.escudo : 0) | (j.fant > now ? B.invisible : 0) | (j.turbo > now ? B.turbo : 0) | (j.lento > now ? B.lento : 0) | (j.usa ? B.usando : 0) | (j.rec ? B.recargando : 0) | (now - j.visto > 1100 && enMata(j.x, j.z) ? B.mata : 0)

const mochila = (j: J) => ({ k: 'inv', ar: j.ar, act: j.act, vida: j.vida, escudo: j.escudo, bomba: j.bomba, listo: j.listo, rec: j.rec, usa: j.usa, usaFin: j.usaFin, sal: j.sal, now: Date.now() })
const suelta = (c: C, l: Omit<Item, 'id'>[]) => { const v = l.map(x => ({ ...x, x: r1(x.x), z: r1(x.z), id: ++c.s.nit })); c.s.it.push(...v); c.todos({ k: '+', l: v }) }
const riega = (x: number, z: number, l: Partial<Item>[]) => { const a0 = Math.random() * 6.28; return l.map((q, i) => { const p = { x: x + Math.cos(a0 + i / l.length * 6.28) * 1.9, z: z + Math.sin(a0 + i / l.length * 6.28) * 1.9 }; acomoda(p, undefined, .5); return { ...q, ...p } }) }
const mueveA = (c: C, j: J, x: number, z: number, como: string) => { const p = { x, z }; acomoda(p, c.s.bar); const x0 = j.x, z0 = j.z; j.x = p.x; j.z = p.z; j.sal++; j.sucio = true; j.H = []; if (j.b) j.b.ruta = []; c.todos({ k: 'mueve', i: c.s.j.indexOf(j), x: p.x, z: p.z, x0, z0, sal: j.sal, c: como }) }

const muere = (c: C, v: J, de: number, w: number, now: number) => {
  const s = c.s, i = s.j.indexOf(v); if (!v.vivo) return
  v.pos = s.j.filter(x => x.vivo).length; v.vivo = false; v.hp = 0; v.usa = ''
  const m = de >= 0 && de !== i ? s.j[de] : null; if (m) { m.ks++; c.suma(m.pid, 'baj'); if (m.vivo) { m.hp = Math.min(100, m.hp + 20); m.es = Math.min(100, m.es + 15); m.sucio = true } }
  c.todos({ k: 'x', i, de: m ? de : -1, w, q: v.pos - 1 })
  const l: Partial<Item>[] = [...v.ar.filter(Boolean).map(a => ({ ...a! })), ...(['vida', 'escudo', 'bomba'] as const).flatMap(k => Array.from({ length: Math.min(2, v[k]) }, () => ({ c: k })))]
  if (l.length) suelta(c, riega(v.x, v.z, l) as any)
  const vivos = s.j.filter(x => x.vivo)
  if (!s.fin && (vivos.length <= 1 || !vivos.some(x => !x.bot))) s.fin = now + (vivos.length <= 1 ? 2600 : 3800)
}
/** Quita vida; el escudo aguanta primero, salvo contra la tormenta. */
const lastima = (c: C, v: J, d: number, de: number, w: number, now: number, l?: number[][]) => {
  const s = c.s; if (!v.vivo || s.fase !== 'juega' || s.fin && s.j.filter(x => x.vivo).length <= 1) return
  if (w !== -1 && v.inv > now) { l?.push([s.j.indexOf(v), 0, de, 1]); return }
  const q = de >= 0 ? s.j[de] : null; if (q?.bot) { d *= v.bot ? .45 : NIVEL[q.bot]!.dano; if (!v.bot) { if (v.agr && v.agr[0] !== de && now - v.agr[1] < 1500) d *= .5; else v.agr = [de, now] } }
  d = Math.max(1, Math.round(d)); let r = d; if (w !== -1 && v.es > 0) { const e = Math.min(v.es, r); v.es -= e; r -= e }
  v.hp -= r; v.tDano = now; if (q && q !== v) { q.dano += d; c.suma(q.pid, 'dan', d); if (v.b) { v.b.rival = de; v.b.visto = now; v.b.pensar = Math.min(v.b.pensar, now + 200) } }
  const e = [s.j.indexOf(v), d, de, 0]; if (l) l.push(e); else c.todos({ k: 'h', l: [e] })
  if (v.hp <= 0) muere(c, v, de, w, now)
}
const revienta = (c: C, x: number, z: number, radio: number, dano: number, de: number, w: number, now: number, propio = .5) => {
  const l: number[][] = [], s = c.s; c.todos({ k: 'boom', x: r1(x), z: r1(z), r: radio, w }); const muertos: J[] = []
  for (const v of s.j) if (v.vivo) { const d = Math.hypot(v.x - x, v.z - z); if (d < radio + RADIO && linea(x, z, v.x, v.z, -.1)) muertos.push(v) }
  for (const v of muertos) { const d = Math.hypot(v.x - x, v.z - z); lastima(c, v, dano * (1 - .5 * Math.max(0, d - .8) / radio) * (s.j.indexOf(v) === de ? propio : 1), de, w, now, l) }
  if (l.length) c.todos({ k: 'h', l }); const M = crearMapa(); M.barriles.forEach((b, i) => { if (!s.bar[i] && Math.hypot(b.x - x, b.z - z) < radio + .5) barril(c, i, de, now) })
}
const barril = (c: C, i: number, de: number, now: number) => { if (c.s.bar[i]) return; c.s.bar[i] = 1; const b = crearMapa().barriles[i]; c.todos({ k: 'bar', i }); revienta(c, b.x, b.z, BARRIL.radio, BARRIL.dano, de, -2, now, 1) }

const dispara = (c: C, j: J, a: number, n: number, d: number, now: number) => {
  const s = c.s, q = s.j.indexOf(j), sl = actual(j), w = ARMAS[sl?.w ?? 0], r = sl?.r ?? 0; if (now < j.tiro + w.cad * (j.bot ? 1 : .8) || j.rec || j.roda > now) return false
  if (sl && sl.m <= 0) { recarga(c, j, now); return false }
  j.tiro = now; j.visto = now; j.a = a; j.usa = ''; if (j.fant > now) j.fant = 0; j.inv = j.inv > now && !w.vel ? j.inv : j.inv
  c.todos({ k: 't', i: q, w: sl?.w ?? 0, r, a: Math.round(a * 1000) / 1000, n, d: r1(d) })
  if (!sl) { const l: number[][] = []; for (const v of [...s.j]) if (v !== j && v.vivo) { const dx = v.x - j.x, dz = v.z - j.z, dd = Math.hypot(dx, dz), da = Math.atan2(dx, dz) - a; if (dd < w.alc + RADIO && (dd < 1 || Math.abs(Math.atan2(Math.sin(da), Math.cos(da))) < w.abre) && linea(j.x, j.z, v.x, v.z)) lastima(c, v, w.dano, q, 0, now, l) } if (l.length) c.todos({ k: 'h', l }); const M = crearMapa(); M.barriles.forEach((b, i) => { if (!s.bar[i] && Math.hypot(b.x - j.x, b.z - j.z) < 2.4) { const da = Math.atan2(b.x - j.x, b.z - j.z) - a; if (Math.cos(da) > .5) barril(c, i, q, now) } }); return true }
  sl.m--; rafaga(w, a, n).forEach((g, k) => s.bal.push({ q, n, x: j.x + Math.sin(g) * .5, z: j.z + Math.cos(g) * .5, vx: Math.sin(g) * w.vel, vz: Math.cos(g) * w.vel, d: w.arco ? Math.max(3, Math.min(w.alc, d || w.alc)) : w.alc, w: sl.w, r, k }))
  if (sl.m <= 0) recarga(c, j, now); return true
}
const recarga = (c: C, j: J, now: number) => { const sl = actual(j); if (!sl || j.rec || sl.m >= ARMAS[sl.w].carga) return; j.rec = now + ARMAS[sl.w].rec; j.usa = ''; c.a(j.pid, mochila(j)) }
const tira = (c: C, j: J, a: number, d: number, now: number) => { if (!j.bomba || now < j.tiro + 350) return; j.bomba--; j.tiro = now; j.visto = now; j.usa = ''; d = Math.max(1.5, Math.min(BOMBA.alc, d)); const p = { x: j.x + Math.sin(a) * d, z: j.z + Math.cos(a) * d }; acomoda(p, undefined, .3); c.s.bom.push({ ...p, q: c.s.j.indexOf(j), t: now + BOMBA.vuelo + BOMBA.mecha }); c.todos({ k: 'bom', i: c.s.j.indexOf(j), x: r1(p.x), z: r1(p.z) }); c.a(j.pid, mochila(j)) }
const consume = (c: C, j: J, k: CosaId, now: number) => { if (j.usa === k) { j.usa = ''; c.a(j.pid, mochila(j)); return } if ((k !== 'vida' && k !== 'escudo') || !j[k] || (k === 'vida' ? j.hp : j.es) >= 100) return; j.usa = k; j.rec = 0; j.usaFin = now + COSAS[k].ms; c.a(j.pid, mochila(j)) }
const poder = (c: C, j: J, a: number, now: number) => {
  const s = c.s, i = s.j.indexOf(j), p = PODERES[j.poder]; if (!p || now < j.listo) return false
  const otros = s.j.filter(v => v !== j && v.vivo).map(v => ({ v, d: Math.hypot(v.x - j.x, v.z - j.z), da: Math.abs(Math.atan2(Math.sin(Math.atan2(v.x - j.x, v.z - j.z) - a), Math.cos(Math.atan2(v.x - j.x, v.z - j.z) - a))) })).sort((x, y) => x.d - y.d), ev = (m: object = {}) => c.todos({ k: 'pod', i, p: j.poder, ...m })
  if (j.poder === 'Escudo') j.inv = now + p.ms; else if (j.poder === 'Turbo doble') j.turbo = now + p.ms; else if (j.poder === 'Fantasma') { j.fant = now + p.ms }
  else if (j.poder === 'Portal') { let d = 11; const l = (q: number) => { const x = j.x + Math.sin(a) * q, z = j.z + Math.cos(a) * q; return Math.hypot(x, z) < borde(x, z) - 1.5 && !dentro(x, z, .6) }; while (d > 2 && !l(d)) d -= .5; ev(); mueveA(c, j, j.x + Math.sin(a) * d, j.z + Math.cos(a) * d, 'portal') }
  else if (j.poder === 'Terremoto') { ev({ x: j.x, z: j.z }); const l: number[][] = []; for (const { v, d } of otros) if (d < 7.5) { v.lento = now + 2400; lastima(c, v, 20, i, -3, now, l) } if (l.length) c.todos({ k: 'h', l }) }
  else if (j.poder === 'Aceite') { s.char.push({ x: j.x, z: j.z, q: i, fin: now + 13e3 }); ev({ x: r1(j.x), z: r1(j.z) }) }
  else if (j.poder === 'Rayo') { const o = otros.find(o => o.d < 23 && !(o.v.fant > now)); if (!o) { c.a(j.pid, { k: 'nota', m: 'No hay nadie cerca' }); return false } s.ray.push({ x: o.v.x, z: o.v.z, q: i, t: now + 750 }); ev({ x: r1(o.v.x), z: r1(o.v.z) }) }
  else if (j.poder === 'Imán') { const o = otros.find(o => o.d < 15 && o.da < .45 && !(o.v.inv > now)); if (!o) { c.a(j.pid, { k: 'nota', m: 'Apunta a un rival cercano' }); return false } ev({ b: s.j.indexOf(o.v) }); const u = Math.min(1, 2.2 / o.d); mueveA(c, o.v, j.x + (o.v.x - j.x) * u, j.z + (o.v.z - j.z) * u, 'iman'); o.v.lento = now + 700; lastima(c, o.v, 10, i, -3, now) }
  if (['Escudo', 'Turbo doble', 'Fantasma'].includes(j.poder)) ev(); j.listo = now + p.recarga * 1000; if (j.poder !== 'Fantasma') j.visto = now; c.a(j.pid, mochila(j)); return true
}
const toma = (c: C, j: J, it: Item, cambia: boolean) => {
  if (it.c) { if (j[it.c] >= COSAS[it.c].max) return false; j[it.c]++ }
  else { const n = { w: it.w!, r: it.r!, m: it.m! }; let l = j.ar.indexOf(null); if (l < 0) { if (!cambia) return false; l = j.act; suelta(c, [{ x: j.x, z: j.z, ...j.ar[l]! }]) } const vacias = j.ar.every(x => !x); j.ar[l] = n; if (vacias || cambia) j.act = l; j.rec = 0; if (n.m <= 0 && l === j.act) recarga(c, j, Date.now()) }
  c.s.it.splice(c.s.it.indexOf(it), 1); c.todos({ k: '-', id: it.id, i: c.s.j.indexOf(j) }); c.a(j.pid, mochila(j)); return true
}
const abre = (c: C, j: J) => {
  const s = c.s, M = crearMapa(), a = M.cofres.findIndex((q, i) => !s.cof[i] && Math.hypot(q.x - j.x, q.z - j.z) < 2.5)
  if (a >= 0) { s.cof[a] = 1; c.suma(j.pid, 'cof'); c.todos({ k: 'cof', i: a, de: s.j.indexOf(j) }); suelta(c, riega(M.cofres[a].x, M.cofres[a].z, [arma([.3, .4, .24, .06]), { c: cosa() }, { c: Math.random() < .5 ? 'escudo' : cosa() }]) as any); return true }
  const k = s.cajas.findIndex(q => !q.ab && Date.now() > q.cae && Math.hypot(q.x - j.x, q.z - j.z) < 2.7)
  if (k >= 0) { s.cajas[k].ab = true; c.todos({ k: 'caj', i: k }); const w = azar(BOLSA); suelta(c, riega(s.cajas[k].x, s.cajas[k].z, [{ w: 7, r: 3, m: ARMAS[7].carga }, { w, r: 3, m: ARMAS[w].carga }, { c: 'escudo' }, { c: 'escudo' }, { c: 'vida' }, { c: 'bomba' }]) as any); return true }
  const it = s.it.filter(x => x.w != null).map(x => ({ x, d: Math.hypot(x.x - j.x, x.z - j.z) })).filter(x => x.d < 2.3).sort((p, q) => p.d - q.d)[0]; return it ? toma(c, j, it.x, true) : false
}

// ---------- Tormenta: cada círculo cae dentro del anterior y sobre tierra
const sigueZona = (z: Zona | null, now: number): Zona => {
  const f = z ? z.f + 1 : 0, x0 = z?.x1 ?? 0, z0 = z?.z1 ?? 0, r0 = z?.r1 ?? R0, T = TORMENTA[f], r = T?.r ?? 0; let x1 = x0, z1 = z0
  for (let k = 0; k < 60; k++) { const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * (r0 - r) * (f ? .85 : .55), x = x0 + Math.cos(a) * d, y = z0 + Math.sin(a) * d; if (Math.hypot(x, y) < borde(x, y) - Math.max(8, r * .5) && !dentro(x, y, 1)) { x1 = x; z1 = y; break } }
  return { f, t0: now, x0, z0, r0, x1: r1(x1), z1: r1(z1), r1: r }
}

// ---------- Rutas de los bots: A* sobre una rejilla de 2 metros
const G = 96, CG = 2, aCel = (v: number) => Math.max(0, Math.min(G - 1, Math.floor((v + G) / CG))), deCel = (i: number) => i * CG - G + CG / 2; let paso: Uint8Array | null = null
const rejilla = () => { if (paso) return paso; paso = new Uint8Array(G * G); for (let b = 0; b < G; b++) for (let a = 0; a < G; a++) { const x = deCel(a), z = deCel(b); paso[b * G + a] = +(Math.hypot(x, z) < borde(x, z) - 2 && !dentro(x, z, .7)) } return paso }
const ruta = (x0: number, z0: number, x1: number, z1: number): number[] => {
  if (linea(x0, z0, x1, z1, .6, false)) return [x1, z1]
  const P = rejilla(), cerca = (x: number, z: number) => { const a = aCel(x), b = aCel(z); for (let r = 0; r < 5; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const u = a + i, v = b + j; if (u >= 0 && v >= 0 && u < G && v < G && P[v * G + u]) return v * G + u } return -1 }
  const s = cerca(x0, z0), t = cerca(x1, z1); if (s < 0 || t < 0) return [x1, z1]
  const g = new Float32Array(G * G).fill(1e9), de = new Int32Array(G * G).fill(-1), hp: number[] = [], hk: number[] = [], tx = t % G, tz = (t / G) | 0, H = (n: number) => { const a = Math.abs(n % G - tx), b = Math.abs(((n / G) | 0) - tz); return Math.max(a, b) + .41 * Math.min(a, b) }
  const mete = (n: number, k: number) => { let i = hp.length; hp.push(n); hk.push(k); while (i) { const p = (i - 1) >> 1; if (hk[p] <= k) break; hp[i] = hp[p]; hk[i] = hk[p]; i = p } hp[i] = n; hk[i] = k }
  const saca = () => { const r = hp[0], n = hp.pop()!, k = hk.pop()!; if (hp.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= hp.length) break; if (c + 1 < hp.length && hk[c + 1] < hk[c]) c++; if (hk[c] >= k) break; hp[i] = hp[c]; hk[i] = hk[c]; i = c } hp[i] = n; hk[i] = k } return r }
  g[s] = 0; mete(s, H(s)); let vueltas = 0
  while (hp.length && vueltas++ < 6000) { const n = saca(); if (n === t) break; const a = n % G, b = (n / G) | 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (i || j) { const u = a + i, v = b + j, m = v * G + u; if (u < 0 || v < 0 || u >= G || v >= G || !P[m] || (i && j && (!P[b * G + u] || !P[v * G + a]))) continue; const c = g[n] + (i && j ? 1.414 : 1); if (c < g[m]) { g[m] = c; de[m] = n; mete(m, c + H(m)) } } }
  if (de[t] < 0) return [x1, z1]; const l: [number, number][] = [[x1, z1]]; for (let n = t; n >= 0 && n !== s; n = de[n]) l.push([deCel(n % G), deCel((n / G) | 0)]); l.reverse()
  const r: number[] = []; let x = x0, z = z0; for (let i = 0; i < l.length;) { let k = i; while (k + 1 < l.length && k - i < 12 && linea(x, z, l[k + 1][0], l[k + 1][1], .6, false)) k++; r.push(...l[k]); [x, z] = l[k]; i = k + 1 } return r
}

const piensa = (c: C, j: J, i: number, now: number) => {
  const s = c.s, b = j.b!, N = NIVEL[j.bot]!, M = crearMapa(), Z = zonaEn(s.zona, now), sl = actual(j), T = TORMENTA[Math.min(s.zona.f, 4)], armado = j.ar.some(Boolean), falta = s.zona.t0 + T.espera * 1000 - now
  b.pensar = now + 260 + Math.random() * 160
  // ¿A quién ve?
  let rv = -1, md = 1e9; s.j.forEach((v, k) => { if (k === i || !v.vivo) return; const d = Math.hypot(v.x - j.x, v.z - j.z), f = banderas(v, now), oculto = (f & (B.mata | B.invisible)) && d > 3.2; if (d > N.ve || oculto || !linea(j.x, j.z, v.x, v.z)) return; const p = d + (k === b.rival ? -4 : 0) + (v.hp < 40 ? -2 : 0); if (p < md) { md = p; rv = k } })
  if (rv >= 0) { if (rv !== b.rival || now - b.visto > 2500) b.dur = now + N.reac * (.7 + Math.random() * .6); b.rival = rv; b.visto = now } else if (now - b.visto > 3500 || (b.rival >= 0 && !s.j[b.rival].vivo)) b.rival = -1
  const v = b.rival >= 0 ? s.j[b.rival] : null, d = v ? Math.hypot(v.x - j.x, v.z - j.z) : 99, fuera = Math.hypot(j.x - Z.x, j.z - Z.z) > Z.r - 2, lejos = Math.hypot(j.x - s.zona.x1, j.z - s.zona.z1) - s.zona.r1
  const ve = (x: number, z: number, tipo: string) => { if (b.meta && b.tipo === tipo && Math.hypot(b.meta[0] - x, b.meta[1] - z) < 2 && b.ruta.length && now < b.repaso) return; b.meta = [x, z]; b.tipo = tipo; b.ruta = ruta(j.x, j.z, x, z); b.repaso = now + 3000 + Math.random() * 1500 }
  if (j.ar[0] && j.ar[1] && v) { const k = (d < 8 ? [3, 2, 1, 4, 6, 7, 5] : d < 17 ? [4, 2, 1, 6, 7, 5, 3] : [5, 4, 6, 1, 7, 2, 3]), p0 = k.indexOf(j.ar[0].w), p1 = k.indexOf(j.ar[1].w), q = p0 <= p1 ? 0 : 1; if (q !== j.act && !j.rec) { j.act = q } } else if (!sl && armado) j.act = j.ar[0] ? 0 : 1
  if (fuera || (lejos > 0 && falta < lejos / 6 * 1000 + 3500)) { const a = Math.atan2(j.x - s.zona.x1, j.z - s.zona.z1) + (Math.random() - .5), r = s.zona.r1 * .7 * Math.random(); if (b.tipo !== 'zona' || !b.ruta.length) ve(s.zona.x1 + Math.sin(a) * r, s.zona.z1 + Math.cos(a) * r, 'zona'); if (fuera && now > j.listo && ['Turbo doble', 'Portal'].includes(j.poder) && b.ruta.length) poder(c, j, Math.atan2(b.ruta[0] - j.x, b.ruta[1] - j.z), now); return }
  if (!v || (d > 14 && now - b.visto > 1200)) { if (j.hp < 60 && j.vida && !j.usa) consume(c, j, 'vida', now); else if (j.es < 55 && j.escudo && !j.usa) consume(c, j, 'escudo', now); else if (sl && sl.m < ARMAS[sl.w].carga * .5) recarga(c, j, now) }
  if (v && (armado || d < 5)) {
    const w = ARMAS[sl?.w ?? 0], q = sl ? Math.min(w.alc * .6, 13) : 1.6
    if (now > b.dur && now > j.listo && Math.random() < .12 * j.bot) { const a = Math.atan2(v.x - j.x, v.z - j.z), p = j.poder; if (p === 'Escudo' ? j.hp < 60 : p === 'Terremoto' ? d < 7 : p === 'Aceite' ? d < 6 : p === 'Imán' ? d < 14 && d > 4 && (sl?.w === 3 || !sl) : p === 'Portal' ? j.hp < 35 : p === 'Turbo doble' ? j.hp < 45 : p === 'Fantasma' ? j.hp < 50 : true) poder(c, j, p === 'Portal' ? a + Math.PI : a, now) }
    if (j.bomba && d > 6 && d < 14 && now > b.dur && Math.random() < .07 * j.bot) tira(c, j, Math.atan2(v.x - j.x, v.z - j.z) + (Math.random() - .5) * N.err, d, now)
    if (j.hp < 30 && j.vida && d > 7 && Math.random() < .3 * j.bot) { const a = Math.atan2(j.x - v.x, j.z - v.z); ve(j.x + Math.sin(a) * 12, j.z + Math.cos(a) * 12, 'huye'); return }
    if (rv < 0 || d > q * 1.35) ve(v.x, v.z, 'caza'); else { if (b.tipo !== 'pelea') b.ruta = []; b.tipo = 'pelea' } return
  }
  if (b.tipo === 'pelea' || b.tipo === 'caza') { b.ruta = []; b.tipo = '' }
  // Botín
  const rng = armado ? 26 : 70, quiere = (x: Item) => x.c ? j[x.c] < COSAS[x.c].max : !j.ar[0] || !j.ar[1]
  let m = 1e9, o: [number, number, string] | null = null; for (const x of s.it) { const e = Math.hypot(x.x - j.x, x.z - j.z) * (x.w != null && !armado ? .7 : 1); if (e < rng && e < m && quiere(x) && Math.hypot(x.x - s.zona.x1, x.z - s.zona.z1) < s.zona.r1 + (falta > 14e3 ? 30 : 2)) { m = e; o = [x.x, x.z, 'botin'] } }
  M.cofres.forEach((x, k) => { const e = Math.hypot(x.x - j.x, x.z - j.z); if (!s.cof[k] && e < rng && e < m && Math.hypot(x.x - s.zona.x1, x.z - s.zona.z1) < s.zona.r1 + (falta > 14e3 ? 30 : 2)) { m = e; o = [x.x, x.z, 'cofre'] } }); s.cajas.forEach(x => { const e = Math.hypot(x.x - j.x, x.z - j.z); if (!x.ab && e < 40 && e * .6 < m) { m = e * .6; o = [x.x, x.z, 'cofre'] } })
  if (o) { if (o[2] === 'cofre' && m < 2.4) abre(c, j); else ve(...(o as [number, number, string])); return }
  if (!b.ruta.length || b.tipo !== 'pasea') { const a = Math.random() * 6.28, r = Math.max(3, s.zona.r1 * .8) * Math.sqrt(Math.random()); let x = s.zona.x1 + Math.cos(a) * r, z = s.zona.z1 + Math.sin(a) * r; if (Math.random() < .35) { const mt = M.matas.filter(q => Math.hypot(q.x - s.zona.x1, q.z - s.zona.z1) < s.zona.r1); if (mt.length) { const q = azar(mt); x = q.x; z = q.z } } ve(x, z, 'pasea') }
}
const mueveBot = (c: C, j: J, i: number, dt: number, now: number) => {
  const s = c.s, b = j.b!, N = NIVEL[j.bot]!; if (now > b.pensar) piensa(c, j, i, now)
  let dx = 0, dz = 0; const v = b.rival >= 0 ? s.j[b.rival] : null, d = v ? Math.hypot(v.x - j.x, v.z - j.z) : 99
  while (b.ruta.length && Math.hypot(b.ruta[0] - j.x, b.ruta[1] - j.z) < (b.ruta.length > 2 ? .9 : .7)) b.ruta.splice(0, 2)
  if (b.ruta.length) { const l = Math.hypot(b.ruta[0] - j.x, b.ruta[1] - j.z); dx = (b.ruta[0] - j.x) / l; dz = (b.ruta[1] - j.z) / l }
  else if (b.tipo === 'pelea' && v && d > .01) { if (now > b.tLado) { b.tLado = now + 500 + Math.random() * 1100; b.lado = Math.random() < .5 ? -1 : 1; if (Math.random() < .2) b.lado = 0 } const sl = actual(j), q = sl ? Math.min(ARMAS[sl.w].alc * .55, 12) : 1.4, ux = (v.x - j.x) / d, uz = (v.z - j.z) / d, k = d > q + 1 ? 1 : d < q - 2 ? -1 : 0, ld = sl ? b.lado : 0; dx = ux * k + uz * ld; dz = uz * k - ux * ld; const l = Math.hypot(dx, dz); if (l) { dx /= l; dz /= l } }
  else if (b.tipo !== 'pelea') b.pensar = Math.min(b.pensar, now + 50)
  const f = banderas(j, now), k = velocidad(f, !actual(j)) * (j.bot === 1 ? .86 : .95) * dt; j.x += dx * k; j.z += dz * k; acomoda(j, s.bar); if (dx || dz) j.sucio = true
  b.trabado += dt; if (b.trabado > .8) { if ((dx || dz) && Math.hypot(j.x - b.px, j.z - b.pz) < .5) { b.ruta = []; b.meta = null; const a = Math.random() * 6.28; if (b.tipo !== 'pelea') { b.ruta = [j.x + Math.sin(a) * 3, j.z + Math.cos(a) * 3]; b.repaso = 0; b.pensar = now + 500 } } b.trabado = 0; b.px = j.x; b.pz = j.z }
  let a = dx || dz ? Math.atan2(dx, dz) : j.a
  if (v?.vivo && now - b.visto < 700 && d < N.ve + 4) {
    const sl = actual(j), w = ARMAS[sl?.w ?? 0], tv = w.vel ? d / w.vel : 0, vx = v.H.length > 6 ? (v.x - v.H[1]) / Math.max(.05, (now - v.H[0]) / 1000) : 0, vz = v.H.length > 6 ? (v.z - v.H[2]) / Math.max(.05, (now - v.H[0]) / 1000) : 0, pre = j.bot / 3
    if (Math.random() < dt * 4) b.err = (Math.random() - .5) * 2 * N.err; a = Math.atan2(v.x + vx * tv * pre - j.x, v.z + vz * tv * pre - j.z) + b.err; j.sucio = true
    if (now > b.dur && d < w.alc + .4 && !j.usa && Math.random() < N.duty * dt * 14 && linea(j.x, j.z, v.x, v.z)) { j.a = a; dispara(c, j, a, (Math.random() * 1e6) | 0, d, now) }
  } else if (b.tipo === 'botin' || b.tipo === 'cofre') for (let q = 0, B = crearMapa().barriles; q < B.length; q++) if (!s.bar[q] && Math.hypot(B[q].x - j.x, B[q].z - j.z) < 1.5) b.pensar = now
  const da = Math.atan2(Math.sin(a - j.a), Math.cos(a - j.a)); j.a += da * Math.min(1, dt * 14)
}

const acaba = (c: C) => { const s = c.s; if (s.acabo) return; s.acabo = true; s.fase = 'fin'; const v = s.j.filter(x => x.vivo).sort((a, b) => b.hp + b.es + b.ks * 20 - a.hp - a.es - a.ks * 20); v.forEach((x, i) => x.pos = i + 1); c.fin(s.j.filter(x => c.jug.some(q => q.pid === x.pid)).map(x => ({ pid: x.pid, pos: x.pos, pts: x.ks, gano: x.pos === 1, mejor: x.ks }))) }
export const royale: Juego<S> = {
  crear(jug, _op, now) {
    const M = crearMapa(), usados: number[] = []
    const j = jug.map((q): J => { const p = PILOTOS.find(x => x.id === q.eq.piloto) ?? PILOTOS[0]; let sitio = M.sueltos[0]; for (let k = 0; k < 40; k++) { const i = Math.floor(Math.random() * M.sueltos.length); sitio = M.sueltos[i]; if (!usados.some(u => Math.hypot(M.sueltos[u].x - sitio.x, M.sueltos[u].z - sitio.z) < 15)) { usados.push(i); break } }
      return { pid: q.pid, nombre: q.nombre, bot: q.bot, pil: p.id, asp: q.eq.aspecto, poder: p.poder, x: sitio.x, z: sitio.z, a: 0, hp: 100, es: 0, ar: [null, null], act: 0, tiro: 0, rec: 0, usa: '', usaFin: 0, vida: 0, escudo: 0, bomba: 0, listo: 0, inv: 0, turbo: 0, lento: 0, fant: 0, visto: 0, sal: 0, pres: 1, tm: 0, roda: 0, vivo: true, pos: 0, ks: 0, dano: 0, H: [], lag: 180, pin: false, ult: 0, tDano: 0, sucio: true, b: q.bot ? { ruta: [], meta: null, tipo: '', pensar: 0, repaso: 0, rival: -1, visto: 0, lado: 1, tLado: 0, err: 0, trabado: 0, px: 0, pz: 0, dur: 0 } : null } })
    let nit = 0; const it: Item[] = M.sueltos.filter(() => Math.random() < .8).map(p => ({ id: ++nit, x: r1(p.x), z: r1(p.z), ...(Math.random() < .62 ? arma([.6, .3, .09, .01]) : { c: cosa() }) }))
    return { fase: 'mapa', t: now + MAPA_MS, ini: 0, j, bal: [], cof: M.cofres.map(() => 0), bar: M.barriles.map(() => 0), it, nit, zona: { ...sigueZona(null, now), t0: now + MAPA_MS + CAIDA_MS }, char: [], bom: [], ray: [], cajas: [], ult: now, quema: 0, fin: 0, acabo: false }
  },
  msg(c, pid, m, now) {
    const s = c.s, i = idx(c, pid), j = s.j[i]; if (!j || !j.vivo || s.acabo) return; const num = (x: any) => typeof x === 'number' && Number.isFinite(x)
    if (m.k === 'pin') { if (s.fase === 'mapa' && num(m.x) && num(m.z)) { const p = { x: m.x, z: m.z }, d = Math.hypot(p.x, p.z), b = borde(p.x, p.z) - 5; if (d > b) { p.x *= b / d; p.z *= b / d } acomoda(p, s.bar); j.x = p.x; j.z = p.z; j.pin = true; c.todos({ k: 'pin', i, x: r1(j.x), z: r1(j.z) }) } return }
    if (s.fase !== 'juega') return
    switch (m.k) {
      case 'm': {
        if (!num(m.x) || !num(m.z) || !num(m.a) || m.s !== j.sal) return
        const dt = Math.min(.6, (now - (j.tm || now - 50)) / 1000); j.tm = now; j.a = m.a; if (num(m.l)) j.lag = Math.max(60, Math.min(380, m.l)); j.sucio = true
        const tope = velocidad(banderas(j, now), !actual(j)) * 1.12 * dt + j.pres, dx = m.x - j.x, dz = m.z - j.z, d = Math.hypot(dx, dz), k = d > tope ? tope / d : 1; j.pres = Math.min(1.4, tope - d * k); j.x += dx * k; j.z += dz * k
        const p = { x: j.x, z: j.z }; acomoda(p, s.bar); const e = Math.hypot(p.x - m.x, p.z - m.z); j.x = p.x; j.z = p.z; if (e > 1.6) mueveA(c, j, j.x, j.z, 'corrige'); return
      }
      case 'f': if (num(m.a)) { dispara(c, j, m.a, m.n | 0, num(m.d) ? m.d : 0, now) } return
      case 'r': return recarga(c, j, now)
      case 'b': if (num(m.a) && num(m.d)) tira(c, j, m.a, m.d, now); return
      case 'usa': return consume(c, j, m.c, now)
      case 'pod': if (num(m.a)) poder(c, j, m.a, now); return
      case 'arma': if ((m.n === 0 || m.n === 1) && m.n !== j.act) { j.act = m.n; j.rec = 0; j.usa = ''; j.tiro = Math.max(j.tiro, now - 150); const sl = actual(j); if (sl && sl.m <= 0) recarga(c, j, now); c.a(pid, mochila(j)) } return
      case 'e': abre(c, j); return
      case 'roda': if (now > j.ult + RODAR.cada * .93) { j.ult = now; j.roda = now + RODAR.ms; j.pres += RODAR.dist; j.usa = ''; c.todos({ k: 'roda', i }) } return
    }
  },
  tick(c, now) {
    const s = c.s, M = crearMapa(); if (s.acabo) return; const dt = Math.min(.2, (now - s.ult) / 1000); s.ult = now
    if (s.fase === 'mapa') {
      s.j.forEach((j, i) => { if (j.bot && !j.pin && Math.random() < dt * .35) { const l = azar(LUGARES), p = { x: l.x + (Math.random() - .5) * l.r * 1.7, z: l.z + (Math.random() - .5) * l.r * 1.7 }; if (s.j.filter(o => o !== j && o.pin && Math.hypot(o.x - p.x, o.z - p.z) < (o.bot ? 11 : 19)).length) return; acomoda(p, s.bar); j.x = p.x; j.z = p.z; j.pin = true; c.todos({ k: 'pin', i, x: r1(p.x), z: r1(p.z) }) } })
      if (now > s.t) { s.fase = 'caida'; s.t = now + CAIDA_MS; c.todos({ k: 'cae', ms: CAIDA_MS, p: s.j.map(j => [r1(j.x), r1(j.z)]) }) } return
    }
    if (s.fase === 'caida') { if (now < s.t) return; s.fase = 'juega'; s.ini = now; for (const j of s.j) j.inv = now + 3000; s.zona.t0 = now; c.todos({ k: 'ya', z: { ...s.zona, t0: 0 } }) }
    // Tormenta
    const T = TORMENTA[s.zona.f]; if (now > s.zona.t0 + (T.espera + T.cierra) * 1000 && s.zona.f < TORMENTA.length - 1) {
      s.zona = sigueZona(s.zona, now); c.todos({ k: 'zona', z: { ...s.zona, t0: 0 } })
      if (s.zona.f === 1 || s.zona.f === 2) for (let k = 0; k < 80; k++) { const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * s.zona.r1 * .85, x = s.zona.x1 + Math.cos(a) * d, z = s.zona.z1 + Math.sin(a) * d; if (Math.hypot(x, z) < borde(x, z) - 6 && !dentro(x, z, 1.4)) { s.cajas.push({ x: r1(x), z: r1(z), cae: now + 9000, ab: false }); c.todos({ k: 'caja', x: r1(x), z: r1(z), ms: 9000 }); break } }
    }
    const Z = zonaEn(s.zona, now); if (now - s.quema > 1000) { s.quema = now; for (const j of [...s.j]) if (j.vivo && Math.hypot(j.x - Z.x, j.z - Z.z) > Z.r) lastima(c, j, Z.dano, -1, -1, now); s.char = s.char.filter(q => q.fin > now); for (const q of s.char) s.j.forEach((j, i) => { if (i !== q.q && j.vivo && Math.hypot(j.x - q.x, j.z - q.z) < 3.4) lastima(c, j, 6, q.q, -3, now) }) }
    // Personajes
    s.j.forEach((j, i) => {
      if (!j.vivo) return; if (j.b) mueveBot(c, j, i, dt, now); if (!j.vivo) return
      j.H.push(now, j.x, j.z); if (j.H.length > 27) j.H.splice(0, j.H.length - 27)
      const sl = actual(j); if (j.rec && now >= j.rec) { j.rec = 0; if (sl) sl.m = ARMAS[sl.w].carga; c.a(j.pid, mochila(j)) }
      if (j.usa && now >= j.usaFin) { const k = j.usa as 'vida' | 'escudo'; j[k]--; if (k === 'vida') j.hp = Math.min(100, j.hp + 50); else j.es = Math.min(100, j.es + 50); j.usa = ''; j.sucio = true; c.todos({ k: 'cura', i, c: k }); c.a(j.pid, mochila(j)) }
      for (const q of s.char) if (q.q !== i && Math.hypot(j.x - q.x, j.z - q.z) < 3.4) j.lento = Math.max(j.lento, now + 300)
      for (const it of s.it) if (Math.abs(it.x - j.x) < 1.3 && Math.abs(it.z - j.z) < 1.3 && toma(c, j, it, false)) break
    })
    // Balas
    const hs: number[][] = [], fuera: number[][] = []
    for (let b = s.bal.length; b--;) {
      const q = s.bal[b], w = ARMAS[q.w], v = w.vel * dt, n = Math.max(1, Math.ceil(v / .4)), dq = s.j[q.q], dano = w.dano * RAREZAS[q.r].k; let muerta = false
      for (let k = 0; k < n && !muerta; k++) {
        q.x += q.vx * dt / n; q.z += q.vz * dt / n; q.d -= v / n
        if (!w.arco) {
          for (const i of s.j.keys()) { const t = s.j[i]; if (i === q.q || !t.vivo || t.roda > now) continue; let x = t.x, z = t.z; if (!dq.bot) { const tq = now - dq.lag; for (let h = t.H.length - 3; h >= 0; h -= 3) if (t.H[h] <= tq || h === 0) { x = t.H[h + 1]; z = t.H[h + 2]; if (h + 5 < t.H.length) { const u = Math.max(0, Math.min(1, (tq - t.H[h]) / Math.max(1, t.H[h + 3] - t.H[h]))); x += (t.H[h + 4] - x) * u; z += (t.H[h + 5] - z) * u } break } } if (Math.hypot(x - q.x, z - q.z) < RADIO + .28) { muerta = true; fuera.push([q.q, q.n, q.k]); if (!w.radio) lastima(c, t, dano, q.q, q.w, now, hs); break } }
          if (!muerta) { const i = M.barriles.findIndex((x, i) => !s.bar[i] && Math.hypot(x.x - q.x, x.z - q.z) < .85); if (i >= 0) { muerta = true; fuera.push([q.q, q.n, q.k]); barril(c, i, q.q, now) } }
          if (!muerta && dentro(q.x, q.z, .04, true)) { muerta = true; q.x -= q.vx * .012; q.z -= q.vz * .012 }
        }
        if (q.d <= 0) muerta = true
      }
      if (muerta) { s.bal.splice(b, 1); if (w.radio) revienta(c, q.x, q.z, w.radio, dano, q.q, q.w, now, .35) }
    }
    if (hs.length) c.todos({ k: 'h', l: hs }); if (fuera.length) c.todos({ k: 'fb', l: fuera })
    for (let i = s.bom.length; i--;) if (now > s.bom[i].t) { const q = s.bom.splice(i, 1)[0]; revienta(c, q.x, q.z, BOMBA.radio, BOMBA.dano, q.q, -4, now, .6) }
    for (let i = s.ray.length; i--;) if (now > s.ray[i].t) { const q = s.ray.splice(i, 1)[0], l: number[][] = []; c.todos({ k: 'rayo', x: q.x, z: q.z }); s.j.forEach((v, k) => { if (k !== q.q && v.vivo && Math.hypot(v.x - q.x, v.z - q.z) < 2.6) lastima(c, v, 36, q.q, -3, now, l) }); if (l.length) c.todos({ k: 'h', l }) }
    // Foto del mundo
    c.todos({ k: 'e', j: s.j.flatMap((j, i) => j.vivo ? [[i, Math.round(j.x * 50), Math.round(j.z * 50), Math.round(j.a * 100), banderas(j, now), Math.ceil(j.hp), Math.ceil(j.es), (actual(j)?.w ?? 0) * 4 + (actual(j)?.r ?? 0)]] : []) })
    const vivos = s.j.filter(x => x.vivo); if (!s.fin && (vivos.length <= 1 || !vivos.some(x => !x.bot))) s.fin = now + 2600; if (s.fin && now > s.fin || now > s.ini + 300e3) acaba(c)
  },
  sale(c, pid, now) { const j = c.s.j.find(x => x.pid === pid); if (j?.vivo) muere(c, j, -1, -5, now) },
  vista(c, pid, now) {
    const s = c.s, i = pid ? idx(c, pid) : -1, y = s.j[i]
    return { fase: s.fase, falta: s.fase === 'juega' || s.fase === 'fin' ? 0 : s.t - now, now, j: s.j.map(j => ({ pid: j.pid, nombre: j.nombre, bot: j.bot, pil: j.pil, asp: j.asp, x: j.x, z: j.z, a: j.a, hp: j.hp, es: j.es, vivo: j.vivo, ks: j.ks, pin: j.pin, pos: j.pos, w: (actual(j)?.w ?? 0) * 4 + (actual(j)?.r ?? 0) })), it: s.it, cof: s.cof, bar: s.bar, zona: { ...s.zona, t0: s.zona.t0 - now }, cajas: s.cajas.map(q => ({ ...q, cae: q.cae - now })), char: s.char.map(q => ({ ...q, fin: q.fin - now })), yo: i, inv: y ? mochila(y) : null, dano: y?.dano ?? 0 }
  },
}
