// Última Brasa: el valle, las herramientas y las reglas que comparten el servidor y la pantalla.
// Doce viajeros, una brasa cada quien. Gana quien la conserve encendida al final de la tercera noche.
import { rng } from './isla'
export const MEDIO = 72, RADIO = .55, VEL = 6.6, MAX_J = 12

// ---------- Terreno
export type Suelo = 'prado' | 'pinar' | 'hielo' | 'ruina' | 'terma' | 'cantera' | 'pantano'
export interface Paraje { n: string, x: number, z: number, r: number, b: Suelo }
export const PARAJES: Paraje[] = [
  { n: 'Aguas Calientes', x: 2, z: 3, r: 11, b: 'terma' }, { n: 'Pinar Hondo', x: -34, z: -24, r: 18, b: 'pinar' }, { n: 'Laguna Quieta', x: 30, z: -32, r: 16, b: 'hielo' },
  { n: 'Molino Caído', x: 43, z: 14, r: 13, b: 'ruina' }, { n: 'Cantera Muda', x: 10, z: 45, r: 14, b: 'cantera' }, { n: 'Charco Negro', x: -38, z: 25, r: 15, b: 'pantano' },
]
export const borde = (x: number, z: number) => { const a = Math.atan2(z, x); return 64 + 2.6 * Math.sin(3 * a + .7) + 1.8 * Math.sin(5 * a + 2) }
const suave = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Solo visual: lomas suaves, la laguna hundida y la ladera que encierra el valle. */
export const altura = (x: number, z: number) => {
  let llano = 1; for (const p of PARAJES) llano = Math.min(llano, suave(p.r * .7, p.r * 1.4, Math.hypot(x - p.x, z - p.z)))
  const d = Math.hypot(x, z) - borde(x, z), l = PARAJES[2]
  return .4 + (Math.sin(x * .11 + .4) * Math.cos(z * .1) + .4 * Math.sin(x * .19 + z * .15)) * .7 * llano - .35 * (1 - suave(l.r * .75, l.r, Math.hypot(x - l.x, z - l.z))) + suave(-1, 14, d) * 11 + Math.max(0, d) * .35
}
export const parajeEn = (x: number, z: number): Paraje | null => { let m = 1, o: Paraje | null = null; for (const p of PARAJES) { const q = Math.hypot(x - p.x, z - p.z) / (p.r * 1.12); if (q < m) { m = q; o = p } } return o }

// ---------- Qué se junta
export const RECURSOS = { lena: { n: 'Leña', max: 12 }, piedra: { n: 'Piedra', max: 8 }, fibra: { n: 'Fibra', max: 8 }, comida: { n: 'Comida', max: 5 } } as const
export type Recurso = keyof typeof RECURSOS
export interface Nodo { x: number, z: number, t: Recurso, e: number }
export const REBROTA = 42e3, JUNTA_MS = 620
/** Talar: cada golpe suelta leña y el último tira el árbol. El hacha vale por dos. Deja un tocón y vuelve a crecer. */
export const TALA = { vida: 3, ms: 640, alc: 2, extra: 1, crece: 70e3 }

