// Piezas comunes: materiales, cuerpo, manos, caras.  Coordenadas en pose de T, pies en y=0, mirando a +Z.
import { S, V, aro, bloque, cap, cil, corta, curva, esf, infla, lado, lamina, par, pon, recorte, resta, ruido, tramo, une } from './sdf'
/** metal, aspereza, relieve (ver acabado.ts), luz propia */
export const MAT = { vinil: [0, .4, 0, 0], goma: [0, .2, 0, 0], piel: [0, .5, 0, 0], cuero: [0, .5, 1, 0], tela: [0, .88, 2, 0], lana: [0, .95, 3, 0], pelo: [0, .8, 4, 0], escama: [0, .36, 5, 0], oro: [1, .2, 6, 0], acero: [1, .3, 6, 0], cobre: [1, .26, 6, 0], laca: [0, .17, 0, 0], piedra: [0, .8, 7, 0], madera: [0, .7, 8, 0], astro: [.3, .3, 9, 0], nieve: [0, .75, 10, 0], luz: [0, .5, 0, 1], cristal: [0, .05, 0, 0] } as const
export type Mat = keyof typeof MAT
export type Peso = 'torso' | 'brazo' | 'pierna' | 'falda' | 'head' | 'chest' | 'hips' | 'spine' | 'mano'
export interface Eje { padre: 'head' | 'chest' | 'hips', p: V, k: V }
export interface P { s: S, c: number | ((x: number, y: number, z: number) => number), m: Mat, w: Peso, h?: number, atras?: boolean, eje?: Eje, vidrio?: number }
export const p = (s: S, c: P['c'], m: Mat, w: Peso, o: Partial<P> = {}): P => ({ s, c, m, w, ...o })
export const mezcla = (a: number, b: number, t: number) => { t = Math.max(0, Math.min(1, t)); const f = (s: number) => Math.round((a >> s & 255) + ((b >> s & 255) - (a >> s & 255)) * t) << s; return f(16) | f(8) | f(0) }
export const sube = (l: P[], q: V = [0, 1.24, 0]): P[] => l.map(x => { const c = x.c; return { ...x, s: pon(x.s, q), c: typeof c === 'function' ? (a: number, b: number, d: number) => c(a - q[0], b - q[1], d - q[2]) : c } })
export const con = (l: P[], o: Partial<P>) => l.map(x => ({ ...x, ...o }))

