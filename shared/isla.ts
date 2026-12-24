// Isla Brava: el mapa, las armas y las reglas que comparten el servidor y la pantalla.
// La isla siempre es la misma, así se aprende; lo que cambia en cada partida es el botín y la tormenta.
export const rng = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
export const MITAD = 96, RADIO = .55, VEL = 7.2

// ---------- Lugares
export type Bioma = 'pasto' | 'bosque' | 'nieve' | 'panteon' | 'arena' | 'desierto' | 'cultivo' | 'piedra'
export interface Lugar { n: string, x: number, z: number, r: number, b: Bioma }
export const LUGARES: Lugar[] = [
  { n: 'Castillo Quebrado', x: 0, z: -2, r: 17, b: 'piedra' }, { n: 'Bosque Chismoso', x: -44, z: -40, r: 20, b: 'bosque' }, { n: 'Pico Helado', x: 6, z: -56, r: 17, b: 'nieve' },
  { n: 'Panteón Mezcal', x: 49, z: -39, r: 17, b: 'panteon' }, { n: 'Puerto Chancla', x: 63, z: 6, r: 15, b: 'arena' }, { n: 'Villa Tuerca', x: 42, z: 46, r: 18, b: 'pasto' },
  { n: 'Milpa Alta', x: -4, z: 54, r: 18, b: 'cultivo' }, { n: 'Mina Vieja', x: -49, z: 39, r: 17, b: 'desierto' }, { n: 'Campo Pirata', x: -62, z: -3, r: 13, b: 'arena' },
]
const CAMINOS: [number, number][] = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 1]]
export const borde = (x: number, z: number) => { const a = Math.atan2(z, x); return 82 + 5 * Math.sin(3 * a + 1) + 3.5 * Math.sin(5 * a + 2.3) + 2 * Math.sin(9 * a) }
/** Distancia al camino más cercano, con una curva suave para que no parezcan trazados con regla. */
export const aCamino = (x: number, z: number) => {
  const wx = x + Math.sin(z * .09) * 3.2, wz = z + Math.sin(x * .08 + 2) * 3.2; let m = 1e9
  for (const [i, j] of CAMINOS) { const a = LUGARES[i], b = LUGARES[j], dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((wx - a.x) * dx + (wz - a.z) * dz) / (dx * dx + dz * dz))), d = Math.hypot(wx - a.x - dx * t, wz - a.z - dz * t); if (d < m) m = d }
  return m
}
const suave = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Altura del terreno. Es solo visual: las reglas ocurren en plano. */
export const altura = (x: number, z: number) => {
  const d = Math.hypot(x, z), b = borde(x, z); let llano = 1; for (const l of LUGARES) llano = Math.min(llano, suave(l.r * .75, l.r * 1.5, Math.hypot(x - l.x, z - l.z)))
  const lomas = (Math.sin(x * .085 + 1.3) * Math.cos(z * .075 - .6) + Math.sin(x * .16 - z * .13) * .45 + .5) * 1.25
  return (.35 + lomas * llano * suave(b - 4, b - 20, d)) * suave(b + 2.5, b - 7, d) - 2.4 * suave(b - 3, b + 7, d)
}

