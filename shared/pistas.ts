// Pistas de Tropezón. Todo es función de la semilla y del reloj: no hace falta mandar la posición de los obstáculos.
import { armar, posa, toca, ALTO, RADIO, VEL, type Cuerpo, type Orden, type Pieza, type Solido, type V3 } from './fisica'

export const azarDe = (n: number) => () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
/** Punto de la ruta de los bots. `j`: brinca al llegar. `s`: la meta es una pieza que se mueve. `p`: puertas entre las que hay que probar. */
export interface Paso { x: number, z: number, j?: boolean, s?: number, p?: number[], r?: number }
export interface Pista { id: string, nombre: string, tipo: 'carrera' | 'losetas', pista: string, tema: number, sol: Solido[], ruta: Paso[], check: V3[], meta: number, fondo: number, est: V3[], limite: number, ancho: number, y1: number, arcos: { z: number, y: number, w: number }[] }

const carrera = (id: string, nombre: string, pista: string, tema: number, semilla: number, tramos: string[]): Pista => {
  const R = azarDe(semilla), sol: Solido[] = [], ruta: Paso[] = [], check: V3[] = [], est: V3[] = [], arcos: Pista['arcos'] = []; let z = 0, y = 0, col = 0
  const pon = (s: Solido) => { sol.push(s); return sol.length - 1 }
  const piso = (w: number, l: number, x = 0, z0 = z, yy = y, mat = 'p' + (col % 3)) => pon({ t: 'caja', p: [x, yy - .5, z0 + l / 2], m: [w / 2, .5, l / 2], mat })
  const T: Record<string, () => void> = {
    salida() { piso(15, 14, 0, z, y, 'meta'); arcos.push({ z: z + 10.5, y, w: 15 }); z += 14; ruta.push({ x: 0, z: z - 1, r: 5 }) },
    giros() {
      for (let i = 0; i < 3; i++) {
        const c = z + 5.5; piso(14, 11); pon({ t: 'tubo', p: [0, y + .6, c], m: [.75, .6, .75], mat: 'poste' })
        const w = (i % 2 ? -1 : 1) * (1.35 + i * .3), f = R(); pon({ t: 'caja', p: [0, y + .72, c], m: [6.4, .27, .27], mov: { eje: 1, w, f, o: [0, y + .72, c] }, mat: 'golpe', golpe: 9 })
        ruta.push({ x: i % 2 ? 4 : -4, z: c, r: 1.6 }); z += 11; if (i === 1) est.push([5.8, y + 2.1, c])
      }
    },
    martillos() {
      const n = 4, l = n * 6 + 3; piso(5.6, l)
      for (let i = 0; i < n; i++) { const c = z + 4.5 + i * 6, mov = { eje: 2 as const, o: [0, y + 9.5, c] as V3, A: .92, T: 2.9 - i * .12, f: i * .27 + R() * .1 }; pon({ t: 'caja', p: [0, y + 1.45, c], m: [1.05, 1.05, .8], mov, mat: 'golpe', golpe: 13 }); pon({ t: 'caja', p: [0, y + 5.9, c], m: [.16, 3.5, .16], mov, mat: 'poste' }); ruta.push({ x: 0, z: c - 2.4, r: 1.2 }, { x: 0, z: c + 1.8, r: 1.4 }) }
      est.push([0, y + 2.9, z + 13.5]); z += l
    },
    pasarelas() {
      const l = 17, xs = [-4.6, 0, 4.6]; for (const x of xs) { piso(1.7, l, x); piso(3.4, 3, x, z + l / 2 - 1.5, y + .02, 'borde') }
      xs.forEach((x, i) => { for (const k of [.27, .76]) pon({ t: 'caja', p: [x, y + 1.1, z + l * k], m: [.55, .55, .55], mov: { d: [3.2, 0, 0], T: 3 + i * .3, f: R() }, mat: 'golpe', golpe: 8 }) })
      ruta.push({ x: NaN, z: z + .6, p: xs, r: .7 }, { x: NaN, z: z + l / 2, r: .9 }, { x: NaN, z: z + l - .5, r: .9 }); est.push([4.6, y + 1.3, z + l / 2]); z += l
    },
    islas() {
      z += 2.4
      for (let i = 0; i < 4; i++) { const s = pon({ t: 'caja', p: [0, y - .5, z + 1.9], m: [2, .5, 1.9], mov: { d: [i % 2 ? -3.4 : 3.4, 0, 0], T: 5.6 - i * .3, f: i * .2 }, mat: 'movil' }); ruta[ruta.length - 1].j = true; ruta.push({ x: 0, z: z + 3.2, s, r: 1.1 }); if (i === 2) est.push([-5.6, y + 1.9, z + 1.9]); z += 3.8 + 2.3 }
      ruta[ruta.length - 1].j = true; z += .1
    },
    troncos() {
      const l = 22, h = 6.2, th = Math.atan2(h, l), L = Math.hypot(l, h), cs = Math.cos(th), sn = Math.sin(th)
      pon({ t: 'caja', p: [0, y + h / 2 - .5 * cs, z + l / 2 + .5 * sn], m: [6.4, .5, L / 2 + .15], r: [0, -th, 0], mat: 'p' + (col % 3) })
      for (const x of [-6.75, 6.75]) pon({ t: 'caja', p: [x, y + h / 2 + .2, z + l / 2], m: [.35, .9, L / 2], r: [0, -th, 0], mat: 'borde' })
      const e = .58, ab = (k: number): V3 => [0, y + h * k + e * cs, z + l * k - e * sn]
      for (let i = 0; i < 3; i++) { const a = ab(1.12), b = ab(-.12); pon({ t: 'tubo', p: [[-3.9, 0, 3.9][i], a[1], a[2]], m: [.56, 1.8, .56], r: [0, 0, Math.PI / 2], mov: { d: [0, b[1] - a[1], b[2] - a[2]], ida: true, T: 5.4, f: i * .333 + R() * .06 }, mat: 'tronco', golpe: 5 }) }
      ruta.push({ x: -3, z: z + 6, r: 2 }, { x: 3, z: z + 14, r: 2 }, { x: 0, z: z + l, r: 2 }); y += h; z += l; piso(13.5, 6); est.push([-5.2, y + 1.2, z + 3]); ruta.push({ x: 0, z: z + 5, r: 3 }); z += 6
    },
    puertas() {
      for (let f = 0; f < 3; f++) {
        piso(15, 9); const c = z + 6, xs = [-5.4, -1.8, 1.8, 5.4], buenas = new Set<number>(); while (buenas.size < 2 - +(f === 2)) buenas.add(Math.floor(R() * 4))
        for (const x of [-7.25, -3.6, 0, 3.6, 7.25]) pon({ t: 'caja', p: [x, y + 2, c], m: [.32, 2, .45], mat: 'poste' }); pon({ t: 'caja', p: [0, y + 4.3, c], m: [7.6, .38, .5], mat: 'borde' })
        xs.forEach((x, i) => pon({ t: 'caja', p: [x, y + 1.95, c], m: [1.48, 1.95, .22], mat: buenas.has(i) ? 'falsa' : 'puerta', id: buenas.has(i) ? -2 : undefined }))
        ruta.push({ x: NaN, z: c - 1.3, p: xs, r: .8 }, { x: NaN, z: c + 1.6, r: 1 }); z += 9
      }
    },
    discos() {
      z += 1.2; const xs = [0, 3, -2.4, 0]
      xs.forEach((x, i) => { const c = z + 3.7; pon({ t: 'tubo', p: [x, y - .5, c], m: [3.7, .5, 3.7], mov: { eje: 1, w: (i % 2 ? -1 : 1) * (.95 + i * .12) }, mat: 'disco' }); if (i === 1 || i === 2) pon({ t: 'caja', p: [x, y + .7, c], m: [3.3, .25, .25], mov: { eje: 1, w: (i % 2 ? 1 : -1) * 1.1, f: R(), o: [x, y + .7, c] }, mat: 'golpe', golpe: 8 }); ruta[ruta.length - 1].j = true; ruta.push({ x: x + (xs[i + 1] - x || 0) * .3, z: c + 2.7, r: 1 }); if (i === 1) est.push([x + 2.6, y + 1.1, c]); z += 7.4 + 1.15 })
      ruta[ruta.length - 1].j = true
    },
    pistones() {
      const n = 5, l = n * 4.6 + 3; piso(6.4, l)
      for (let i = 0; i < n; i++) { const c = z + 3.8 + i * 4.6, k = i % 2 ? 1 : -1; pon({ t: 'caja', p: [k * 5.4, y + 1.25, c], m: [2.5, 1.2, 1.05], mov: { d: [-k * 2.9, 0, 0], T: 2.7 - i * .1, f: i * .31 }, mat: 'golpe', golpe: 11 }); ruta.push({ x: k * -1.7, z: c - 1.9, r: .9 }, { x: k * -1.7, z: c + 1.5, r: 1.1 }) }
      est.push([2.6, y + 1.1, z + 3.8 + 4.6 * 2]); z += l
    },
    trampolin() {
      piso(12, 7); for (const x of [-3.6, 0, 3.6]) pon({ t: 'tubo', p: [x, y + .1, z + 5], m: [1.5, .22, 1.5], mat: 'rebota', salto: 16.6 }); ruta.push({ x: NaN, z: z + 2, p: [-3.6, 0, 3.6], r: 1 }, { x: NaN, z: z + 5, r: .7 }); est.push([0, y + 6.2, z + 6]); z += 9.2; y += 4.2; piso(12, 8); ruta.push({ x: 0, z: z + 6, r: 3 }); z += 8
    },
    molino() { // aspas altas: se pasa por el hueco
      piso(14, 12); const c = z + 6; pon({ t: 'tubo', p: [0, y + 1.4, c], m: [.9, 1.4, .9], mat: 'poste' }); const f = R()
      for (const k of [0, .25]) pon({ t: 'caja', p: [0, y + 1.3, c], m: [5, 1, .22], mov: { eje: 1, w: 1.05, f: f + k, o: [0, y + 1.3, c] }, mat: 'golpe', golpe: 7 })
      est.push([0, y + 3.6, c]); ruta.push({ x: 5.9, z: c - 4.6, r: .8 }, { x: 6.1, z: c + 3, r: .8 }, { x: 4, z: c + 5, r: 1.6 }); z += 12
    },
    meta() { piso(15, 18, 0, z, y, 'meta'); arcos.push({ z: z + 8, y, w: 15 }); ruta.push({ x: 0, z: z + 13, r: 3 }) },
  }
  for (const t of ['salida', ...tramos, 'meta']) { if (t !== 'salida') { check.push([0, y, z + (t === 'islas' || t === 'discos' ? -1.6 : 1.4)]) } else check.push([0, 0, 4]); T[t](); col++; if (['giros', 'islas', 'discos', 'pasarelas', 'martillos', 'pistones'].includes(t) && t !== tramos.at(-1)) { piso(10, 5, 0, z, y, 'borde'); ruta.push({ x: 0, z: z + 3.6, r: 2.4 }); z += 5 } }
  // Tres estrellas por pista: bien repartidas
  const e3 = est.length > 3 ? [est[0], est[Math.floor(est.length / 2)], est[est.length - 1]] : est
  return { id, nombre, tipo: 'carrera', pista, tema, sol, ruta, check, meta: z + 8, fondo: -11, est: e3, limite: 110, ancho: 16, y1: y, arcos }
}