export interface Circulo { x: number, z: number, r: number }
export interface Cosa { t: string, x: number, z: number, a: number, e: number }
export interface Valle { cosas: Cosa[], sol: Circulo[], nodos: Nodo[], alijos: { x: number, z: number, a: number }[], salidas: { x: number, z: number }[], arboles: Arbol[] }
/** Árbol que se puede talar: `c` es su lugar en `cosas` y `r` lo grueso del tronco. */
export interface Arbol { x: number, z: number, r: number, c: number }
/** Radio de choque por modelo, sin escalar. */
const CHOQUE: Record<string, number> = { tree_pine_orange_large: .5, tree_pine_yellow_medium: .42, tree_dead_large: .42, tree_dead_medium: .36, tree_single_A: .075, rock_single_C: .17, rock_single_D: .17, rock_single_E: .19, mountain_A: .72, mountain_B: .72, building_destroyed: .52, building_mine_yellow: .75, building_windmill_yellow: .36, tent: .24, column: .42, pillar_decorated: .8, crates_stacked: 1, trunk_large_A: .6, resource_stone: .2 }
let valle: Valle | null = null
export const crearValle = (): Valle => {
  if (valle) return valle
  const R = rng(481516), cosas: Cosa[] = [], sol: Circulo[] = [], nodos: Nodo[] = [], alijos: Valle['alijos'] = [], salidas: Valle['salidas'] = []
  const pon = (t: string, x: number, z: number, a = 0, e = 1) => { cosas.push({ t, x, z, a, e }); if (CHOQUE[t]) sol.push({ x, z, r: CHOQUE[t] * e }) }
  const [T, P, L, M, C, N] = PARAJES
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .2; if (i % 4 !== 1) pon(i % 2 ? 'rock_single_E' : 'rock_single_C', T.x + Math.cos(a) * 12, T.z + Math.sin(a) * 12, a, 7 + R() * 3) }
  pon('building_windmill_yellow', M.x + 3, M.z - 5, .5, 6.4); pon('building_destroyed', M.x - 6, M.z + 4, 1.1, 5.6); pon('building_destroyed', M.x + 6, M.z + 7, 2.8, 5); for (const [i, j] of [[-8, -4], [-3, -9], [0, 3], [9, 0]]) pon('column', M.x + i, M.z + j, 0, 1); pon('crates_stacked', M.x - 1, M.z + 9, .4, .8)
  pon('building_mine_yellow', C.x, C.z + 7, Math.PI, 5.4); pon('mountain_A', C.x - 11, C.z + 4, .4, 3.4); pon('mountain_B', C.x + 14, C.z + 9, 1.7, 3.2); for (const [i, j] of [[-4, -3], [5, -5], [6.5, 2]]) pon('resource_stone', C.x + i, C.z + j, R() * 3, 6)
  pon('tent', P.x + 3, P.z + 2, .8, 7); pon('trunk_large_A', P.x - 4, P.z + 5, .7); pon('tent', L.x - 13, L.z + 9, 2.2, 7); pon('tree_dead_large', N.x - 4, N.z - 6, 0, 1.25); pon('tree_dead_large', N.x + 6, N.z + 3, 2, 1.2); pon('trunk_large_A', N.x, N.z + 5, 2)
  for (const [x, z, a] of [[T.x, T.z - 6, 0], [P.x - 3, P.z - 5, .6], [P.x + 9, P.z + 9, 2], [L.x, L.z, .3], [M.x + 1, M.z + 6, 1], [M.x - 5, M.z - 3, 2.4], [C.x + 1, C.z, 0], [N.x + 1, N.z - 1, 1.2], [N.x - 9, N.z + 5, .2]]) alijos.push({ x, z, a })
  for (let i = 0; i < MAX_J; i++) { const a = i / MAX_J * 6.283 + .13, r = 47 + (i % 2) * 5; salidas.push({ x: Math.cos(a) * r, z: Math.sin(a) * r }) }
  const libre = (x: number, z: number, r: number) => Math.hypot(x, z) < borde(x, z) - 4 && !sol.some(s => Math.hypot(s.x - x, s.z - z) < s.r + r) && !alijos.some(s => Math.hypot(s.x - x, s.z - z) < r + 2) && !salidas.some(s => Math.hypot(s.x - x, s.z - z) < r + 2.2) && !nodos.some(s => Math.hypot(s.x - x, s.z - z) < r + 1.6)
  const busca = (r: number, ok: (b: Suelo) => boolean): [number, number] | null => { for (let k = 0; k < 50; k++) { const x = (R() * 2 - 1) * 64, z = (R() * 2 - 1) * 64; if (libre(x, z, r) && ok(parajeEn(x, z)?.b ?? 'prado')) return [x, z] } return null }
  for (let i = 0; i < 74; i++) { const p = busca(1.9, b => b === 'pinar'); if (p) pon(R() < .5 ? 'tree_pine_orange_large' : 'tree_pine_yellow_medium', p[0], p[1], R() * 6, .62 + R() * .3) }
  for (let i = 0; i < 84; i++) { const p = busca(2.4, b => b === 'prado' || b === 'pantano'); if (p) { const n = parajeEn(p[0], p[1])?.b === 'pantano'; n ? pon('tree_dead_medium', p[0], p[1], R() * 6, .9 + R() * .4) : R() < .68 ? pon('tree_single_A', p[0], p[1], R() * 6, 5.5 + R() * 2.4) : pon('rock_single_D', p[0], p[1], R() * 6, 6 + R() * 4) } }
  const siembra = (t: Recurso, n: number, ok: (b: Suelo) => boolean) => { for (let i = 0; i < n; i++) { const p = busca(1.2, ok); if (p) nodos.push({ x: p[0], z: p[1], t, e: .85 + R() * .35 }) } }
  siembra('lena', 20, b => b === 'pinar'); siembra('lena', 26, b => b !== 'hielo' && b !== 'terma'); siembra('piedra', 12, b => b === 'cantera' || b === 'ruina'); siembra('piedra', 16, b => b !== 'terma' && b !== 'hielo'); siembra('fibra', 12, b => b === 'pantano'); siembra('fibra', 16, b => b === 'prado'); siembra('comida', 7, b => b === 'hielo'); siembra('comida', 17, b => b !== 'cantera' && b !== 'terma')
  const arboles = cosas.flatMap((q, c): Arbol[] => /^tree/.test(q.t) ? [{ x: q.x, z: q.z, r: CHOQUE[q.t] * q.e, c }] : [])
  return valle = { cosas, sol, nodos, alijos, salidas, arboles }
}
const CEL = 6, NC = Math.ceil(MEDIO * 2 / CEL); let rej: number[][] | null = null
const cerca = (x: number, z: number) => { if (!rej) { rej = Array.from({ length: NC * NC }, () => []); const f = (v: number) => Math.max(0, Math.min(NC - 1, Math.floor((v + MEDIO) / CEL))); crearValle().sol.forEach((s, i) => { for (let a = f(s.x - s.r - 1); a <= f(s.x + s.r + 1); a++) for (let b = f(s.z - s.r - 1); b <= f(s.z + s.r + 1); b++) rej![b * NC + a].push(i) }) } const a = Math.floor((x + MEDIO) / CEL), b = Math.floor((z + MEDIO) / CEL); return a < 0 || b < 0 || a >= NC || b >= NC ? [] : rej[b * NC + a] }
/** Saca al personaje de troncos y rocas, y lo deja dentro del valle. */
export const acomoda = <P extends { x: number, z: number }>(p: P, r = RADIO): P => {
  const S = crearValle().sol
  for (let k = 0; k < 2; k++) for (const i of cerca(p.x, p.z)) { const s = S[i], dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz), m = s.r + r; if (d < m) { if (d < 1e-4) p.x += m; else { p.x = s.x + dx / d * m; p.z = s.z + dz / d * m } } }
  const d = Math.hypot(p.x, p.z), b = borde(p.x, p.z) - 1; if (d > b) { p.x *= b / d; p.z *= b / d } return p
}
export const choca = (x: number, z: number, m = 0) => { const S = crearValle().sol; for (const i of cerca(x, z)) if (Math.hypot(S[i].x - x, S[i].z - z) < S[i].r + m) return true; return false }
export const despejado = (x0: number, z0: number, x1: number, z1: number, m = 0) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .6); for (let i = 1; i < n; i++) if (choca(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, m)) return false; return true }