// ---------- Decorado y choques
/** Caja (w, d son mitades) o círculo (r). `bajo`: las balas pasan por encima. */
export interface Solido { x: number, z: number, r?: number, w?: number, d?: number, c: number, s: number, bajo?: boolean, R: number }
export interface Cosa { t: string, x: number, z: number, a: number, e: number, y?: number }
export interface Mata { x: number, z: number, r: number, trigo?: boolean }
export interface Mapa { cosas: Cosa[], sol: Solido[], matas: Mata[], cofres: { x: number, z: number, a: number }[], barriles: { x: number, z: number }[], sueltos: { x: number, z: number }[] }
/** Tamaño del choque por modelo, sin escalar: [mitad ancho, mitad fondo] o [radio]. */
const CHOQUE: Record<string, [number, number?, boolean?]> = {
  wall: [2, .5], wall_broken: [2, .5], wall_cracked: [2, .6], wall_half: [1, .5], pillar_decorated: [1, .75], rubble_large: [3.6, 1.2], column: [.4], barrel_large: [.9], box_large: [.8, .8], crates_stacked: [1.05, 1.1], keg_decorated: [1.6, .9], table_long_decorated_A: [1, 2, true],
  trunk_large_A: [.75, .6, true], tree_pine_orange_large: [.55], tree_pine_yellow_medium: [.45], tree_pine_orange_medium: [.45], tree_dead_large: [.45], tree_dead_medium: [.4], pumpkin_orange_jackolantern: [.75], pumpkin_yellow: [.75], gravestone: [.7, .25, true], crypt: [3, 4], fence: [2, .2, true], grave_A: [1, .4, true], grave_B: [1, .4, true], post_lantern: [.3], shrine_candles: [.55], coffin_decorated: [.7, 1.2, true], bench: [1, .5, true], ribcage: [1.2, 1.4],
  building_home_A_blue: [.36, .4], building_home_B_red: [.4, .5], building_home_A_yellow: [.36, .4], building_tavern_green: [.54, .62], building_windmill_yellow: [.36, .36], building_castle_red: [.95, 1.05], building_church_blue: [.45, .56], building_tower_A_blue: [.46, .5], building_tower_B_red: [.52, .55], building_market_yellow: [.8, .55], building_market_red: [.8, .55], building_blacksmith_red: [.58, .56], building_well_blue: [.3], building_mine_yellow: [.75, .9], building_destroyed: [.6, .55], building_lumbermill_green: [.6, .5],
  tree_single_A: [.075], tree_single_B: [.075], rock_single_A: [.14, .13, true], rock_single_C: [.17], rock_single_D: [.17], rock_single_E: [.22, .16], tent: [.24, .24], crate_A_big: [.11, .11], crate_B_big: [.11, .11], barrel: [.1], mountain_A: [.75], mountain_B: [.75], weaponrack: [.1, .06], wheelbarrow: [.12, .2, true], target: [.12, .06, true], resource_lumber: [.2, .2, true], resource_stone: [.2, .2, true],
}
let mapa: Mapa | null = null
export const crearMapa = (): Mapa => {
  if (mapa) return mapa
  const R = rng(20261224), cosas: Cosa[] = [], sol: Solido[] = [], matas: Mata[] = [], cofres: Mapa['cofres'] = [], barriles: Mapa['barriles'] = [], sueltos: Mapa['sueltos'] = []
  const pon = (t: string, x: number, z: number, a = 0, e = 1, y?: number) => {
    cosas.push({ t, x, z, a, e, y }); const k = CHOQUE[t]; if (!k) return
    const [w, d, bajo] = k; sol.push(d == null ? { x, z, r: w * e, c: 1, s: 0, bajo, R: w * e } : { x, z, w: w * e, d: d * e, c: Math.cos(a), s: Math.sin(a), bajo, R: Math.hypot(w, d) * e })
  }
  const cofre = (x: number, z: number, a = 0) => cofres.push({ x, z, a }), kk = (x: number, z: number) => barriles.push({ x, z })
  const P = Math.PI, H = 5.6 // escala de los edificios de aldea
  const muros = (x: number, z: number, a: number, tipos: string) => { const l = 3.2, n = tipos.length; for (let i = 0; i < n; i++) { const t = { m: 'wall', b: 'wall_broken', c: 'wall_cracked' }[tipos[i]]; if (t) { const o = (i - (n - 1) / 2) * l; pon(t, x + Math.cos(a) * o, z - Math.sin(a) * o, a, .8) } } }

  { // Castillo: patio amurallado con cuatro entradas
    const { x, z } = LUGARES[0]
    pon('building_castle_red', x, z - 8.5, 0, 3.3); muros(x - 9.6, z - 13, 0, 'mbc'); muros(x + 9.6, z - 13, 0, 'cmb'); muros(x, z + 13, 0, 'mbm  cmb'); muros(x - 14.2, z, P / 2, 'mcb  bmc'); muros(x + 14.2, z, P / 2, 'bmm  mcb')
    for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) pon(i * j > 0 ? 'building_tower_A_blue' : 'building_tower_B_red', x + i * 14.6, z + j * 13.4, i * j > 0 ? 0 : P, 3.4)
    for (const [i, j] of [[-6, 3], [6, 3], [-6, 8], [6, 8]]) pon('pillar_decorated', x + i, z + j, 0, .75)
    pon('table_long_decorated_A', x, z + 6.5, P / 2, .85); pon('rubble_large', x - 9, z - 4, .5, .6); pon('crates_stacked', x + 10.5, z + 9.6, .3, .8); pon('box_large', x - 11, z + 10, .2, .85); pon('keg_decorated', x + 11, z - 7.5, P / 2, .7)
    cofre(x - 4.6, z - 10.6, 0); cofre(x + 4.6, z - 10.6, 0); cofre(x, z + 2, 0); cofre(x - 11.6, z + 6, P / 2); kk(x + 8, z + 5); kk(x - 8, z - 7)
  }
  { // Bosque: leñadores y claros con hongos
    const { x, z } = LUGARES[1]; pon('building_lumbermill_green', x + 2, z - 3, .4, H); pon('resource_lumber', x + 7, z + 1, .2, 5); pon('resource_lumber', x - 4, z + 2, 1.2, 5); pon('trunk_large_A', x - 7, z - 6, .7); pon('trunk_large_A', x + 9, z - 8, 2); pon('building_home_A_yellow', x - 11, z + 8, 1.1, H); pon('wheelbarrow', x + 6, z + 5, 2, 5.5)
    cofre(x - 3, z - 9); cofre(x + 10, z + 7, 1); cofre(x - 14, z + 3, 2); cofre(x + 1, z + 12, .4); kk(x + 5, z - 7)
  }
  { // Pico Helado
    const { x, z } = LUGARES[2]; pon('mountain_A', x - 5, z - 8, .3, 5.6); pon('mountain_B', x + 9, z - 6, 1, 4.6); pon('mountain_A', x + 13, z + 6, 2, 3.2); pon('building_tower_B_red', x - 12, z + 5, P / 2, 3.2); pon('building_destroyed', x + 2, z + 4, .6, H); pon('tent', x - 5, z + 8, .4, 6); pon('tent', x + 7, z + 11, 2.2, 6); pon('crate_A_big', x - 2.6, z + 8.6, .4, 6)
    cofre(x + 2, z - 2); cofre(x - 9, z, 1); cofre(x + 6.4, z + 5, -1); cofre(x - 13, z - 2, .8); kk(x - 1.5, z + 11)
  }
  { // Panteón
    const { x, z } = LUGARES[3]; pon('crypt', x, z - 7, 0, .95); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if (R() < .86) pon(['gravestone', 'grave_A', 'grave_B'][Math.floor(R() * 3)], x - 9 + i * 6 + R(), z + 1 + j * 4.4 + R() * .7, (R() - .5) * .4, 1)
    for (let i = 0; i < 4; i++) { if (i !== 1) pon('fence', x - 8 + i * 5, z + 15, 0, 1); pon('fence', x - 14, z - 8 + i * 5.4, P / 2, 1); if (i !== 2) pon('fence', x + 13.4, z - 8 + i * 5.4, P / 2, 1) } pon('arch', x - 3, z + 15, 0, 1.05)
    for (const [i, j] of [[-10, -8], [9, -9], [11.5, 9], [-12, 12]]) pon('tree_dead_large', x + i, z + j, R() * 6, 1.1); pon('post_lantern', x - 5, z - 2, 0, 1); pon('post_lantern', x + 5, z - 2, 0, 1); pon('pumpkin_orange_jackolantern', x - 4.4, z - 11, .4); pon('pumpkin_yellow', x + 5, z - 11.5, 0, .9); pon('coffin_decorated', x + 8, z - 3.4, .5); pon('shrine_candles', x - 9, z - 3); pon('ribcage', x + 1.5, z + 11.7, .5, .8)
    cofre(x, z - 1); cofre(x - 7, z - 9.4, .5); cofre(x + 10, z + 4.8, -1.3); cofre(x + 3.6, z + 17); kk(x + 7.4, z - 7.3)
  }
  { // Puerto
    const { x, z } = LUGARES[4]; pon('building_market_red', x - 4, z - 5, P / 2, H); pon('building_market_yellow', x - 3, z + 7, P / 2, H); pon('building_tavern_green', x + 5, z + 1, -P / 2, H * .95); for (const [i, j, t] of [[3, -7, 'crates_stacked'], [6, -9.5, 'box_large'], [-9, 1, 'crates_stacked'], [5, 9.6, 'barrel_large'], [7.2, 8.6, 'barrel_large'], [0, 12, 'box_large'], [-10, -9, 'barrel_large']] as const) pon(t, x + i, z + j, R() * 3, .9)
    cofre(x + 1.6, z - 3.6, 1); cofre(x + 8, z - 5.6, -1); cofre(x - 8, z + 11, .4); cofre(x + 3, z + 13.4, 2); kk(x + 1, z + 6); kk(x - 6.6, z - 11)
  }
  { // Villa
    const { x, z } = LUGARES[5]; pon('building_well_blue', x, z, 0, H); pon('building_church_blue', x + 1, z - 12, 0, H); pon('building_tavern_green', x - 11.5, z - 5, P / 2, H); pon('building_home_A_blue', x + 11, z - 6, -P / 2, H); pon('building_home_B_red', x + 11, z + 4, -P / 2, H); pon('building_home_A_yellow', x - 10, z + 6, P / 2, H); pon('building_blacksmith_red', x - 1, z + 12, P, H); pon('building_home_B_red', x + 9, z + 13, P * .8, H * .95)
    pon('wheelbarrow', x + 5, z + 5, .8, 5.5); pon('bench', x - 4, z - 4, .8, .9); pon('barrel_large', x - 7, z + 10.6, 0, .8); pon('crates_stacked', x + 5.6, z - 9, .3, .8)
    cofre(x - 5.4, z - 12, .2); cofre(x + 6.6, z - 1, -P / 2); cofre(x - 6, z + 14, .5); cofre(x + 15.6, z - 1, -P / 2); cofre(x + 4.6, z + 9.6, 2.6); kk(x - 5.6, z + 2.4); kk(x + 6, z - 5)
  }
  { // Milpa: trigo para esconderse
    const { x, z } = LUGARES[6]; pon('building_windmill_yellow', x - 6, z - 7, .3, H * 1.1); pon('building_windmill_yellow', x + 13, z + 4, -.5, H); pon('building_home_A_yellow', x + 5, z - 9, 0, H)
    for (const [i, j] of [[-10, 2], [-6, 5], [-10, 8], [-5, 10.4], [1, 3], [5, 6], [1, 9], [6, 12], [-14, 5]]) matas.push({ x: x + i, z: z + j, r: 2.7, trigo: true }); for (let i = 0; i < 5; i++) pon('fence', x - 12 + i * 5.6, z + 15.4, 0, .9); pon('pumpkin_orange_jackolantern', x - 1.6, z - 2.4, .3, .8); pon('pumpkin_yellow', x + 9, z - 1.4, 0, .8); pon('wheelbarrow', x + 9, z + 1.4, 1, 5.5)
    cofre(x - 1.6, z + 6.2, .3); cofre(x - 11, z - 6, 1); cofre(x + 9.6, z - 9, -1); cofre(x + 10.6, z + 9.4, 2); kk(x - 1.4, z - 7)
  }
  { // Mina
    const { x, z } = LUGARES[7]; pon('building_mine_yellow', x - 2, z - 6, 0, H * 1.05); pon('mountain_B', x - 11, z - 8, 0, 4.4); pon('mountain_A', x + 11, z - 7, 1.4, 3.8); pon('mountain_B', x - 11, z + 9, 2, 3.6); for (const [i, j] of [[5, 2], [-6, 4], [1, 9]]) pon('resource_stone', x + i, z + j, R() * 3, 6); pon('crates_stacked', x + 9, z + 5, .5, .8); pon('box_large', x - 4, z + 11.6, .6, .9); pon('ribcage', x + 9, z + 12.5, 1, .9)
    cofre(x + 5.4, z - 5, 0); cofre(x - 8, z, 1); cofre(x + 4.6, z + 6, -.6); cofre(x - 3.4, z + 14.4, 3); kk(x + 1.4, z + 3); kk(x + 6.8, z + 9.4)
  }
  { // Piratas
    const { x, z } = LUGARES[8]; for (const [i, j, a] of [[-6, -6, .7], [6, -7, -.7], [-8, 4, 1.8], [5, 6, -2.2]]) pon('tent', x + i, z + j, a, 8.5); pon('ribcage', x - 1, z - 10, .4); pon('crates_stacked', x + 9.4, z - 1, .2, .85); pon('barrel_large', x - 2.6, z + 8.6, 0, .85); pon('target', x - 11, z - 2, P / 2, 7); pon('weaponrack', x + 1, z + 10.6, P, 8)
    cofre(x, z, .6); cofre(x - 6.4, z - .6, 1.6); cofre(x + 5, z + 10.6, 2.6); kk(x + 1.6, z - 4)
  }

  // --- Fuera de los lugares: árboles y piedras según el terreno
  const libre = (x: number, z: number, r: number) => Math.hypot(x, z) < borde(x, z) - 8 && aCamino(x, z) > r + 2.2 && !sol.some(s => Math.hypot(s.x - x, s.z - z) < s.R + r) && !cofres.some(c => Math.hypot(c.x - x, c.z - z) < r + 2) && !matas.some(m => Math.hypot(m.x - x, m.z - z) < m.r + r) && !barriles.some(m => Math.hypot(m.x - x, m.z - z) < r + 1.6)
  const alAzar = (r: number, n = 30): [number, number, Bioma, number] | null => { for (let k = 0; k < n; k++) { const x = (R() * 2 - 1) * 88, z = (R() * 2 - 1) * 88; if (!libre(x, z, r)) continue; const [b, d] = biomaEn(x, z); return [x, z, b, d] } return null }
  for (let i = 0; i < 330; i++) {
    const p = alAzar(1.9); if (!p) continue; const [x, z, b, d] = p, a = R() * 6.28, k = R(); if (d < 9 && b !== 'bosque') continue
    if (b === 'bosque' && k < .85) pon(['tree_pine_orange_large', 'tree_pine_yellow_medium', 'tree_pine_orange_medium'][Math.floor(R() * 3)], x, z, a, .8 + R() * .35)
    else if (b === 'nieve') k < .6 ? pon('tree_single_A', x, z, a, 5.5 + R() * 2) : pon('rock_single_E', x, z, a, 6 + R() * 3)
    else if (b === 'panteon') k < .7 ? pon(R() < .5 ? 'tree_dead_large' : 'tree_dead_medium', x, z, a, .9 + R() * .4) : pon('pumpkin_orange_jackolantern', x, z, a, .8 + R() * .4)
    else if (b === 'desierto' || b === 'arena') { if (k < .55) pon(R() < .5 ? 'rock_single_D' : 'rock_single_E', x, z, a, 6 + R() * 5) }
    else if (k < .72) pon(R() < .6 ? 'tree_single_B' : 'tree_single_A', x, z, a, 5 + R() * 2.2); else if (k < .88) pon(R() < .5 ? 'rock_single_C' : 'rock_single_E', x, z, a, 6 + R() * 3.5)
  }
  for (let i = 0; i < 62; i++) { const r = 1.7 + R() * 1.1, p = alAzar(r + .3); if (p) { matas.push({ x: p[0], z: p[1], r }); if (R() < .4) matas.push({ x: p[0] + r * 1.1, z: p[1] + r * .5, r: r * .8 }) } }
  for (let i = 0; i < 16; i++) { const p = alAzar(1.6); if (p) cofre(p[0], p[1], R() * 6.28) } for (let i = 0; i < 12; i++) { const p = alAzar(1.4); if (p) kk(p[0], p[1]) }
  // Puntos de botín suelto: cerca de cada lugar y repartidos por el campo
  const vacio = (x: number, z: number) => Math.hypot(x, z) < borde(x, z) - 6 && !sol.some(s => Math.hypot(s.x - x, s.z - z) < s.R + .8) && !cofres.some(c => Math.hypot(c.x - x, c.z - z) < 1.8) && !barriles.some(c => Math.hypot(c.x - x, c.z - z) < 1.5) && !sueltos.some(c => Math.hypot(c.x - x, c.z - z) < 3)
  for (const l of LUGARES) for (let i = 0, k = 0; i < 6 && k < 80; k++) { const a = R() * 6.28, d = R() * l.r, x = l.x + Math.cos(a) * d, z = l.z + Math.sin(a) * d; if (vacio(x, z)) { sueltos.push({ x, z }); i++ } }
  for (let i = 0, k = 0; i < 34 && k < 600; k++) { const x = (R() * 2 - 1) * 80, z = (R() * 2 - 1) * 80; if (vacio(x, z)) { sueltos.push({ x, z }); i++ } }
  for (const c of cofres) for (let k = 0; k < 4; k++) for (const s of sol) empuja(s, c, 1.15)
  for (const c of cofres) sol.push({ x: c.x, z: c.z, r: .7, c: 1, s: 0, bajo: true, R: .7 })
  return mapa = { cosas, sol, matas, cofres, barriles, sueltos }
}
/** Bioma dominante y distancia al centro de su lugar. */
export const biomaEn = (x: number, z: number): [Bioma, number] => {
  const wx = x + Math.sin(z * .13) * 3, wz = z + Math.sin(x * .11 + 1) * 3; let b: Bioma = 'pasto', m = 1e9, dd = 99
  for (const l of LUGARES) { const d = Math.hypot(wx - l.x, wz - l.z), q = d / (l.r * (l.b === 'piedra' ? .95 : 1.45)); if (q < 1 && q < m) { m = q; b = l.b; dd = Math.max(0, d - l.r * .6) } }
  if (Math.hypot(x, z) > borde(x, z) - 9 && b !== 'nieve') b = 'arena'
  return [b, dd]
}