export const LOSETA = 1.42, PISOS = 3, CAE_MS = 820
const losetas = (): Pista => {
  const sol: Solido[] = []; let id = 0
  for (let k = 0; k < PISOS; k++) for (let q = -5; q <= 5; q++) for (let r = -5; r <= 5; r++) { if (Math.abs(q + r) > 5) continue; sol.push({ t: 'tubo', p: [(q + r / 2) * LOSETA * 1.79, -k * 6.5 - .3, r * LOSETA * 1.55], m: [LOSETA * .97, .3, LOSETA * .97], mat: 'loseta' + k, id: id++ }) }
  return { id: 'losetas', nombre: 'Piso Falso', tipo: 'losetas', pista: 'Cada loseta que pisas se cae. Aguanta más que los demás.', tema: 3, sol, ruta: [], check: [], meta: 0, fondo: -21, est: [], limite: 95, ancho: 24, y1: 0, arcos: [] }
}
const HAZ: Record<string, (n: number) => Pista> = {
  caramelo: n => carrera('caramelo', 'Pista Caramelo', 'Brinca las barras y no confíes en las islas que se mueven.', 0, n, ['giros', 'islas', 'puertas', 'martillos']),
  fabrica: n => carrera('fabrica', 'Fábrica de Golpes', 'Pasa cuando el pistón se esconda. El trampolín te sube.', 1, n, ['pistones', 'trampolin', 'discos', 'molino', 'pasarelas']),
  cumbre: n => carrera('cumbre', 'La Cumbre', 'Hay troncos que bajan rodando y puertas que no abren.', 2, n, ['puertas', 'troncos', 'discos', 'martillos', 'troncos']),
  losetas,
}
export const RONDAS = Object.keys(HAZ)
export const crearPista = (id: string, semilla: number) => HAZ[id](semilla)
/** Dónde sale cada quien: en filas para las carreras, en círculo para las losetas. */
export const salida = (p: Pista, i: number, n: number): V3 => p.tipo === 'losetas' ? [Math.sin(i / n * 6.283) * 6.2, .05, Math.cos(i / n * 6.283) * 6.2] : [((i % 6) - 2.5) * 2.1, .05, 7.4 - Math.floor(i / 6) * 2.6]
export const puntoDe = (p: Pista, z: number) => { let k = 0; p.check.forEach((c, i) => { if (z >= c[2] - .5) k = i }); return k }

