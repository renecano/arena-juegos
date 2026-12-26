// Física compartida de Tropezón y Sartenazo: esferas contra cajas y cilindros, quietos o en movimiento.
// Es matemática pura y depende solo del reloj de la ronda, así que servidor y clientes ven lo mismo.
export type V3 = [number, number, number]
/** Movimiento: gira sobre `eje` por el punto `o` (a velocidad `w`, o de vaivén con amplitud `A` y periodo `T`) y además se desplaza `d` (vaivén, o de ida con `ida`). */
export interface Mov { o?: V3, eje?: 0 | 1 | 2, w?: number, A?: number, T?: number, f?: number, d?: V3, ida?: boolean }
/** `m` son medias medidas; en un tubo, [radio, media altura, radio]. `r` es [giro Y, giro X, giro Z]. */
export interface Solido { t: 'caja' | 'tubo', p: V3, m: V3, r?: V3, mov?: Mov, mat: string, /** rebote */ b?: number, /** tumba a quien toca */ golpe?: number, /** lanza hacia arriba */ salto?: number, /** freno extra, como arena */ freno?: number, id?: number }
export interface Pose { c: V3, R: number[], v: V3, w: V3, piv: V3 }
export interface Pieza { s: Solido, pose: Pose, rad: number, R0: number[], t: number }