// ---------- Herramientas
export interface Util { id: string, n: string, dano: number, cad: number, alc: number, abre: number, vel?: number }
export const UTILES: Util[] = [
  { id: 'rama', n: 'Vara', dano: 13, cad: 480, alc: 2.5, abre: .95 }, { id: 'lanza', n: 'Lanza', dano: 23, cad: 640, alc: 3.7, abre: .42 },
  { id: 'hacha', n: 'Hacha', dano: 33, cad: 860, alc: 2.7, abre: 1.05 }, { id: 'arco', n: 'Arco', dano: 21, cad: 780, alc: 25, abre: .02, vel: 34 },
]
export type RecetaId = 'fogata' | 'lanza' | 'arco' | 'flechas' | 'trampa' | 'abrigo'
export const RECETAS: { id: RecetaId, n: string, pide: Partial<Record<Recurso, number>>, desc: string }[] = [
  { id: 'fogata', n: 'Fogata', pide: { lena: 3 }, desc: 'Da calor y ahuyenta tiznados, pero el humo se ve de lejos' },
  { id: 'lanza', n: 'Lanza', pide: { lena: 2, piedra: 2 }, desc: 'Pega más fuerte y más lejos que la vara' },
  { id: 'arco', n: 'Arco', pide: { lena: 3, fibra: 3 }, desc: 'Tira de lejos. Trae 6 flechas' },
  { id: 'flechas', n: '4 flechas', pide: { lena: 1, piedra: 1 }, desc: 'Para seguir tirando' },
  { id: 'trampa', n: 'Trampa', pide: { lena: 1, fibra: 2 }, desc: 'Escondida: atora y lastima a quien la pise' },
  { id: 'abrigo', n: 'Abrigo', pide: { fibra: 5 }, desc: 'El frío te quita la mitad' },
]
export const FOGATA = { radio: 5.2, ms: 38e3, max: 2 }, TRAMPA = { radio: 1.1, dano: 18, ms: 2300, max: 3 }, COME = { panza: 34, vida: 12, ms: 900 }, FLECHAS_MAX = 14
export const RODAR = { dist: 4.2, ms: 300, cada: 2400 }
export const TIZNADO = { vida: 40, vel: 5.1, dano: 11, cad: 1100, ve: 17 }
/** Aplausos: al llenar la barra, el público te suelta un farol con regalo. */
export const FAMA = { lleno: 100, golpe: 4, baja: 40, fabrica: 6, tiznado: 14, alijo: 10, aplauso: 22, cadaAplauso: 9000 }
export const F = { herido: 1, atorado: 2, frio: 4, abrigo: 8, junta: 16, come: 32, rueda: 64, farol: 128 }
/** Árbol más a la mano desde un punto, o -1. `ok` descarta los que ya están en el suelo. */
export const arbolCerca = (p: { x: number, z: number }, ok: (k: number) => boolean, alc = TALA.alc) => { let k = -1, m = alc; crearValle().arboles.forEach((q, i) => { const d = Math.hypot(q.x - p.x, q.z - p.z) - q.r; if (d < m && ok(i)) { m = d; k = i } }); return k }