// ---------- Cuerpo
export const TORSO = une(.16, esf([0, .53, 0], [.31, .2, .27]), esf([0, .72, .02], [.315, .25, .28]), esf([0, 1.0, -.005], [.245, .2, .215]))
export const BRAZO = une(.07, cap([.19, 1.09, -.005], [.45, 1.107, -.014], .1, .092), cap([.45, 1.107, -.014], [.72, 1.107, 0], .09, .085))
export const PIERNA = une(.05, cap([.165, .5, 0], [.172, .3, .005], .135, .12), cap([.172, .3, .005], [.172, .14, -.01], .118, .105))
export const torso = (c: P['c'], m: Mat, k = 0) => p(infla(TORSO, k), c, m, 'torso')
export const mangas = (c: P['c'], m: Mat, k = 0, hasta = .7) => p(par(corta(.03, infla(BRAZO, k), lado([1, 0, 0], hasta))), c, m, 'brazo')
export const punos = (c: number, m: Mat, x = .69, g = .035) => p(par(aro([x, 1.107, 0], .085, g, [0, 0, Math.PI / 2], 1.5)), c, m, 'brazo')
/** Guante de caricatura cerrado alrededor de lo que lleve en la mano. */
export const manos = (c: number, m: Mat = 'vinil', puno = true, garra = 0): P[] => {
  const dedo = (z: number, r: number) => curva([[.85, 1.15, z], [.945, 1.135, z * 1.12], [.985, 1.05, z * 1.15], [.945, .972, z * 1.1], [.885, .972, z]], r, garra ? .012 : r * .95)
  const g = [p(par(une(.045, esf([.825, 1.085, 0], [.1, .085, .125]), dedo(-.083, .05), dedo(0, .054), dedo(.083, .05), curva([[.8, 1.06, .09], [.85, 1.03, .165], [.93, 1.0, .15]], .05, garra ? .014 : .046))), c, m, 'mano', { h: .011 })]
  if (puno) g.push(p(par(une(0, aro([.735, 1.105, 0], .098, .036, [0, 0, Math.PI / 2], 1.1))), c, m, 'mano')); return g
}
export const lineasGuante = (c: number) => p(par(une(0, ...[-.045, 0, .045].map(z => cap([.8, 1.166, z], [.85, 1.168, z * 1.1], .011)))), c, 'vinil', 'mano', { h: .007 })
export const piernas = (c: P['c'], m: Mat, k = 0) => p(par(infla(PIERNA, k)), c, m, 'pierna')
export const botas = (c: number, m: Mat, suela: number, borde?: number, alta = .24): P[] => {
  const f = une(.07, esf([.182, .115, .075], [.128, .105, .195]), cap([.174, .14, -.02], [.172, alta, 0], .122, .128)), l = [p(par(corta(.02, f, tramo(.045, alta))), c, m, 'pierna'), p(par(corta(.02, infla(f, .016), tramo(-.002, .058))), suela, 'goma', 'pierna')]
  if (borde != null) l.push(p(par(aro([.172, alta, 0], .125, .035, undefined, .9)), borde, m === 'cuero' ? 'lana' : m, 'pierna')); return l
}
export const cinto = (c: number, m: Mat, y = .56, g = .05, base = 0): P => p(corta(.02, infla(TORSO, base + .028), tramo(y - g, y + g)), c, m, 'torso')
export const hebilla = (c: number, y = .56, base = 0, r = .075): P[] => { const z = .295 + base; return [p(resta(.01, bloque([0, y, z], [r, r * .85, .03], .022), bloque([0, y, z + .03], [r * .55, r * .42, .035], .01)), c, 'oro', 'torso', { h: .008 }), p(bloque([.02, y, z + .02], [r * .55, .012, .014], .01), c, 'oro', 'torso', { h: .008 })] }
/** Faldón de abrigo o túnica que abre hacia abajo. */
export const FALDA = (y0: number, y1: number, r0: number, r1: number): S => { const s = cil([0, (y0 + y1) / 2, 0], r0, r1, (y1 - y0) / 2, .03); return S((x, y, z) => s.d(x, y, z * 1.12), s.a, s.b) }
export const falda = (c: P['c'], m: Mat, y0 = .3, r0 = .42, r1 = .3, orilla?: number, mo: Mat = m): P[] => { const f = FALDA(y0, .66, r0, r1), h = resta(.02, f, FALDA(y0 - .1, .5, r0 - .03, r1 - .05)), l = [p(h, c, m, 'falda')]; if (orilla != null) l.push(p(resta(.01, corta(.02, infla(f, .014), tramo(y0 - .02, y0 + .06)), FALDA(y0 - .1, .5, r0 - .035, r1 - .05)), orilla, mo, 'falda')); return l }
export const botones = (c: number, ys: number[], z = .3) => p(une(0, ...ys.map(y => esf([0, y, z - Math.max(0, y - .8) * .35 - Math.max(0, .62 - y) * .1], [.034, .034, .022]))), c, 'oro', 'torso', { h: .008 })
export const cuello = (c: number, m: Mat, y = 1.2, R = .2, r = .075) => p(aro([0, y, 0], R, r, [.06, 0, 0], .9), c, m, 'chest')
export const panuelo = (c: number, m: Mat = 'tela'): P[] => [cuello(c, m, 1.2, .2, .07), p(corta(.02, lamina(TORSO, .025, .018), recorte([[-.24, 1.2], [.24, 1.2], [.03, .84], [-.03, .84]], .4, .02, [0, 0, .32])), c, m, 'torso')]
/** Capa con pliegues; cuelga del cuello y se mece. */
export const capa = (c: number, m: Mat = 'tela', forro?: number, y0 = .13, an = .46): P[] => {
  const eje: Eje = { padre: 'chest', p: [0, 1.16, -.18], k: [.32, 0, .1] }, h = 1.17 - y0, F = (dz: number, g: number) => S((x, y, z) => { const t = Math.max(0, Math.min(1, (1.17 - y) / h)), w = .24 + (an - .24) * Math.sqrt(t), zz = -.215 - .12 * Math.min(1, t * 4) - .17 * t ** .8 + .28 * (x / w) ** 2 * (.6 + .3 * t) + Math.sin(x * 26) * .016 * t + dz, a = Math.abs(x) - w, b = Math.max(y0 + Math.cos(x * 13) * .025 - y, y - 1.19), q = Math.abs(z - zz) - g; return Math.max(a, b, q) * .62 + 0 }, [-an, y0 - .03, -.74], [an, 1.2, .2])
  return con([p(F(0, .017), c, m, 'chest'), ...(forro != null ? [p(F(.02, .012), forro, m, 'chest')] : [])], { eje, atras: true, h: .015 })
}
export const hombreras = (c: number, m: Mat, o: { r?: number, capas?: number, borde?: number, pico?: number } = {}): P[] => {
  const { r = .17, capas = 2, borde, pico } = o, l: P[] = []
  for (let i = 0; i < capas; i++) { const e = esf([.29 + i * .085, 1.13 - i * .012, 0], [r * (1 - i * .1), r * (.95 - i * .1), r * (1.1 - i * .1)]), s = corta(.02, resta(.01, e, infla(e, -.03)), lado([0, -1, 0], -1.08 + i * .015), lado([-1, 0, 0], -.2 - i * .1)); l.push(p(par(s), c, m, 'brazo')); if (borde != null) l.push(p(par(corta(.015, infla(e, .014), pon(lado([0, 1, 0], 0), [0, 1.105 - i * .015, 0]), lado([0, -1, 0], -1.062 + i * .015), lado([-1, 0, 0], -.2 - i * .1))), borde, 'oro', 'brazo')) }
  if (pico != null) l.push(p(par(une(0, cap([.33, 1.27, 0], [.43, 1.45, 0], .055, .008), cap([.42, 1.22, 0], [.55, 1.33, 0], .045, .008))), pico, 'oro', 'brazo')); return l
}
/** Peto de armadura con filo y emblema. */
export const peto = (c: number, m: Mat, filo: number): P[] => { const z = corta(.03, infla(TORSO, .035), tramo(.66, 1.17)), f = (a: number, b: number) => corta(.012, infla(TORSO, .052), tramo(a, b)); return [p(z, c, m, 'torso'), p(f(.655, .7), filo, 'oro', 'torso'), p(corta(.012, infla(TORSO, .055), recorte([[-.03, 1.18], [.03, 1.18], [.022, .7], [-.022, .7]], .4, .01, [0, 0, .3])), filo, 'oro', 'torso'), p(aro([0, 1.17, -.005], .175, .032), filo, 'oro', 'chest'), p(par(corta(.012, infla(TORSO, .05), pon(resta(0, cil([0, 0, 0], .125, .125, .3, .01), cil([0, 0, 0], .1, .1, .4, .01)), [.11, .98, .25], [Math.PI / 2, 0, 0]))), filo, 'oro', 'torso', { h: .009 })] }
export const brazales = (c: number, m: Mat, filo: number): P[] => [p(par(corta(.02, infla(BRAZO, .03), lado([-1, 0, 0], -.52), lado([1, 0, 0], .7))), c, m, 'brazo'), p(par(une(0, aro([.53, 1.107, -.008], .118, .02, [0, 0, Math.PI / 2]), aro([.695, 1.107, 0], .114, .02, [0, 0, Math.PI / 2]))), filo, 'oro', 'brazo')]
export const grebas = (c: number, m: Mat, filo: number): P[] => [p(par(esf([.174, .3, .095], [.085, .085, .06])), filo, 'oro', 'pierna'), ...botas(c, m, 0x1c1a20, filo, .26), p(par(corta(.01, infla(esf([.182, .115, .075], [.128, .105, .195]), .013), lado([0, 0, -1], -.19))), filo, 'oro', 'pierna')]
export const gema = (c: number, q: V, r: number, w: Peso, o: Partial<P> = {}): P[] => [p(esf(q, [r, r * 1.15, r * .7]), c, 'luz', w, { h: .008, ...o }), p(aro(q, r * 1.05, r * .34, [Math.PI / 2, 0, 0]), 0xffc233, 'oro', w, { h: .008, ...o })]