// ---------- Rejilla para choques y rutas
const CEL = 4, NC = Math.ceil(MITAD * 2 / CEL); let rej: number[][] | null = null
const rejilla = () => { if (rej) return rej; rej = Array.from({ length: NC * NC }, () => []); crearMapa().sol.forEach((s, i) => { const f = (v: number) => Math.max(0, Math.min(NC - 1, Math.floor((v + MITAD) / CEL))); for (let a = f(s.x - s.R - 1); a <= f(s.x + s.R + 1); a++) for (let b = f(s.z - s.R - 1); b <= f(s.z + s.R + 1); b++) rej![b * NC + a].push(i) }); return rej }
export const cerca = (x: number, z: number) => { const a = Math.floor((x + MITAD) / CEL), b = Math.floor((z + MITAD) / CEL); return a < 0 || b < 0 || a >= NC || b >= NC ? [] : rejilla()[b * NC + a] }
const empuja = (s: Solido, p: { x: number, z: number }, r: number) => {
  const dx = p.x - s.x, dz = p.z - s.z
  if (s.r != null) { const d = Math.hypot(dx, dz), m = s.r + r; if (d < m) { const k = d > 1e-4 ? m / d : 0; if (k) { p.x = s.x + dx * k; p.z = s.z + dz * k } else p.x += m } return }
  // a coordenadas de la caja (giro igual al de three.js alrededor de Y)
  const u = dx * s.c - dz * s.s, v = dx * s.s + dz * s.c, cu = Math.max(-s.w!, Math.min(s.w!, u)), cv = Math.max(-s.d!, Math.min(s.d!, v)); let nu = u, nv = v
  if (cu === u && cv === v) { const pu = s.w! - Math.abs(u), pv = s.d! - Math.abs(v); if (pu < pv) nu = (u < 0 ? -1 : 1) * (s.w! + r); else nv = (v < 0 ? -1 : 1) * (s.d! + r) }
  else { const eu = u - cu, ev = v - cv, d = Math.hypot(eu, ev); if (d >= r) return; nu = cu + eu / d * r; nv = cv + ev / d * r }
  p.x = s.x + nu * s.c + nv * s.s; p.z = s.z - nu * s.s + nv * s.c
}
/** Saca al personaje de muros, barriles en pie y agua honda. */
export const acomoda = (p: { x: number, z: number }, rotos?: ArrayLike<number | boolean>, r = RADIO) => {
  const M = crearMapa()
  for (let k = 0; k < 3; k++) { for (const i of cerca(p.x, p.z)) empuja(M.sol[i], p, r); if (rotos) for (let i = 0; i < M.barriles.length; i++) if (!rotos[i]) { const b = M.barriles[i], dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz); if (d < .7 + r && d > 1e-4) { p.x = b.x + dx / d * (.7 + r); p.z = b.z + dz / d * (.7 + r) } } }
  const d = Math.hypot(p.x, p.z), b = borde(p.x, p.z) - 1.2; if (d > b) { p.x *= b / d; p.z *= b / d } return p
}
export const dentro = (x: number, z: number, m = 0, balas = false) => { const M = crearMapa(); for (const i of cerca(x, z)) { const s = M.sol[i]; if (balas && s.bajo) continue; const dx = x - s.x, dz = z - s.z; if (s.r != null ? Math.hypot(dx, dz) < s.r + m : Math.abs(dx * s.c - dz * s.s) < s.w! + m && Math.abs(dx * s.s + dz * s.c) < s.d! + m) return true } return false }
/** ¿Se ve de a a b? */
export const linea = (x0: number, z0: number, x1: number, z1: number, m = 0, balas = true) => { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / .45); for (let i = 1; i < n; i++) if (dentro(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n, m, balas)) return false; return true }
export const enMata = (x: number, z: number) => crearMapa().matas.some(m => (m.x - x) ** 2 + (m.z - z) ** 2 < (m.r - .15) ** 2)

