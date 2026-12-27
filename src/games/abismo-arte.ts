// Arte de Abismo: juguetes modelados y sacados con tools/render/mar*.py. Los que vienen en blanco se tiñen aquí con el color de la zona.
export type G = CanvasRenderingContext2D
export const lienzo = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c }
export const mezcla = (a: string, b: string, t: number) => { const p = (s: string) => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('') }
export const azarDe = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
const lin = (g: G, y0: number, y1: number, ...c: string[]) => { const l = g.createLinearGradient(0, y0, 0, y1); c.forEach((k, i) => l.addColorStop(i / (c.length - 1), k)); return l }

const fotos = new Map<string, HTMLImageElement>()
/** Imagen de /arte/abismo. Mientras no llega, `lista` da falso y quien la pide dibuja nada. */
export const foto = (n: string) => { let i = fotos.get(n); if (!i) { i = new Image(); i.src = `/arte/abismo/${n}.webp`; fotos.set(n, i) } return i }
const lista = (i: HTMLImageElement) => i.complete && i.naturalWidth > 0
const cache = new Map<string, HTMLCanvasElement>(), nada = lienzo(1, 1)
export const limpiaArte = () => cache.clear()
const guarda = (id: string, w: number, h: number, e: number, de: string[], f: (g: G, ...i: HTMLImageElement[]) => void) => {
  let c = cache.get(id); if (c) return c; const im = de.map(foto); if (!im.every(lista)) return nada
  c = lienzo(w * e, h * e); const g = c.getContext('2d')!; g.scale(e, e); g.imageSmoothingQuality = 'high'; f(g, ...im); cache.set(id, c); return c
}
/** Multiplica la figura blanca por un color y conserva su silueta. */
const tine = (g: G, i: HTMLImageElement, w: number, h: number, c: string | CanvasGradient) => { g.drawImage(i, 0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.fillStyle = c; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-in'; g.drawImage(i, 0, 0, w, h); g.globalCompositeOperation = 'source-over' }
const vela = (g: G, w: number, h: number, c: string, a: number) => { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = c; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over' }

export const hallazgo = (id: string, t = 160) => guarda('h' + id + t, t, t, 1, [id], (g, i) => g.drawImage(i, 0, 0, t, t))
/** Retrato de un hallazgo para la interfaz: se pinta solo en cuanto llega la imagen. */
export const retrato = (id: string) => { const c = lienzo(200, 200), i = foto(id), f = () => c.getContext('2d')!.drawImage(i, 0, 0, 200, 200); lista(i) ? f() : i.addEventListener('load', f, { once: true }); return c }

/** Caja de cada pieza en pixeles, cuántas versiones hay y qué color de la zona lleva. Se paran sobre (0,0). */
const PIEZAS: Record<string, [number, number, number, ((v: number, c: string[]) => string)?]> = {
  coral: [230, 210, 2, (v, c) => c[v % 4]], abanico: [150, 140, 2, (v, c) => c[(v + 1) % 4]], cerebro: [140, 90, 2, (v, c) => c[(v + 2) % 4]], tubos: [120, 140, 1, (v, c) => c[(v + 3) % 4]], anemona: [190, 110, 1, (v, c) => mezcla(c[(v + 1) % 4], '#ffffff', .15)],
  roca: [170, 90, 2, (_, c) => mezcla(c[4], '#ffffff', .35)], barril: [90, 80, 2], tesoro: [150, 90, 2], columna: [110, 240, 2, (_, c) => mezcla(c[4], '#ffffff', .55)], farol: [170, 200, 1], chimenea: [180, 220, 2], cristal: [170, 180, 1, (v, c) => c[v % 3]], hongo: [200, 170, 1, (v, c) => c[v % 3]], huesos: [220, 120, 1],
}
/** Pieza teñida del color del agua según qué tan lejos esté. */
export const pieza = (id: string, v: number, c: string[], clave: string, agua: string, bruma: number, e: number) => {
  const [w0, h0, n, col] = PIEZAS[id], w = w0 + 20, h = h0 + 20
  return { c: guarda(`p${id}${v}${clave}${bruma}${e}`, w, h, e, [`p_${id}${v % n}`], (g, i) => { col ? tine(g, i, w, h, col(v, c)) : g.drawImage(i, 0, 0, w, h); if (bruma) vela(g, w, h, agua, bruma) }), w, h, ox: w0 / 2 + 10, oy: h0 + 4 }
}
/** Hoja de alga ya con su tono. */
export const hoja = (c: string, a: number, e: number) => guarda(`hoja${c}${a}${e}`, 100, 40, e, ['hoja'], (g, i) => { g.drawImage(i, 0, 0, 100, 40); if (a) vela(g, 100, 40, c, a) })
const CON_LUZ = ['naufragio', 'ciudad', 'fumarolas', 'fosa']
/** Escena grande de cada zona, a media distancia: 1240 x 760 con el suelo en y = 680. */
export const escena = (z: string, a: string, b: string, l: string, e: number) => guarda('e' + z, 1240, 760, e, ['e_' + z, ...CON_LUZ.includes(z) ? [`e_${z}_luz`] : []], (g, i, luz) => {
  tine(g, i, 1240, 760, lin(g, 60, 720, mezcla(a, '#ffffff', .22), b)); if (!luz) return
  const c = lienzo(1240, 760), k = c.getContext('2d')!; tine(k, luz, 1240, 760, mezcla(l, '#ffffff', .25)); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(14px)'; g.globalAlpha = .8; g.drawImage(c, 0, 0); g.filter = 'none'; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'
})
/** Batiscafo: todo el juguete y encima solo el casco, teñido del color de quien maneja. */
export const nave = (color: string, e: number) => guarda('n' + color + e, 200, 170, e, ['nave', 'nave_casco'], (g, i, casco) => { const c = lienzo(200 * e, 170 * e), k = c.getContext('2d')!; k.scale(e, e); tine(k, casco, 200, 170, color); g.drawImage(i, 0, 0, 200, 170); g.drawImage(c, 0, 0, 200, 170) })
export const cofre = (ab: boolean, e: number) => guarda('c' + ab + e, 130, 120, e, ['cofre' + +ab], (g, i) => g.drawImage(i, 0, 0, 130, 120))
/** Pez de cardumen, mirando a la izquierda. */
export const pez = (c: string, v: number, e: number) => guarda('z' + c + v + e, 80, 60, e, ['pez' + v], (g, i) => tine(g, i, 80, 60, c))
/** Animales grandes de paso, mirando a la izquierda, en 540 x 300. */
export const gigante = (z: string, agua: string) => { const cerca = ['arrecife', 'algas', 'naufragio', 'ciudad'].includes(z); return guarda('g' + z, 540, 300, 1.2, [cerca ? 'g_' + z : 'rape'], (g, i) => { cerca ? g.drawImage(i, 0, 0, 540, 300) : g.drawImage(i, 120, 0, 300, 300); vela(g, 540, 300, agua, .3) }) }
/** Textura de roca que se repite sin costuras: un cuarto y sus reflejos. */
export const roca = () => guarda('roca', 512, 512, 1, ['roca'], (g, i) => { for (const [x, y] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { g.save(); g.translate(256, 256); g.scale(x, y); g.drawImage(i, 0, 0, 256, 256); g.restore() } })
export const pescadosDe: Record<string, string[]> = { arrecife: ['#ffd23f', '#ff6a5a', '#5a8cff'], algas: ['#ff9a3c', '#b8f05a', '#ffe07a'], naufragio: ['#8fd3ff', '#ffb45e', '#c9d6ea'], medusas: ['#ff9af0', '#8fb8ff', '#ffe0fa'], ciudad: ['#ffd56b', '#5affd8', '#ff8a6a'], fumarolas: ['#ff7a3a', '#ffd04a', '#d05aff'], fosa: ['#5affd8', '#8b8cff', '#d6fff4'] }
/** Pide por adelantado lo que puede aparecer, para que nada entre de golpe a media inmersión. */
export const adelanta = (ids: string[]) => { for (const x of ['roca', 'nave', 'nave_casco', 'cofre0', 'cofre1', 'barco', 'hoja', 'pez0', 'pez1', 'g_arrecife', 'g_algas', 'g_naufragio', 'g_ciudad', 'e_medusas', ...ids]) foto(x); for (const [n, p] of Object.entries(PIEZAS)) for (let i = 0; i < p[2]; i++) foto(`p_${n}${i}`); for (const z of Object.keys(pescadosDe)) { foto('e_' + z); if (CON_LUZ.includes(z)) foto(`e_${z}_luz`) } }