// ---------- Bots: siguen la ruta, miran por dónde vendrán los golpes y a veces se equivocan
export interface Cabeza { i: number, x: number, z0: number, atora: number, puerta: number, lado: number, calma: number, meta: number, nivel: number, fuera: number[] }
export const nuevaCabeza = (nivel: number): Cabeza => ({ i: 0, x: (Math.random() - .5) * 6, z0: 0, atora: 0, puerta: -1, lado: Math.random() * 2 - 1, calma: 0, meta: -1, nivel, fuera: [] })
const peligro = (L: Pieza[], c: Cuerpo, dx: number, dz: number, t: number, brinca: boolean) => {
  let peor = 0
  for (const q of L) {
    if (!q.s.golpe || Math.abs(q.s.p[2] - c.z) > q.rad + 16) continue
    for (const u of [.12, .26, .4, .56]) { posa(q, t + u); const x = c.x + dx * VEL * u, z = c.z + dz * VEL * u, y = c.y + (brinca ? 9.4 * u - 12 * u * u : 0); if (toca(q, x, y + RADIO, z, RADIO + .22) || toca(q, x, y + ALTO, z, RADIO + .15)) { peor = 1; break } }
    posa(q, t); if (peor) return true
  }
  return false
}
const esquiva = (L: Pieza[], c: Cuerpo, o: Orden, b: Cabeza, t: number) => { for (const s of b.lado > 0 ? [1, -1] : [-1, 1]) for (const [x, z] of [[.75, .65], [1, 0]]) { const nx = c.x + x * s * 4; if (Math.abs(nx) < 6 && !peligro(L, c, x * s, z, t, false)) { o.x = x * s; o.z = z; b.lado = s * Math.abs(b.lado); return true } } return false }
export const piensa = (p: Pista, L: Pieza[], c: Cuerpo, b: Cabeza, t: number, dt: number): Orden => {
  const o: Orden = { x: 0, z: 0, salta: false, clava: false }; let w = p.ruta[Math.min(b.i, p.ruta.length - 1)]
  // Si cayó, retoma la ruta desde donde está
  while (b.i > 0 && c.z < p.ruta[b.i - 1].z - 7) b.i--
  w = p.ruta[Math.min(b.i, p.ruta.length - 1)]
  if (w.p && b.puerta !== b.i) { b.puerta = b.i; let l = w.p.filter(x => !b.fuera.includes(x)); if (!l.length) { l = w.p; b.fuera = [] } b.x = l[Math.floor(Math.random() * l.length)] }
  const r = w.r ?? 1; let tx = Number.isNaN(w.x) ? b.x : w.x + b.lado * Math.max(0, r - .7) * .8, tz = w.z
  if (w.s !== undefined) { const q = posa(L[w.s], t + .25); tx = q.c[0]; tz = w.z; posa(L[w.s], t) }
  const dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz)
  if (d < Math.max(.55, r * .7) || (c.z > w.z + .3 && !w.j && Math.abs(dx) < r + 1.5)) {
    if (w.j) { // Brinco: espera a que la siguiente pieza esté cerca
      const n = p.ruta[b.i + 1]; let ok = true, ax = n?.x ?? 0; if (n?.s !== undefined) { const q = posa(L[n.s], t + .55); ax = q.c[0]; ok = Math.abs(ax - c.x) < 2.4; posa(L[n.s], t) } else if (n && Number.isNaN(n.x)) ax = c.x
      if (c.piso && ok) { o.salta = true; b.i++; const l = Math.hypot(ax - c.x, n.z - c.z) || 1; o.x = (ax - c.x) / l; o.z = (n.z - c.z) / l } else if (w.s !== undefined || d > .3) { o.x = dx * .8; o.z = dz * .8 } return o
    }
    if (b.i < p.ruta.length - 1) { b.i++; if (w.p === undefined && !Number.isNaN(w.x)) b.fuera = [] }
  }
  o.x = dx / (d || 1); o.z = dz / (d || 1); b.calma = Math.max(0, b.calma - dt)
  if (d < 1.2 && w.s !== undefined) { o.x *= d; o.z *= d }
  if (c.piso && b.calma <= 0 && peligro(L, c, o.x, o.z, t, false)) {
    if (Math.random() < [0, .12, .04, .012][b.nivel]) b.calma = .5 // se confía
    else if (!peligro(L, c, o.x, o.z, t, true) && Math.random() < .5) o.salta = true
    else if (p.ruta[b.i].r! >= 2 && esquiva(L, c, o, b, t)) return o
    else if (!peligro(L, c, 0, 0, t, false)) { o.x = o.z = 0 } else { o.z = -1; o.x *= .3 }
  }
  // Atorado contra una puerta que no abre: prueba otra
  if (c.z > b.z0 + .25) { b.z0 = c.z; b.atora = 0 } else b.atora += dt
  if (c.z < b.z0 - 5) b.z0 = c.z
  if (b.atora > 1 && Number.isNaN(w.x)) { b.fuera.push(b.x); b.atora = 0; b.z0 = c.z - .3; for (let i = b.i; i >= 0; i--) if (p.ruta[i].p) { b.i = i; b.puerta = -1; break } }
  else if (b.atora > 4) { b.atora = 0; b.calma = 1.6; o.salta = true; b.lado = Math.random() * 2 - 1 }
  const f = o.salta || !c.piso || w.j ? 1 : [0, .84, .92, .985][b.nivel]; o.x *= f; o.z *= f; return o
}
/** En las losetas: camina hacia donde queda más piso. */
export const piensaLosetas = (p: Pista, c: Cuerpo, b: Cabeza, viva: (i: number) => boolean, dt: number): Orden => {
  const o: Orden = { x: 0, z: 0, salta: false, clava: false }, n = p.sol.length / PISOS, k = Math.max(0, Math.min(PISOS - 1, Math.round(-c.y / 6.5))); b.calma -= dt
  const m = p.sol[b.meta], dm = m ? Math.hypot(m.p[0] - c.x, m.p[2] - c.z) : 0
  if (!m || !viva(b.meta) || Math.floor(b.meta / n) !== k || dm < .5 || b.calma < -2.5) {
    let mejor = -1e9, el = -1; for (let i = k * n; i < (k + 1) * n; i++) { if (!viva(i)) continue; const s = p.sol[i], d = Math.hypot(s.p[0] - c.x, s.p[2] - c.z); if (d < 1.2 || d > 4.2) continue; let v = 0; for (let j = k * n; j < (k + 1) * n; j++) if (viva(j) && Math.hypot(p.sol[j].p[0] - s.p[0], p.sol[j].p[2] - s.p[2]) < 3) v++; const x = v * [0, .3, .7, 1][b.nivel] - d * (b.nivel === 3 ? 1.6 : 1.1) + Math.random() * [0, 6, 3, 1.6][b.nivel]; if (x > mejor) { mejor = x; el = i } }
    b.meta = el; b.calma = 0
  }
  const s = p.sol[b.meta]; if (!s) return o; const dx = s.p[0] - c.x, dz = s.p[2] - c.z, d = Math.hypot(dx, dz) || 1, v = [0, .5, .46, .42][b.nivel]; o.x = dx / d * v; o.z = dz / d * v
  if (c.piso) { const ax = c.x + dx / d * 1.5, az = c.z + dz / d * 1.5; let hay = false; for (let i = k * n; i < (k + 1) * n; i++) if (viva(i) && Math.hypot(p.sol[i].p[0] - ax, p.sol[i].p[2] - az) < LOSETA) { hay = true; break } if (!hay || (b.nivel === 3 && Math.random() < .02)) { o.salta = true; o.x = dx / d; o.z = dz / d } }
  return o
}
export const armaPista = (p: Pista) => armar(p.sol)