// ---------- Días y noches. Cada noche la helada encoge el valle.
export const DIA_MS = 42e3, NOCHE_MS = 33e3, JORNADA = DIA_MS + NOCHE_MS, JORNADAS = 3, SALIDA_MS = 6000
export const HELADA = [66, 43, 23, 5.5], FINAL_MS = 22e3
/** Momento de la partida: jornada (0-2), si es de noche, cuánto falta para cambiar y la oscuridad de 0 a 1. */
export const momento = (t: number) => {
  t = Math.max(0, t); const f = t >= JORNADA * JORNADAS, j = Math.min(JORNADAS - 1, Math.floor(t / JORNADA)), u = f ? NOCHE_MS + DIA_MS : t - j * JORNADA, noche = u >= DIA_MS
  return { j, noche, final: f, falta: f ? 0 : noche ? JORNADA - u : DIA_MS - u, osc: f ? 1 : noche ? Math.min(1, (u - DIA_MS) / 5000 + .25) * (j === JORNADAS - 1 ? 1 : 1 - suave(NOCHE_MS - 5000, NOCHE_MS, u - DIA_MS)) : suave(DIA_MS - 8000, DIA_MS, u) * .25 }
}
export interface Centro { x: number, z: number }
/** Radio y centro del valle habitable. `c` son los centros de cada noche. */
export const helada = (c: Centro[], t: number) => {
  const m = momento(t), a = c[m.j], b = c[m.j + 1], r0 = HELADA[m.j], r1 = HELADA[m.j + 1]
  if (m.final) { const u = Math.min(1, (t - JORNADA * JORNADAS) / FINAL_MS); return { x: b.x, z: b.z, r: r1 * (1 - u) } }
  const u = m.noche ? Math.min(1, (NOCHE_MS - m.falta) / (NOCHE_MS * .85)) : 0; return { x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u, r: r0 + (r1 - r0) * u }
}

// ---------- Oficios: la maña de cada personaje en el valle, según su poder en la plataforma
export const OFICIOS: Record<string, { n: string, desc: string }> = {
  Escudo: { n: 'Cuero duro', desc: 'Recibes 15% menos daño.' }, Portal: { n: 'Buen diente', desc: 'La comida te llena y te cura el doble.' }, Terremoto: { n: 'Brazo pesado', desc: 'Pegas 20% más de cerca.' },
  'Turbo doble': { n: 'Pies ligeros', desc: 'Corres 8% más rápido.' }, Aceite: { n: 'Mañas de trampero', desc: 'Empiezas con una trampa y las tuyas lastiman el doble.' }, Fantasma: { n: 'Paso de humo', desc: 'Los tiznados casi no te notan.' },
  Rayo: { n: 'Llama viva', desc: 'Empiezas con 3 leños y tus fogatas duran 50% más.' }, 'Imán': { n: 'Olfato', desc: 'Una flecha en el piso señala al rival más cercano.' },
}
export const velocidad = (f: number, poder: string, panza: number) => f & F.atorado ? 0 : VEL * (poder === 'Turbo doble' ? 1.08 : 1) * (f & F.frio ? .84 : 1) * (f & (F.junta | F.come) ? .4 : 1) * (panza <= 0 ? .88 : 1)