// ---------- Cabeza (relativa al hueso: barbilla en 0, centro cerca de .47)
export const testa = (rx = .47, ry = .47, rz = .45, cy = .46, cachete = .5): S => une(.18, esf([0, cy, 0], [rx, ry, rz]), par(esf([rx * .42, cy - ry * .42, rz * .34], [rx * .5 * cachete * 1.3, ry * .38, rz * .5])))
const cono = (x: number, y: number, a: number, b: number, giro = 0): S => pon(S((u, v, w) => { const k0 = Math.hypot(u / a, v / b), k1 = Math.hypot(u / a / a, v / b / b); return Math.max(k1 < 1e-6 ? -Math.min(a, b) : k0 * (k0 - 1) / k1, -w) }, [-a, -b, 0], [a, b, 1.2]), [x, y, 0], [0, 0, giro])
/** Calcomanía con volumen: la parte de la cabeza que cae dentro de un óvalo visto de frente. */
export const sobre = (t: S, k: number, x: number, y: number, a: number, b: number, giro = 0, r = .02) => corta(r, infla(t, k), cono(x, y, a, b, giro))
export interface Ojos { x?: number, y?: number, a?: number, b?: number, blanco?: number, c?: number, iris?: number, enojo?: number, mira?: number, ceja?: number, gceja?: number }
/** Ojos de tinta: óvalo alto con brillo; con `blanco` llevan esclerótica saltona. */
export const ojos = (t: S, o: Ojos = {}): P[] => {
  const { x = .165, y = .5, a = .066, b = .115, c = 0x14101a, blanco, iris, enojo = 0, mira = 0, ceja, gceja = .032 } = o, l: P[] = []
  if (blanco != null) l.push(p(par(sobre(t, .03, x, y, a * 1.75, b * 1.32, 0, .05)), blanco, 'goma', 'head', { h: .011 }))
  const k = blanco != null ? .042 : .018; l.push(...[-1, 1].map(s => p(sobre(t, k, s * x + mira, y - (blanco != null ? .01 : 0), a, b, 0, .025), iris ?? c, 'goma', 'head', { h: .008 })))
  if (iris != null) l.push(...[-1, 1].map(s => p(sobre(t, k + .008, s * x + mira, y - .01, a * .55, b * .62, 0, .015), c, 'goma', 'head', { h: .007 })))
  l.push(...[-1, 1].map(s => p(une(0, sobre(t, k + .013, s * x + mira + a * .28, y + b * .42, a * .34, b * .26, 0, .01), sobre(t, k + .012, s * x + mira - a * .3, y - b * .45, a * .16, b * .12, 0, .008)), 0xffffff, 'luz', 'head', { h: .006 })))
  if (Math.abs(enojo) > .15) l.push(p(par(sobre(t, k + .022, x + .01, y + b * 1.02, a * 2.1, b * .5, enojo, .03)), -1, 'vinil', 'head', { h: .011 }))
  if (ceja != null) l.push(p(par(sobre(t, .045, x + .01, y + b * 1.62, a * 1.75, gceja, enojo || -.1, .03)), ceja, 'pelo', 'head', { h: .01 }))
  return l
}
export interface Boca { y?: number, w?: number, h?: number, curva?: number, dientes?: 0 | 1 | 2, lengua?: boolean, colmillo?: boolean, x?: number }
/** Boca abierta de caricatura: se vacía la cabeza y se ponen fondo, dientes y lengua. */
export const boca = (t: S, o: Boca = {}): { hueco: S, l: P[] } => {
  const { y = .235, w = .17, h = .13, curva: q = 1.1, dientes = 1, lengua = true, colmillo = false, x = 0 } = o
  const forma = (e: number) => S((X, Y, Z) => { const u = X - x, v = Y - y - q * u * u, a = w + e, b = h + e, k0 = Math.hypot(u / a, v / b), k1 = Math.hypot(u / a / a, v / b / b) || 1e-6; return Math.max((k0 * (k0 - 1) / k1) * .85, (v - .018 - e) * .85, -Z) }, [x - w - e, y - h - e, 0], [x + w + e, y + q * w * w + .03 + e, 1.2]), F = forma(0), l: P[] = [p(corta(0, infla(t, -.085), forma(.02)), 0x4a0f1a, 'vinil', 'head', { h: .014 }), p(corta(.025, lamina(t, .004, .016), forma(.014), S((X, Y, Z) => -F.d(X, Y, Z) - .012, [-1, -1, 0], [1, 2, 2])), -2, 'vinil', 'head', { h: .009 })]
  if (dientes) { const banda = (arr: boolean) => { const s = S((X, Y) => { const v = Y - y - q * (X - x) ** 2; return (arr ? Math.max(-v - h * .3 + .01, v - .05) : Math.max(v + h * .62, -v - h * 1.1)) * .85 }, [-1, -1, 0], [1, 2, 1.2]), raya = S(X => { const n = dientes === 2 ? 6 : 4, e = 2 * w / n, u = X - x + (n % 2 ? e / 2 : 0); return Math.abs(u - Math.round(u / e) * e) - .004 }, [-1, -1, 0], [1, 2, 1.2]); return p(resta(.014, corta(.02, infla(t, -.022), forma(-.002), s), raya), 0xfffaf0, 'goma', 'head', { h: .0075 }) }; l.push(banda(true)); if (dientes === 2) l.push(banda(false)) }
  if (lengua) l.push(p(corta(.02, infla(t, -.05), F, esf([x, y - h * .85, .4], [w * .62, h * .5, .4])), 0xff5a6e, 'goma', 'head', { h: .01 }))
  if (colmillo) l.push(p(une(0, ...[-1, 1].map(s => { const X = x + s * w * .6, Y = y + q * (w * .6) ** 2, z = zEn(t, X, Y); return cap([X, Y + .01, z - .02], [X, Y - .085, z + .004], .026, .005) })), 0xfffaf0, 'goma', 'head', { h: .008 }))
  return { hueco: forma(0), l }
}
export const zEn = (t: S, x: number, y: number, atras = false) => { let a = 0, b = 1.1; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; t.d(x, y, atras ? -m : m) < 0 ? a = m : b = m } return atras ? -a : a }
/** Arma la cabeza con su boca y resuelve los colores que dependen de la piel (-1 párpado, -2 labio). */
export const cara = (t: S, c: P['c'], m: Mat, o: Ojos | null, b: Boca | null, base = typeof c === 'number' ? c : c(0, .5, .4)): P[] => { const B = b && boca(t, b), l = [p(B ? resta(.022, t, B.hueco) : t, c, m, 'head', { h: .017 }), ...(o ? ojos(t, o) : []), ...(B?.l ?? [])]; for (const q of l) { if (q.c === -1) { q.c = mezcla(base, 0x1a1020, .14); q.m = m } if (q.c === -2) { q.c = mezcla(base, 0x7a1828, .28); q.m = 'vinil' } } return l }
export const orejas = (t: S, c: number, y = .43, x = .47) => p(par(resta(.03, esf([x, y, 0], [.075, .1, .065]), esf([x + .055, y, .03], [.045, .06, .04]))), c, 'piel', 'head', { h: .012 })
export const nariz = (t: S, c: number, y = .37, r: V = [.07, .06, .07], m: Mat = 'piel') => p(esf([0, y, zEn(t, 0, y) + r[2] * .35], r), c, m, 'head', { h: .011 })
export const piel = (c: number, rub: number, t: number, x = .28, y = .3, r = .13) => (X: number, Y: number, Z: number) => mezcla(c, rub, Z > 0 ? t * Math.max(0, 1 - Math.hypot(Math.abs(X) - x, Y - y) / r) ** .7 : 0)
export const anillo = (n: number, f: (i: number, a: number) => S) => une(0, ...Array.from({ length: n }, (_, i) => f(i, i / n * Math.PI * 2)))
export const cuernos = (l: V[], r0: number, c: P['c'], m: Mat = 'vinil', anillos = 0) => p(par(une(0, curva(l, t => r0 * (1 - t) ** .75 + .006, undefined, 22), ...Array.from({ length: anillos }, (_, i) => { const t = .12 + i * .13, k = Math.min(l.length - 1.001, t * (l.length - 1)), j = Math.floor(k), u = k - j, q = l[j].map((v, e) => v + (l[j + 1][e] - v) * u) as V; return esf(q, r0 * (1 - t) ** .75 * 1.13) }))), c, m, 'head')

