// Los nueve hoyos de Sartenazo. La bola sale hacia +Z.
import { BOLA, type Hoyo, type Solido, type V3, type Zona } from './fisica'
const A = .42, G = .16 // alto y grueso de las bardas
type P2 = [number, number] | [number, number, number]
const hoyo = (n: string, par: number, tee: P2, copa: P2, f: (h: { piso(x: number, z: number, w: number, l: number, y?: number, mat?: string, o?: Partial<Solido>): void, muro(pts: P2[], y?: number): void, pon(s: Solido): void, rampa(x: number, z: number, w: number, l: number, y0: number, y1: number, mat?: string): void, zona(z: Zona): void, est(x: number, z: number, y?: number): void }) => void, guia: P2[], y = { tee: 0, copa: 0 }): Hoyo => {
  const sol: Solido[] = [], zonas: Zona[] = [], est: V3[] = []
  f({
    /** x, z al centro; w y l son medidas completas; `y` es la altura de arriba. */
    piso: (x, z, w, l, y = 0, mat = 'pasto', o = {}) => sol.push({ t: 'caja', p: [x, y - .3, z], m: [w / 2, .3, l / 2], mat, ...o }),
    muro(pts, y = 0) { for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], l = Math.hypot(c - a, d - b); sol.push({ t: 'caja', p: [(a + c) / 2, y + A / 2 - .1, (b + d) / 2], m: [G, A / 2 + .1, l / 2 + G], r: [Math.atan2(c - a, d - b), 0, 0], mat: 'barda' }) } },
    pon: s => sol.push(s),
    rampa(x, z, w, l, y0, y1, mat = 'rampa') { const h = y1 - y0, th = Math.atan2(h, l), L = Math.hypot(h, l); sol.push({ t: 'caja', p: [x, (y0 + y1) / 2 - .3 * Math.cos(th), z + .3 * Math.sin(th)], m: [w / 2, .3, L / 2], r: [0, -th, 0], mat }) },
    zona: z => zonas.push(z), est: (x, z, y = 0) => est.push([x, y + .55, z]),
  })
  let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const s of sol) { const r = Math.hypot(s.m[0], s.m[2]) * (s.mat === 'pasto' ? .75 : .5); x0 = Math.min(x0, s.p[0] - r); x1 = Math.max(x1, s.p[0] + r); z0 = Math.min(z0, s.p[2] - r); z1 = Math.max(z1, s.p[2] + r) }
  return { n, par, tee: [tee[0], y.tee + BOLA, tee[1]], copa: [copa[0], y.copa, copa[1]], sol, zonas, est, guia: guia.map(([a, b, c = 0]) => [a, c, b]), fondo: Math.min(y.tee, y.copa) - 1.6, deco: [], caja: [x0, z0, x1, z1] }
}
const tubo = (x: number, z: number, r: number, h: number, mat: string, o: Partial<Solido> = {}): Solido => ({ t: 'tubo', p: [x, h / 2, z], m: [r, h / 2, r], mat, ...o })
export const HOYOS: Hoyo[] = [
  hoyo('Calentando la sartén', 2, [0, 1.2], [0, 13], h => {
    h.piso(0, 7.5, 5, 15); h.muro([[-2.5, 0], [2.5, 0], [2.5, 15], [-2.5, 15], [-2.5, 0]])
    h.pon(tubo(0, 6.5, .7, .8, 'tope', { b: 1.15 })); h.pon(tubo(-1.5, 9.5, .45, .8, 'tope', { b: 1.15 })); h.pon(tubo(1.5, 9.5, .45, .8, 'tope', { b: 1.15 }))
    h.est(0, 8); h.est(-1.9, 5); h.est(1.9, 11)
  }, [[0, 1.2], [1.6, 6.5], [0, 9.5], [0, 13]]),
  hoyo('El codo', 2, [0, 1.2], [9.5, 11], h => {
    h.piso(0, 6.5, 4, 13); h.piso(7, 11, 10, 4)
    h.muro([[-2, 0], [2, 0], [2, 9], [12, 9], [12, 13], [.6, 13], [-2, 10.4], [-2, 0]]); h.pon({ t: 'caja', p: [6, .2, 10.1], m: [.25, .35, 1], mat: 'bloque' })
    h.piso(8.2, 12.2, 1.8, 1.3, .012, 'arena', { freno: 5 }); h.est(-1.3, 6); h.est(4, 11.9); h.est(11.2, 9.8)
  }, [[0, 1.2], [0, 10.6], [9.5, 11]]),
  hoyo('Molino de viento', 3, [0, 1.2], [0, 18], h => {
    h.piso(0, 10, 5, 20); h.muro([[-2.5, 0], [2.5, 0], [2.5, 20], [-2.5, 20], [-2.5, 0]])
    // Casa del molino con túnel
    for (const k of [-1, 1]) h.pon({ t: 'caja', p: [k * 1.57, .9, 9.5], m: [.93, .9, 1.1], mat: 'ladrillo' }); h.pon({ t: 'caja', p: [0, 2.6, 9.5], m: [1.6, 1.2, 1.1], mat: 'ladrillo' })
    for (const f of [0, .25]) h.pon({ t: 'caja', p: [0, 2.35, 8.15], m: [2.25, .3, .08], mov: { eje: 2, w: 1.25, f, o: [0, 2.35, 8.15] }, mat: 'aspa' })
    h.pon({ t: 'caja', p: [-1.3, .25, 14.5], m: [.9, .3, .2], r: [.5, 0, 0], mat: 'bloque' }); h.est(0, 9.5); h.est(1.9, 14.4); h.est(-1.9, 17.6)
  }, [[0, 1.2], [0, 9.5], [0, 18]]),
  hoyo('Clavado al vacío', 3, [0, 1.2], [0, 18.4], h => {
    h.piso(0, 3, 4, 6); h.rampa(0, 7.5, 4, 3, 0, 1.1); h.muro([[-2, 6], [-2, 0], [2, 0], [2, 6]])
    h.piso(0, 16.2, 6.4, 8.4); h.muro([[-3.2, 12.4], [-3.2, 20.4], [3.2, 20.4], [3.2, 12.4]]); h.pon(tubo(-1.7, 16.6, .5, .8, 'tope', { b: 1.15 })); h.pon(tubo(1.7, 16.6, .5, .8, 'tope', { b: 1.15 }))
    h.est(0, 10.6, 1.35); h.est(-2.5, 19.6); h.est(2.5, 14)
  }, [[0, 1.2], [0, 18.4]]),
  hoyo('Pinball', 3, [-3.2, 1.2], [0, 15.5], h => {
    h.piso(0, 9, 9, 18); h.muro([[-4.5, 0], [4.5, 0], [4.5, 16], [2.5, 18], [-2.5, 18], [-4.5, 16], [-4.5, 0]]); h.muro([[-1.9, 0], [-1.9, 5]])
    for (const [x, z, r] of [[0, 8, .7], [-2.4, 10.4, .6], [2.4, 10.4, .6], [0, 12.6, .55], [3, 6.2, .5], [-3.2, 13.8, .4], [3.2, 13.8, .4]]) h.pon(tubo(x, z, r, .9, 'tope', { b: 1.35 }))
    h.pon({ t: 'caja', p: [1.4, .25, 4.2], m: [1.5, .25, .16], mov: { eje: 1, w: 1.5, o: [1.4, .25, 4.2] }, mat: 'aspa' }); h.est(2.9, 1.5); h.est(0, 10.3); h.est(-3.7, 16)
  }, [[-3.2, 1.2], [-3, 7.4], [-1.2, 11.6], [0, 15.5]]),
  hoyo('Carrusel', 3, [0, 1.2], [0, 18.6], h => {
    h.piso(0, 3, 4, 6); h.muro([[-2, 6], [-2, 0], [2, 0], [2, 6]]); h.pon({ t: 'tubo', p: [0, -.3, 9.95], m: [3.9, .3, 3.9], mov: { eje: 1, w: .8 }, mat: 'disco' })
    h.pon({ t: 'caja', p: [0, .25, 9.95], m: [2.6, .25, .2], mov: { eje: 1, w: .8, o: [0, .25, 9.95] }, mat: 'aspa' })
    h.piso(0, 17.2, 5, 6.7); h.muro([[-2.5, 14], [-2.5, 20.5], [2.5, 20.5], [2.5, 14]]); h.est(3, 9.95); h.est(-3, 9.95); h.est(0, 15.4)
  }, [[0, 1.2], [0, 6], [2.9, 9.9], [0, 13.9], [0, 18.6]]),
  hoyo('Cañerías', 3, [0, 1.2], [6, 14.5], h => {
    h.piso(0, 5, 7, 10); h.muro([[-3.5, 0], [3.5, 0], [3.5, 10], [-3.5, 10], [-3.5, 0]]); h.piso(6, 13.5, 5.4, 6, 0); h.muro([[3.3, 10.5], [8.7, 10.5], [8.7, 16.5], [3.3, 16.5], [3.3, 10.5]])
    h.piso(-4.6, 14, 4.6, 5.4, 0); h.muro([[-6.9, 11.3], [-2.3, 11.3], [-2.3, 16.7], [-6.9, 16.7], [-6.9, 11.3]])
    for (const x of [-2.4, 0, 2.4]) h.pon({ t: 'tubo', p: [x, .62, 9.3], m: [.62, .62, .62], r: [0, Math.PI / 2, 0], mat: 'tuberia' })
    const boca = (x: number, sal: V3, d: V3, v: number) => h.zona({ t: 'tubo', p: [x, .3, 8.55], m: [.42, .5, .2], sal, d, v }); boca(-2.4, [-4.6, .3, 12.1], [.25, 0, 1], 5); boca(0, [8, .3, 11.2], [-.2, 0, 1], 3.2); boca(2.4, [0, .3, 6.8], [-.3, 0, -1], 5)
    h.zona({ t: 'tubo', p: [-4.6, .3, 15.9], m: [.55, .5, .35], sal: [4.2, .3, 14.5], d: [1, 0, 0], v: 3.6 }); h.pon({ t: 'tubo', p: [-4.6, .62, 16.6], m: [.62, .4, .62], r: [0, Math.PI / 2, 0], mat: 'tuberia' })
    for (const [x, z] of [[-1.2, 5.5], [1.2, 5.5]]) h.pon(tubo(x, z, .4, .8, 'tope', { b: 1.1 })); h.est(3, 3); h.est(-6.2, 14); h.est(8, 15.8)
  }, [[0, 1.2], [0, 8.5], [8, 11.2], [6, 14.5]]),
  hoyo('Barredoras', 3, [0, 1.2], [0, 21], h => {
    h.piso(0, 11.5, 5, 23); h.muro([[-2.5, 0], [2.5, 0], [2.5, 23], [-2.5, 23], [-2.5, 0]])
    for (let i = 0; i < 3; i++) h.pon({ t: 'caja', p: [0, .3, 6 + i * 4.4], m: [1.05, .32, .22], mov: { d: [1.3, 0, 0], T: 3.4 - i * .4, f: i * .33 }, mat: 'aspa' })
    h.zona({ t: 'turbo', p: [0, .3, 2.9], m: [.7, .5, .7], d: [0, 0, 1] }); h.piso(0, 18.6, 2.2, 1, .012, 'arena', { freno: 5 }); h.est(-2, 8.2); h.est(2, 12.6); h.est(0, 17)
  }, [[0, 1.2], [0, 21]]),
  hoyo('La montaña', 4, [0, 1.2], [6.6, 4], h => {
    h.piso(0, 3, 4, 6); h.rampa(0, 8, 4, 4, 0, 1.4); h.piso(0, 12, 4, 4, 1.4); h.muro([[-2, 6], [-2, 0], [2, 0], [2, 6]]); h.muro([[2, 10], [2, 10.05]], 1.4); h.muro([[-2, 10], [-2, 14], [6.6, 14], [8.6, 12], [8.6, 10]], 1.4)
    h.piso(5.3, 12, 6.6, 4, 1.4); h.muro([[2, 10], [4.6, 10]], 1.4); h.rampa(6.6, 8.6, 4, 2.8, 2.3, 1.4); h.piso(6.6, 4.3, 4, 5.8, 2.3); h.muro([[4.6, 7.2], [4.6, 1.4], [8.6, 1.4], [8.6, 7.2]], 2.3)
    for (const x of [-2, 2]) h.pon({ t: 'caja', p: [x, .85, 8], m: [G, .4, 2.12], r: [0, -Math.atan2(1.4, 4), 0], mat: 'barda' }); for (const x of [4.6, 8.6]) h.pon({ t: 'caja', p: [x, 2, 8.6], m: [G, .4, 1.5], r: [0, Math.atan2(.9, 2.8), 0], mat: 'barda' })
    h.pon({ ...tubo(3.4, 12, .55, .8, 'tope', { b: 1.15 }), p: [3.4, 1.8, 12] }); h.est(-1.4, 13.3, 1.4); h.est(5, 11, 1.4); h.est(5.2, 2.2, 2.3)
  }, [[0, 1.2], [0, 6], [0, 10, 1.4], [0, 12, 1.4], [6.6, 12, 1.4], [6.6, 10, 1.4], [6.6, 7.2, 2.3], [6.6, 4, 2.3]], { tee: 0, copa: 2.3 }),
]
/** Lo que falta por recorrer siguiendo la guía: sirve a los bots para comparar tiros. */
export const falta = (H: Hoyo, x: number, z: number, y = 0): number => {
  let d = porGuia(H, x, z, y); for (const q of H.zonas) if (q.t === 'tubo') { const a = Math.hypot(x - q.p[0], z - q.p[2]); if (a < 6) d = Math.min(d, a + 1 + porGuia(H, q.sal![0], q.sal![2], q.sal![1])) } return d
}
const porGuia = (H: Hoyo, x: number, z: number, y: number) => {
  const g = H.guia; let mejor = 1e9
  for (let i = 1; i < g.length; i++) { const [ax, ay, az] = g[i - 1], [bx, by, bz] = g[i], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)); let r = Math.hypot(x - ax - dx * u, z - az - dz * u) * 1.05 + Math.sqrt(l2) * (1 - u) + Math.max(0, Math.abs(y - ay - (by - ay) * u) - .4) * 12; for (let j = i + 1; j < g.length; j++) r += Math.hypot(g[j][0] - g[j - 1][0], g[j][2] - g[j - 1][2]); mejor = Math.min(mejor, r) }
  return Math.min(mejor, Math.abs(y - H.copa[1]) < .5 && Math.hypot(x - H.copa[0], z - H.copa[2]) < 2.5 ? Math.hypot(x - H.copa[0], z - H.copa[2]) : 1e9)
}
export const hacia = (a: number, f: number): V3 => [Math.sin(a) * f, 0, Math.cos(a) * f]