const rot = (r: V3 = [0, 0, 0]) => { // Ry * Rx * Rz, por filas
  const [cy, sy, cx, sx, cz, sz] = [Math.cos(r[0]), Math.sin(r[0]), Math.cos(r[1]), Math.sin(r[1]), Math.cos(r[2]), Math.sin(r[2])]
  return [cy * cz + sy * sx * sz, -cy * sz + sy * sx * cz, sy * cx, cx * sz, cx * cz, -sx, -sy * cz + cy * sx * sz, sy * sz + cy * sx * cz, cy * cx]
}
const eje = (e: 0 | 1 | 2, a: number) => { const c = Math.cos(a), s = Math.sin(a); return e === 0 ? [1, 0, 0, 0, c, -s, 0, s, c] : e === 1 ? [c, 0, s, 0, 1, 0, -s, 0, c] : [c, -s, 0, s, c, 0, 0, 0, 1] }
const por = (a: number[], b: number[]) => { const r = new Array<number>(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return r }
const ap = (R: number[], x: number, y: number, z: number): V3 => [R[0] * x + R[1] * y + R[2] * z, R[3] * x + R[4] * y + R[5] * z, R[6] * x + R[7] * y + R[8] * z]

export const armar = (l: Solido[]): Pieza[] => l.map(s => { const R0 = rot(s.r); return { s, R0, rad: s.t === 'caja' ? Math.hypot(...s.m) : Math.hypot(s.m[0], s.m[1]), t: NaN, pose: { c: [...s.p], R: R0, v: [0, 0, 0], w: [0, 0, 0], piv: [...s.p] } } })
/** Coloca una pieza en el instante t (segundos). */
export const posa = (q: Pieza, t: number) => {
  const m = q.s.mov; if (!m || q.t === t) return q.pose
  q.t = t; const P = q.pose, s = q.s; let dx = 0, dy = 0, dz = 0; P.v = [0, 0, 0]; P.w = [0, 0, 0]
  if (m.d) {
    const T = m.T ?? 4; let k: number, kv: number
    if (m.ida) { const u = t / T + (m.f ?? 0); k = u - Math.floor(u); kv = 1 / T } else { const a = t / T * 6.283185307 + (m.f ?? 0) * 6.283185307; k = Math.sin(a); kv = Math.cos(a) * 6.283185307 / T }
    dx = m.d[0] * k; dy = m.d[1] * k; dz = m.d[2] * k; P.v = [m.d[0] * kv, m.d[1] * kv, m.d[2] * kv]
  }
  const o = m.o ?? s.p; P.piv = [o[0] + dx, o[1] + dy, o[2] + dz]
  if (m.eje !== undefined) {
    let a: number, va: number
    if (m.A !== undefined) { const f = (t / (m.T ?? 3) + (m.f ?? 0)) * 6.283185307; a = m.A * Math.sin(f); va = m.A * Math.cos(f) * 6.283185307 / (m.T ?? 3) } else { a = (m.w ?? 1) * t + (m.f ?? 0) * 6.283185307; va = m.w ?? 1 }
    const E = eje(m.eje, a), v = ap(E, s.p[0] - o[0], s.p[1] - o[1], s.p[2] - o[2]); P.c = [P.piv[0] + v[0], P.piv[1] + v[1], P.piv[2] + v[2]]; P.R = por(E, q.R0); P.w[m.eje] = va
  } else P.c = [s.p[0] + dx, s.p[1] + dy, s.p[2] + dz]
  return P
}
export interface Toque { n: V3, d: number, v: V3, s: Solido }
/** Choque de una esfera con una pieza ya colocada. `d` es cuánto se encaja. */
export const toca = (q: Pieza, x: number, y: number, z: number, r: number): Toque | null => {
  const P = q.pose, a = x - P.c[0], b = y - P.c[1], c = z - P.c[2], L = q.rad + r; if (a * a + b * b + c * c > L * L) return null
  const R = P.R, m = q.s.m, lx = R[0] * a + R[3] * b + R[6] * c, ly = R[1] * a + R[4] * b + R[7] * c, lz = R[2] * a + R[5] * b + R[8] * c
  let nx = 0, ny = 0, nz = 0, d: number
  if (q.s.t === 'caja') {
    const ex = Math.max(-m[0], Math.min(m[0], lx)), ey = Math.max(-m[1], Math.min(m[1], ly)), ez = Math.max(-m[2], Math.min(m[2], lz)), h = Math.hypot(lx - ex, ly - ey, lz - ez)
    if (h > r) return null
    if (h > 1e-7) { nx = (lx - ex) / h; ny = (ly - ey) / h; nz = (lz - ez) / h; d = r - h }
    else { const px = m[0] - Math.abs(lx), py = m[1] - Math.abs(ly), pz = m[2] - Math.abs(lz); if (py <= px && py <= pz) { ny = ly < 0 ? -1 : 1; d = py + r } else if (px <= pz) { nx = lx < 0 ? -1 : 1; d = px + r } else { nz = lz < 0 ? -1 : 1; d = pz + r } }
  } else {
    const h0 = Math.hypot(lx, lz), k = h0 > m[0] ? m[0] / h0 : 1, ex = lx * k, ez = lz * k, ey = Math.max(-m[1], Math.min(m[1], ly)), h = Math.hypot(lx - ex, ly - ey, lz - ez)
    if (h > r) return null
    if (h > 1e-7) { nx = (lx - ex) / h; ny = (ly - ey) / h; nz = (lz - ez) / h; d = r - h }
    else { const pr = m[0] - h0, py = m[1] - Math.abs(ly); if (py <= pr) { ny = ly < 0 ? -1 : 1; d = py + r } else { const w = h0 || 1; nx = lx / w || 1; nz = lz / w; d = pr + r } }
  }
  const n = ap(R, nx, ny, nz); let v: V3 = P.v
  if (q.s.mov) { const gx = x - n[0] * (r - d) - P.piv[0], gy = y - n[1] * (r - d) - P.piv[1], gz = z - n[2] * (r - d) - P.piv[2], w = P.w; v = [P.v[0] + w[1] * gz - w[2] * gy, P.v[1] + w[2] * gx - w[0] * gz, P.v[2] + w[0] * gy - w[1] * gx] }
  return { n, d, v, s: q.s }
}

// ---------- Corredor de Tropezón
export const RADIO = .5, ALTO = 1.15, VEL = 7.6, SALTO = 9.4, GRAV = 24
export interface Cuerpo { x: number, y: number, z: number, vx: number, vy: number, vz: number, a: number, piso: boolean, aire: number, tumbo: number, clava: number, espera: number, /** loseta o pieza que pisa */ pisa: number, inmune: number, bx: number, bz: number }
export const nuevoCuerpo = (x: number, y: number, z: number): Cuerpo => ({ x, y, z, vx: 0, vy: 0, vz: 0, a: 0, piso: false, aire: 0, tumbo: 0, clava: 0, espera: 0, pisa: -1, inmune: 0, bx: 0, bz: 0 })
export interface Orden { x: number, z: number, salta: boolean, clava: boolean }
export interface Suceso { salto?: boolean, clavado?: boolean, golpe?: number, trampolin?: boolean, cae?: number }
/** Un paso de 1/60 s. `y` es la altura de los pies. Las piezas se colocan en el instante `t`. */
export const pasoCuerpo = (c: Cuerpo, o: Orden, L: Pieza[], t: number, dt: number, viva?: (s: Solido) => boolean): Suceso => {
  const ev: Suceso = {}; c.tumbo = Math.max(0, c.tumbo - dt); c.clava = Math.max(0, c.clava - dt); c.espera = Math.max(0, c.espera - dt); c.inmune = Math.max(0, c.inmune - dt)
  let mx = o.x, mz = o.z; const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l }
  const libre = c.tumbo <= 0 && c.clava <= 0
  if (libre && l > .1) { const q = Math.atan2(mx, mz), d = Math.atan2(Math.sin(q - c.a), Math.cos(q - c.a)); c.a += d * Math.min(1, dt * 14) }
  // La velocidad se mide respecto a lo que se pisa: una plataforma que gira o avanza te lleva
  const px = c.piso ? c.bx : 0, pz = c.piso ? c.bz : 0
  const ac = (libre ? (c.piso ? 62 : 26) : (c.piso ? 9 : 1.5)) * dt, tx = libre ? mx * VEL + px : px, tz = libre ? mz * VEL + pz : pz, ex = tx - c.vx, ez = tz - c.vz, e = Math.hypot(ex, ez)
  if (c.piso || l > .1 || !libre) { const k = e > ac ? ac / e : 1; c.vx += ex * k; c.vz += ez * k } else { c.vx *= 1 - dt * 1.2; c.vz *= 1 - dt * 1.2 }
  if (o.salta && libre && c.aire < .1 && c.vy < 4) { c.vy = SALTO; c.piso = false; c.aire = 1; ev.salto = true }
  if (o.clava && libre && c.espera <= 0) { const s = Math.sin(c.a), k = Math.cos(c.a); c.vx = s * 11.5; c.vz = k * 11.5; c.vy = c.aire > .1 ? Math.max(c.vy, 2.5) : 4.6; c.clava = .62; c.espera = 1.25; c.piso = false; c.aire = 1; ev.clavado = true }
  c.vy -= GRAV * dt; c.vy = Math.max(c.vy, -32); const cae = c.vy
  c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.aire += dt; let piso = false; c.pisa = -1; c.bx = c.bz = 0
  for (const q of L) {
    if (Math.abs(q.s.p[2] - c.z) > q.rad + 14 || (viva && !viva(q.s))) continue; posa(q, t)
    if (Math.abs(q.pose.c[2] - c.z) > q.rad + 1.2 || Math.abs(q.pose.c[0] - c.x) > q.rad + 1.2) continue
    for (const h of [RADIO, ALTO]) {
      const k = toca(q, c.x, c.y + h, c.z, RADIO); if (!k || (q.s.golpe && c.inmune > 0 && k.n[1] < .75)) continue
      c.x += k.n[0] * k.d; c.y += k.n[1] * k.d; c.z += k.n[2] * k.d
      const rx = c.vx - k.v[0], ry = c.vy - k.v[1], rz = c.vz - k.v[2], vn = rx * k.n[0] + ry * k.n[1] + rz * k.n[2], hv = Math.hypot(k.v[0], k.v[1], k.v[2])
      if (k.s.golpe && k.n[1] < .75 && c.inmune <= 0 && hv > 1.2) { const g = k.s.golpe, u = k.v[0] / hv, w = k.v[2] / hv; c.vx = u * g + k.n[0] * g * .45; c.vz = w * g + k.n[2] * g * .45; c.vy = 4 + g * .32; c.tumbo = .85; c.clava = 0; c.inmune = 1.1; c.piso = false; ev.golpe = g; continue }
      if (k.s.salto && k.n[1] > .6) { c.vy = k.s.salto; c.aire = 1; ev.trampolin = true; continue }
      if (vn < 0) { c.vx -= vn * k.n[0]; c.vy -= vn * k.n[1]; c.vz -= vn * k.n[2] }
      if (k.n[1] > .62 && h === RADIO) { piso = true; c.pisa = k.s.id ?? -1; c.bx = k.v[0]; c.bz = k.v[2]; if (c.aire > .25) ev.cae = -cae; c.aire = 0 }
    }
  }
  c.piso = piso; return ev
}

