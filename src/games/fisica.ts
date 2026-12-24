import { MURO, ANCHO, type Trazo } from '../three/trazo'
import type { Piloto } from '../../shared/catalog'
export interface Mando { gas: boolean, freno: boolean, giro: number, drift: boolean }
export interface Kart {
  x: number, z: number, a: number, v: number, s: number, lat: number, prog: number, giro: number
  der: number, slip: number, carga: number, turbo: number, lento: number, trompo: number, escudo: number, fant: number, salto: number, golpe: number, empx: number, empz: number, poder: number, pil: Piloto, f: number
}
/** Lugar en la parrilla: filas de dos detrás de la meta. */
export const nuevoKart = (t: Trazo, puesto: number, pil: Piloto, f = 1): Kart => { const s = -7 - Math.floor(puesto / 2) * 6.5 - (puesto % 2) * 2.4, lat = puesto % 2 ? 2.7 : -2.7, p = t.en(s); return { x: p.x - p.tz * lat, z: p.z + p.tx * lat, a: Math.atan2(p.tx, p.tz), v: 0, s: (s + t.L) % t.L, lat, prog: s, giro: 0, der: 0, slip: 0, carga: 0, turbo: 0, lento: 0, trompo: 0, escudo: 0, fant: 0, salto: 0, golpe: 0, empx: 0, empz: 0, poder: 0, pil, f } }
export const paso = (k: Kart, m: Mando, t: Trazo, dt: number) => {
  const p = k.pil, fuera = Math.abs(k.lat) > ANCHO / 2 + .4 && k.fant <= 0
  let vm = (25.2 + p.vel * .75) * k.f, ac = 11 + p.ace * 1.8; const gt = 1.72 + p.giro * .1
  if (fuera && k.turbo <= 0) vm *= .55; if (k.lento > 0) vm *= .5; if (k.turbo > 0) { vm *= 1.36; ac *= 3 }
  for (const c of ['turbo', 'lento', 'escudo', 'fant', 'trompo', 'golpe'] as const) k[c] = Math.max(0, k[c] - dt)
  if (k.trompo > 0) { k.v *= Math.exp(-2.6 * dt); k.der = 0; k.carga = 0 }
  else if (m.freno && !m.gas) k.v = k.v > 0 ? Math.max(0, k.v - 30 * dt) : Math.max(-8, k.v - 9 * dt)
  else if ((m.gas || k.turbo > 0) && k.v < vm) k.v = Math.min(vm, k.v + ac * Math.max(.12, 1 - k.v / (vm * 1.08)) * dt)
  else if (!m.gas) k.v -= Math.sign(k.v) * Math.min(Math.abs(k.v), 7 * dt)
  if (k.v > vm) k.v += (vm - k.v) * Math.min(1, 2.6 * dt)
  k.giro += (m.giro - k.giro) * Math.min(1, dt * 9); let sale = 0
  if (!k.der && m.drift && Math.abs(m.giro) > .25 && k.v > 13 && k.trompo <= 0) { k.der = Math.sign(m.giro); k.carga = 0; k.salto = .22 }
  if (k.der && (!m.drift || k.v < 9)) { sale = k.carga > 1.75 ? 2 : k.carga > .8 ? 1 : 0; if (sale) k.turbo = Math.max(k.turbo, sale === 2 ? 1.25 : .65); k.der = 0; k.carga = 0 }
  const lento = Math.min(1, Math.abs(k.v) / 8) * Math.sign(k.v || 1)
  if (k.der) { const c = k.giro * k.der; k.a += k.der * gt * (.82 + .62 * c) * dt; k.carga += dt * (.75 + .45 * Math.max(0, c)); k.slip += (k.der * (.5 + .16 * c) - k.slip) * Math.min(1, dt * 7) }
  else { k.a += k.giro * gt * lento * (1 - .16 * Math.min(1, k.v / 30)) * dt; k.slip += (k.giro * .07 - k.slip) * Math.min(1, dt * 8) }
  k.salto = Math.max(0, k.salto - dt)
  k.x += (Math.sin(k.a) * k.v + k.empx) * dt; k.z += (Math.cos(k.a) * k.v + k.empz) * dt; k.empx *= Math.exp(-4 * dt); k.empz *= Math.exp(-4 * dt)
  if (k.der) { k.x += Math.cos(k.a) * -k.der * k.v * .1 * dt; k.z += Math.sin(k.a) * k.der * k.v * .1 * dt }
  const q = t.proy(k.x, k.z, k.s); let ds = q.s - k.s; if (ds > t.L / 2) ds -= t.L; if (ds < -t.L / 2) ds += t.L; k.prog += ds; k.s = q.s; k.lat = q.lat
  let choque = 0; const lim = MURO - 1
  if (Math.abs(k.lat) > lim) {
    const e = t.en(k.s), sg = Math.sign(k.lat), so = Math.abs(k.lat) - lim; k.x += e.tz * so * sg; k.z -= e.tx * so * sg; k.lat = lim * sg
    const ta = Math.atan2(e.tx, e.tz), d = Math.atan2(Math.sin(ta - k.a), Math.cos(ta - k.a)), at = Math.abs(Math.sin(d)) * Math.abs(k.v), haciaMuro = (Math.sin(k.a) * -e.tz + Math.cos(k.a) * e.tx) * sg * Math.sign(k.v || 1) > 0
    if (haciaMuro) { choque = at; k.v *= 1 - Math.min(.55, at * .022) * Math.min(1, dt * 14 + (k.golpe <= 0 ? .5 : 0)); k.golpe = .3; if (Math.abs(d) < 1.6) k.a += d * Math.min(1, dt * 7); if (choque > 9) k.der = 0 }
  }
  return { sale, choque, fuera }
}
export const golpea = (k: Kart, modo: 'trompo' | 'lento', t: number) => { if (k.escudo > 0 || k.fant > 0) return false; if (modo === 'trompo') { k.trompo = t; k.turbo = 0 } else k.lento = Math.max(k.lento, t); return true }
/** Choque entre karts: solo se mueve el propio, el otro lo mueve su dueño. */
export const roce = (k: Kart, o: { x: number, z: number, v: number, a: number, peso: number, escudo: boolean, fant: boolean }) => {
  if (k.fant > 0 || o.fant) return 0; const dx = k.x - o.x, dz = k.z - o.z, d = Math.hypot(dx, dz); if (d > 2.5 || d < .001) return 0
  const nx = dx / d, nz = dz / d, w = o.peso / (o.peso + k.pil.peso), r = (Math.sin(o.a) * o.v - Math.sin(k.a) * k.v) * nx + (Math.cos(o.a) * o.v - Math.cos(k.a) * k.v) * nz
  k.x += nx * (2.5 - d) * w; k.z += nz * (2.5 - d) * w; const f = Math.max(2.5, r) * w * 1.1; k.empx += nx * f; k.empz += nz * f; if (o.escudo && k.escudo <= 0) { k.trompo = 1.1; k.empx += nx * 9; k.empz += nz * 9 } return f
}
/** Conductor automático: persigue un punto adelantado y derrapa si la curva lo pide. */
export const conduce = (k: Kart, t: Trazo, nivel: number, seed: number, reloj: number, estorbos: { s: number, lat: number }[]): Mando => {
  const ad = 7 + k.v * .5, e = t.en(k.s + ad), kk = t.en(k.s + ad * .7).k, k2 = t.en(k.s + k.v * 1.05).k
  let ln = Math.max(-4.4, Math.min(4.4, -kk * 78 * (nivel > 1 ? 1 : .5) + Math.sin(reloj * .3 + seed * 5) * (3.6 - nivel)))
  for (const o of estorbos) { let d = o.s - k.s; if (d < -t.L / 2) d += t.L; if (d > 0 && d < 13 && Math.abs(o.lat - ln) < 2.2) ln += o.lat > ln ? -2.6 : 2.6 }
  ln = Math.max(-5.2, Math.min(5.2, ln)); const tx = e.x - e.tz * ln, tz = e.z + e.tx * ln, d = Math.atan2(tx - k.x, tz - k.z) - k.a, err = Math.atan2(Math.sin(d), Math.cos(d))
  const cur = Math.max(Math.abs(kk), Math.abs(k2)), quiere = nivel > 1 && (k.der ? Math.abs(kk) > .022 && Math.sign(kk) === k.der && !(k.carga > 1.8 && Math.abs(kk) < .035) : Math.abs(kk) > .043 && Math.abs(err) > .13 && Math.sign(kk) === Math.sign(err))
  return { gas: !(cur > .05 && k.v > 27 && !k.der && nivel < 3), freno: cur > .05 && k.v > 29.5 && !k.der, giro: Math.max(-1, Math.min(1, err * (k.der ? 3.4 : 3.1) - (k.der ? k.der * .35 : 0))), drift: quiere }
}
