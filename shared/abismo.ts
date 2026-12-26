/** Lo que el servidor y la pantalla de Abismo comparten: zonas, hallazgos, metas y herramientas. */
export const FONDO = 10935
export interface Zona { id: string, nombre: string, desde: number }
export const ZONAS: Zona[] = [
  { id: 'arrecife', nombre: 'Arrecife', desde: 0 }, { id: 'algas', nombre: 'Bosque de algas', desde: 700 }, { id: 'naufragio', nombre: 'Cementerio de barcos', desde: 1700 },
  { id: 'medusas', nombre: 'Jardín de medusas', desde: 2900 }, { id: 'ciudad', nombre: 'Ciudad hundida', desde: 4200 }, { id: 'fumarolas', nombre: 'Fumarolas', desde: 5700 }, { id: 'fosa', nombre: 'La Fosa', desde: 7500 },
]
export const zonaDe = (m: number) => { let i = ZONAS.length - 1; while (i && m < ZONAS[i].desde) i--; return i }

/** Tres por zona: común, raro y legendario. En cada inmersión aparece uno por zona. */
export interface Hallazgo { id: string, nombre: string, zona: number, r: 0 | 1 | 2 }
const H = (zona: number, ...l: [string, string][]): Hallazgo[] => l.map(([id, nombre], r) => ({ id, nombre, zona, r: r as 0 | 1 | 2 }))
export const HALLAZGOS: Hallazgo[] = [
  ...H(0, ['payaso', 'Pez payaso'], ['tortuga', 'Tortuga marina'], ['caballito', 'Caballito dorado']),
  ...H(1, ['estrella', 'Estrella de mar'], ['pulpo', 'Pulpo curioso'], ['nautilo', 'Nautilo arcoíris']),
  ...H(2, ['botella', 'Mensaje en una botella'], ['ancla', 'Ancla del capitán'], ['calavera', 'Calavera con corona']),
  ...H(3, ['medusa', 'Medusa luna'], ['calamar', 'Calamar de cristal'], ['reina', 'Medusa reina']),
  ...H(4, ['anfora', 'Ánfora intacta'], ['mascara', 'Máscara de jade'], ['tridente', 'Tridente de oro']),
  ...H(5, ['cangrejo', 'Cangrejo de lava'], ['rape', 'Pez linterna'], ['perla', 'Perla de fuego']),
  ...H(6, ['dumbo', 'Pulpo dumbo'], ['isopodo', 'Isópodo gigante'], ['kraken', 'Ojo del kraken']),
]
export const RAREZA = [{ n: 'Común', c: '#8fe3ff', mo: 25 }, { n: 'Raro', c: '#c08bff', mo: 60 }, { n: 'Legendario', c: '#ffd23f', mo: 150 }]

export type HerrId = 'sonar' | 'lastre' | 'cambio' | 'tinta'
export const HERR: Record<HerrId, { nombre: string, desc: string }> = {
  sonar: { nombre: 'Sonar', desc: 'Te sopla el principio de una respuesta rara' }, lastre: { nombre: 'Lastre', desc: 'Tu respuesta de esta ronda vale doble' },
  cambio: { nombre: 'Cambio', desc: 'Borra tu respuesta y da otra' }, tinta: { nombre: 'Tinta', desc: 'Les mancha la pantalla a los demás' },
}
export type EventoId = '' | 'doble' | 'corona' | 'rapida'
export const EVENTOS: Record<Exclude<EventoId, ''>, { nombre: string, desc: string }> = {
  doble: { nombre: 'Última bajada', desc: 'Todo vale doble' }, corona: { nombre: 'Corona', desc: 'La respuesta más rara se lleva 300 m extra' }, rapida: { nombre: 'Corriente', desc: 'Las tres más rápidas ganan 200, 120 y 60 m extra' },
}

export interface Cuenta { cof: number, ban: number, ra: number, raM: number, may: number, gor: number, sin: number, via: string[] }
export interface Meta { id: string, nivel: 0 | 1 | 2, txt: string, n: number, multi?: boolean, v: (c: Cuenta, prof: number) => number }
export const MONEDAS_META = [20, 40, 80]
export const METAS: Meta[] = [
  { id: 'm1500', nivel: 0, txt: 'Baja de 1,500 m', n: 1500, v: (_, p) => p }, { id: 'cof1', nivel: 0, txt: 'Abre 2 cofres', n: 2, v: c => c.cof }, { id: 'via2', nivel: 0, txt: 'Encuentra 2 hallazgos', n: 2, v: c => c.via.length }, { id: 'may500', nivel: 0, txt: 'Da una respuesta de 500 m', n: 500, v: c => c.may },
  { id: 'm2900', nivel: 1, txt: 'Llega al Jardín de medusas', n: 2900, v: (_, p) => p }, { id: 'ra3', nivel: 1, txt: 'Haz una racha de 3', n: 3, v: c => c.raM }, { id: 'ban2', nivel: 1, txt: 'Planta 2 banderas', n: 2, multi: true, v: c => c.ban }, { id: 'may800', nivel: 1, txt: 'Da una respuesta de 800 m', n: 800, v: c => c.may }, { id: 'sin5', nivel: 1, txt: 'Da 5 respuestas que nadie repita', n: 5, multi: true, v: c => c.sin },
  { id: 'm4200', nivel: 2, txt: 'Llega a la Ciudad hundida', n: 4200, v: (_, p) => p }, { id: 'gor3', nivel: 2, txt: 'Da 3 respuestas de 700 m', n: 3, v: c => c.gor }, { id: 'cof5', nivel: 2, txt: 'Abre 5 cofres', n: 5, v: c => c.cof }, { id: 'ra5', nivel: 2, txt: 'Haz una racha de 5', n: 5, v: c => c.raM },
]
/** Qué tan rara fue una respuesta, en palabras. */
export const veredicto = (m: number): [string, number] => m >= 900 ? ['Legendaria', 4] : m >= 700 ? ['Rarísima', 3] : m >= 450 ? ['Rara', 2] : m >= 200 ? ['Buena', 1] : ['Muy común', 0]
/** A partir de aquí una respuesta suma a la racha. */
export const RARA = 350