// ---------- Armas y botín
export interface Arma { id: string, n: string, dano: number, cad: number, carga: number, rec: number, vel: number, alc: number, abre: number, perd: number, radio?: number, arco?: boolean, dos: boolean, desc: string }
export const ARMAS: Arma[] = [
  { id: 'sarten', n: 'Sartén', dano: 24, cad: 430, carga: 0, rec: 0, vel: 0, alc: 2.5, abre: .9, perd: 1, dos: false, desc: 'Cuerpo a cuerpo' },
  { id: 'ballestin', n: 'Ballestín', dano: 17, cad: 250, carga: 12, rec: 1100, vel: 40, alc: 20, abre: .03, perd: 1, dos: false, desc: 'Rápido y parejo' },
  { id: 'grapadora', n: 'Grapadora', dano: 8, cad: 90, carga: 32, rec: 1500, vel: 42, alc: 18, abre: .1, perd: 1, dos: true, desc: 'Lluvia de grapas' },
  { id: 'trabuco', n: 'Trabuco', dano: 9, cad: 850, carga: 4, rec: 1600, vel: 38, alc: 10.5, abre: .3, perd: 8, dos: true, desc: 'Devastador de cerca' },
  { id: 'tronador', n: 'Tronador', dano: 18, cad: 190, carga: 22, rec: 1600, vel: 48, alc: 26, abre: .035, perd: 1, dos: true, desc: 'Preciso a media distancia' },
  { id: 'ballesta', n: 'Ballestota', dano: 55, cad: 1100, carga: 4, rec: 2000, vel: 72, alc: 36, abre: .004, perd: 1, dos: true, desc: 'Un tiro, un susto' },
  { id: 'baston', n: 'Bastón de lumbre', dano: 32, cad: 650, carga: 6, rec: 1800, vel: 23, alc: 22, abre: .01, perd: 1, radio: 2.6, dos: false, desc: 'Bolas de fuego que revientan' },
  { id: 'piñatero', n: 'Lanzapiñatas', dano: 46, cad: 950, carga: 3, rec: 2300, vel: 19, alc: 20, abre: .01, perd: 1, radio: 3.8, arco: true, dos: true, desc: 'Solo cae del cielo' },
]
export const RAREZAS = [{ n: 'Común', c: '#c3cfd2', k: 1 }, { n: 'Rara', c: '#38a4ff', k: 1.12 }, { n: 'Épica', c: '#b65cff', k: 1.25 }, { n: 'Legendaria', c: '#ffb52e', k: 1.4 }]
/** Cosas que se juntan: tope y nombre. */
export const COSAS = { vida: { n: 'Botiquín', max: 3, ms: 2000 }, escudo: { n: 'Poción de escudo', max: 3, ms: 1600 }, bomba: { n: 'Bomba', max: 4, ms: 0 } } as const
export type CosaId = keyof typeof COSAS
export const BOMBA = { radio: 4.2, dano: 58, vuelo: 700, mecha: 500, alc: 15 }, BARRIL = { radio: 4.6, dano: 45 }
/** Desviación de cada perdigón, igual en el servidor y en pantalla. */
export const rafaga = (w: Arma, a: number, n: number) => { const R = rng(n * 7919 + 13); return Array.from({ length: w.perd }, (_, i) => a + (w.perd > 1 ? ((i + .5) / w.perd * 2 - 1) * w.abre + (R() - .5) * .06 : (R() - .5) * 2 * w.abre)) }