/** Gorro, capucha o melena: la cabeza inflada con un hueco ovalado para la cara. */
export const capucha = (t: S, k: number, hy = .42, ha = .37, hb = .36, bajo = -.05): S => resta(.045, corta(.03, infla(t, k), lado([0, -1, 0], -bajo)), esf([0, hy, .56], [ha, hb, .5]))
/** Casquete que cubre de `y` hacia arriba, inclinado con `i` (positivo: sube al frente). */
export const casquete = (t: S, k: number, y: number, i = .25, r = .03): S => corta(r, infla(t, k), pon(lado([0, -1, i], 0), [0, y, 0]))
export const pelo = (t: S, c: number, k = .055, o: { hy?: number, ha?: number, hb?: number, bajo?: number, fr?: number } = {}) => p(ruido(capucha(t, k, o.hy ?? .36, o.ha ?? .4, o.hb ?? .36, o.bajo ?? .1), .014, o.fr ?? 15, [1, .35, 1]), c, 'pelo', 'head')
export const barba = (t: S, c: number, largo = .12, k = .06): P => p(ruido(resta(.03, une(.1, corta(.05, infla(t, k), esf([0, .1, .22], [.45, .27, .36])), esf([0, .02 - largo * .4, .32], [.24, .1 + largo, .15])), esf([0, .245, .56], [.17, .1, .3])), .013, 17, [1, .3, 1]), c, 'pelo', 'head')
export const bigote = (t: S, c: number, w = .3, sube_ = .08): P => { const z = zEn(t, .1, .33) + .05; return p(par(curva([[.0, .345, z + .015], [w * .45, .315, z], [w * .85, .33, z - .05], [w * 1.12, .345 + sube_, z - .1]], q => .055 * (1 - q) ** .6 + .012)), c, 'pelo', 'head', { h: .012 }) }
export const pescuezo = (c: number, m: Mat = 'piel') => p(cil([0, 1.2, -.01], .16, .15, .1, .03), c, m, 'chest')
/** Repite una pieza en espejo cuando no es simétrica por sí sola. */
export const espejo = (s: S): S => S((x, y, z) => s.d(-x, y, z), [-s.b[0], s.a[1], s.a[2]], [-s.a[0], s.b[1], s.b[2]])
/** Flor de pétalos dobles mirando hacia n (giro en X e Y). */
export const flor = (q: V, r: number, c: number, centro: number, rot: V = [0, 0, 0], n = 7): P[] => [p(pon(une(0, anillo(n, (_i, a) => esf([Math.sin(a) * r * .62, Math.cos(a) * r * .62, 0], [r * .4, r * .4, r * .2])), anillo(n, (_i, a) => esf([Math.sin(a + .4) * r * .35, Math.cos(a + .4) * r * .35, r * .16], [r * .3, r * .3, r * .18]))), q, rot), c, 'vinil', 'head', { h: .009 }), p(pon(esf([0, 0, r * .3], r * .24), q, rot), centro, 'lana', 'head', { h: .009 })]
/** Rayo plano para emblemas. */
export const RAYO = (k: number, x = 0, y = 0) => [[.05, .5], [-.3, -.06], [-.04, -.06], [-.12, -.5], [.3, .12], [.05, .12], [.24, .5]].map(q => [q[0] * k + x, q[1] * k + y])