// ---------- Bola de Sartenazo
export const BOLA = .17, COPA = .36, G_BOLA = 15, FUERZA = 17
export interface Zona { t: 'turbo' | 'tubo', p: V3, m: V3, /** dirección del turbo o salida del tubo */ d: V3, sal?: V3, v?: number }
export interface Hoyo { n: string, par: number, tee: V3, copa: V3, sol: Solido[], zonas: Zona[], est: V3[], guia: V3[], fondo: number, deco: [string, number, number, number, number, number][], /** x0, z0, x1, z1 */ caja: [number, number, number, number] }
export interface Bola { x: number, y: number, z: number, vx: number, vy: number, vz: number, t: number, quieta: number, dentro: boolean, agua: boolean, est: number, tubo: number, choque: number, piso: boolean }
export const nuevaBola = (p: V3, v: V3, t: number, est = 0): Bola => ({ x: p[0], y: p[1], z: p[2], vx: v[0], vy: v[1], vz: v[2], t, quieta: 0, dentro: false, agua: false, est, tubo: 0, choque: 0, piso: true })
export const DT_BOLA = 1 / 120
/** Avanza la bola un paso. Devuelve true cuando el tiro terminó. */
export const pasoBola = (b: Bola, H: Hoyo, L: Pieza[], t0: number): boolean => {
  const dt = DT_BOLA; b.t += dt; b.choque = 0; b.tubo = Math.max(0, b.tubo - dt); b.vy -= G_BOLA * dt
  b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; let suelo: Toque | null = null
  for (let i = 0; i < 2; i++) for (const q of L) {
    if (i && !q.pose) continue; posa(q, b.t); const k = toca(q, b.x, b.y, b.z, BOLA); if (!k || k.d < 1e-6) continue
    b.x += k.n[0] * k.d; b.y += k.n[1] * k.d; b.z += k.n[2] * k.d
    const vn = (b.vx - k.v[0]) * k.n[0] + (b.vy - k.v[1]) * k.n[1] + (b.vz - k.v[2]) * k.n[2], arriba = k.n[1] > .6
    if (vn < 0) { let e = k.s.b ?? (arriba ? .42 : .72); if (arriba && vn > -1.1) e = 0; b.vx -= (1 + e) * vn * k.n[0]; b.vy -= (1 + e) * vn * k.n[1]; b.vz -= (1 + e) * vn * k.n[2]; if (!arriba) { b.choque = Math.max(b.choque, -vn); if ((k.s.b ?? 0) > 1) { const h = Math.hypot(b.vx, b.vz), m = Math.max(5.5, Math.min(12, h)); if (h > .01) { b.vx *= m / h; b.vz *= m / h } } } }
    if (arriba) suelo = k
  }
  b.piso = !!suelo
  if (suelo) { // Rodar frena poco a poco; la arena, mucho
    const rx = b.vx - suelo.v[0], rz = b.vz - suelo.v[2], v = Math.hypot(rx, rz), f = (1.15 + v * .34) * (suelo.s.freno ?? 1) * dt, k = v > f ? 1 - f / v : 0; b.vx = suelo.v[0] + rx * k; b.vz = suelo.v[2] + rz * k
  }
  for (const z of H.zonas) if (Math.abs(b.x - z.p[0]) < z.m[0] && Math.abs(b.y - z.p[1]) < z.m[1] && Math.abs(b.z - z.p[2]) < z.m[2]) {
    if (z.t === 'turbo') { b.vx += z.d[0] * 34 * dt; b.vz += z.d[2] * 34 * dt } else if (b.tubo <= 0) { const v = z.v ?? 6; [b.x, b.y, b.z] = z.sal!; b.vx = z.d[0] * v; b.vy = z.d[1] * v; b.vz = z.d[2] * v; b.tubo = .6 }
  }
  H.est.forEach((e, i) => { if (!(b.est & 1 << i) && Math.hypot(b.x - e[0], b.y - e[1], b.z - e[2]) < .62) b.est |= 1 << i })
  const dx = H.copa[0] - b.x, dz = H.copa[2] - b.z, dc = Math.hypot(dx, dz), v = Math.hypot(b.vx, b.vz)
  if (Math.abs(b.y - H.copa[1] - BOLA) < .3) {
    if (dc < COPA * .78 && v < 8.5) { b.dentro = true; return true }
    if (dc < COPA * 1.9 && v < 7) { b.vx += dx / dc * 13 * dt; b.vz += dz / dc * 13 * dt } // el borde jala
  }
  if (b.y < H.fondo) { b.agua = true; return true }
  const vs = Math.hypot(b.vx, b.vy, b.vz); b.quieta = suelo && suelo.n[1] > .985 && !suelo.s.mov && v < .09 && vs < .4 ? b.quieta + dt : 0
  return b.quieta > .12 || b.t - t0 > 16
}
export const simula = (H: Hoyo, L: Pieza[], p: V3, v: V3, t0: number, est = 0) => { const b = nuevaBola(p, v, t0, est); while (!pasoBola(b, H, L, t0)); return b }