// ---------- Tormenta
export const TORMENTA = [{ espera: 38, cierra: 24, r: 50, dano: 2 }, { espera: 22, cierra: 20, r: 29, dano: 4 }, { espera: 17, cierra: 18, r: 14, dano: 7 }, { espera: 12, cierra: 15, r: 6, dano: 11 }, { espera: 8, cierra: 14, r: 0, dano: 16 }]
export const R0 = 104
export interface Zona { f: number, t0: number, x0: number, z0: number, r0: number, x1: number, z1: number, r1: number }
/** Centro y radio de la tormenta en este momento (ms desde el inicio de la fase). */
export const zonaEn = (z: Zona, now: number) => { const T = TORMENTA[Math.min(z.f, TORMENTA.length - 1)], u = Math.max(0, Math.min(1, ((now - z.t0) / 1000 - T.espera) / T.cierra)); return { x: z.x0 + (z.x1 - z.x0) * u, z: z.z0 + (z.z1 - z.z0) * u, r: z.r0 + (z.r1 - z.r0) * u, u, dano: T.dano } }

// ---------- Poderes: cada personaje de la plataforma tiene su versión para la isla
export const PODERES: Record<string, { desc: string, ms: number, recarga: number }> = {
  Escudo: { desc: 'Tres segundos y medio sin recibir daño.', ms: 3500, recarga: 22 }, Portal: { desc: 'Salta 11 metros hacia donde apuntas, aunque haya muros.', ms: 0, recarga: 14 }, Terremoto: { desc: 'Golpea, lastima y frena a todos los que tengas cerca.', ms: 0, recarga: 18 },
  'Turbo doble': { desc: 'Corres mucho más rápido por cuatro segundos.', ms: 4000, recarga: 17 }, Aceite: { desc: 'Deja un charco que frena y quema a quien lo pisa.', ms: 0, recarga: 15 }, Fantasma: { desc: 'Invisible cinco segundos, o hasta que dispares.', ms: 5000, recarga: 20 },
  Rayo: { desc: 'Cae un rayo sobre el rival más cercano. Se puede esquivar.', ms: 0, recarga: 17 }, 'Imán': { desc: 'Jala hasta ti al rival que tengas en la mira.', ms: 0, recarga: 16 },
}
export const BANDERA = { herido: 1, escudo: 2, invisible: 4, turbo: 8, lento: 16, usando: 32, recargando: 64, mata: 128 }
export const velocidad = (f: number, sarten: boolean) => VEL * (f & BANDERA.turbo ? 1.5 : 1) * (f & BANDERA.lento ? .5 : 1) * (f & BANDERA.usando ? .55 : 1) * (sarten ? 1.08 : 1)
export const RODAR = { dist: 4.6, ms: 300, cada: 2300 }
export const MAPA_MS = 11e3, CAIDA_MS = 2800
