// La cara impresa de cada tarjeta: fondo de remolinos brillantes, retrato, marco y números. Sirve igual para la mano que para la mesa.
import { CARTA, type Carta } from '../../shared/cartas'
import { ASPECTOS, PILOTOS } from '../../shared/catalog'
import { makeNoise } from '../three/kit'

export const nombreDe = (c: Carta) => ASPECTOS.find(a => a.id === c.quien)?.nombre ?? PILOTOS.find(p => p.id === c.quien)?.nombre ?? c.id
export const AN = 512, AL = 716
const lienzo = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
// Un solo mapa de remolinos en grises, que después se tiñe con los colores de cada carta
let gris: Float32Array | null = null; const RW = 232, RH = 260
const remolinos = () => {
  if (gris) return gris; const n = makeNoise(23, 64); gris = new Float32Array(RW * RH)
  for (let y = 0; y < RH; y++) for (let x = 0; x < RW; x++) { const u = x / RW, v = y / RH, a = n(u, v, 3, 3), b = n(u + .4, v + .7, 3, 3), q = n(u + a * 1.3, v + b * 1.3, 2, 3), k = Math.sin((q * 5.2 + a * 1.4) * Math.PI * 2) * .5 + .5; gris[y * RW + x] = k ** 2.2 * .85 + q * .2 } return gris
}
const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const fondos = new Map<string, HTMLCanvasElement>()
export const fondoDe = (c: Carta) => {
  let f = fondos.get(c.id); if (f) return f; const G = remolinos(), A = rgb(c.color), B = rgb(c.color2), g = (f = lienzo(RW, RH)).getContext('2d')!, im = g.createImageData(RW, RH), gira = c.id.length % 2
  for (let i = 0; i < RW * RH; i++) { const x = i % RW, y = i / RW | 0, k = Math.min(1, G[gira ? y * RW + RW - 1 - x : i]), d = 1 - Math.min(1, Math.hypot(x / RW - .5, y / RH - .5) * .9) * .3; for (let q = 0; q < 3; q++) { const base = B[q] * .85 + (A[q] - B[q] * .85) * Math.min(1, k * 2.6); im.data[i * 4 + q] = (base + (255 - base) * Math.max(0, k - .5) * 1.5) * d } im.data[i * 4 + 3] = 255 }
  g.putImageData(im, 0, 0); fondos.set(c.id, f); return f
}
const fotos = new Map<string, Promise<HTMLImageElement | null>>()
export const foto = (id: string) => { let p = fotos.get(id); if (!p) { p = new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `/arte/ca_${id}.webp` }); fotos.set(id, p) } return p }
const redondo = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r) }
const texto = (g: CanvasRenderingContext2D, t: string, x: number, y: number, ancho: number, alto: number) => { const l: string[] = []; let q = ''; for (const p of t.split(' ')) { const n = q ? q + ' ' + p : p; if (g.measureText(n).width > ancho && q) { l.push(q); q = p } else q = n } l.push(q); l.forEach((s, i) => g.fillText(s, x, y + (i - (l.length - 1) / 2) * alto)) }
export const corazonPath = 'M12 21C5 15.500 2 12 2 7.800 2 4.900 4.200 3 6.800 3 9 3 11 4.300 12 6.200 13 4.300 15 3 17.200 3 19.800 3 22 4.900 22 7.800 22 12 19 15.500 12 21z', espadaPath = 'M20.500 2.500l-7 1.300-7.700 9 1.200 1.200-2 2-1.600-.4-1.100 1.100 2.300 1.300-2.600 2.600 1.500 1.500L6.100 19.500l1.300 2.300 1.100-1.100-.4-1.600 2-2 1.200 1.200 9-7.700z'
const numero = (g: CanvasRenderingContext2D, d: string, x: number, y: number, t: number, c: string, n: number) => { g.save(); g.translate(x - t / 2, y - t / 2); g.scale(t / 24, t / 24); const p = new Path2D(d); g.lineJoin = 'round'; g.strokeStyle = '#1d1226'; g.lineWidth = 3.4; g.stroke(p); g.fillStyle = c; g.fill(p); g.restore(); g.font = "400 58px 'Dela Gothic One'"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.lineJoin = 'round'; g.strokeStyle = '#1d1226'; g.strokeText(String(n), x, y + 4); g.fillStyle = '#fff'; g.fillText(String(n), x, y + 4) }

/** `vacia`: el personaje ya se salió y solo queda su hueco brillando. */
export const pintaCarta = async (id: string, vacia = false) => {
  const c = CARTA.get(id)!, i = await foto(id); await document.fonts.load("400 40px 'Dela Gothic One'"); const lz = lienzo(AN, AL), g = lz.getContext('2d')!
  redondo(g, 0, 0, AN, AL, 46); g.save(); g.clip()
  const m = g.createLinearGradient(0, 0, AN, AL); m.addColorStop(0, '#fff2c4'); m.addColorStop(.22, '#f0b53a'); m.addColorStop(.5, '#fff0b0'); m.addColorStop(.75, '#c8811f'); m.addColorStop(1, '#ffdf83'); g.fillStyle = m; g.fillRect(0, 0, AN, AL)
  redondo(g, 14, 14, AN - 28, AL - 28, 34); g.fillStyle = c.color2; g.fill(); g.restore()
  g.save(); redondo(g, 26, 26, AN - 52, 474, 26); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(fondoDe(c), 26, 26, AN - 52, 474)
  const piso = g.createLinearGradient(0, 380, 0, 500); piso.addColorStop(0, '#0000'); piso.addColorStop(1, '#0009'); g.fillStyle = piso; g.fillRect(26, 380, AN - 52, 120)
  if (i && !vacia) { g.globalAlpha = .28; g.save(); g.translate(0, 968); g.scale(1, -1); g.drawImage(i, 24, 24, 464, 464); g.restore(); g.globalAlpha = 1 } g.restore()
  if (i) {
    if (!vacia) { g.shadowColor = '#000a'; g.shadowBlur = 22; g.shadowOffsetY = 8; g.drawImage(i, 24, 24, 464, 464); g.shadowColor = 'transparent' }
    else { const s = lienzo(464, 464), q = s.getContext('2d')!; q.drawImage(i, 0, 0, 464, 464); q.globalCompositeOperation = 'source-in'; const h = q.createRadialGradient(232, 250, 10, 232, 250, 250); h.addColorStop(0, '#ffffff'); h.addColorStop(.5, c.color); h.addColorStop(1, c.color2); q.fillStyle = h; q.fillRect(0, 0, 464, 464); g.save(); g.shadowColor = '#fff'; g.shadowBlur = 26; g.drawImage(s, 24, 24); g.drawImage(s, 24, 24); g.restore() }
  }
  // Nombre y poder
  redondo(g, 26, 512, AN - 52, 178, 22); g.fillStyle = '#fff6e0'; g.fill()
  g.font = "400 44px 'Dela Gothic One'"; const nm = nombreDe(c); let t = 44; while (g.measureText(nm).width > 400) g.font = `400 ${--t}px 'Dela Gothic One'`; const an = g.measureText(nm).width + 56
  redondo(g, AN / 2 - an / 2, 474, an, 66, 33); g.fillStyle = '#1d1226'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#ffd76a'; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(nm, AN / 2, 508)
  g.fillStyle = '#33203f'; g.font = "650 25px 'Bricolage Grotesque Variable',sans-serif"; texto(g, c.txt, AN / 2, 606, 300, 29)
  numero(g, espadaPath, 70, 636, 108, '#ffb21f', c.a); numero(g, corazonPath, AN - 70, 636, 108, '#f0283c', c.v)
  // Costo: gema de energía
  g.save(); g.translate(66, 66); g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283 - Math.PI / 2; g[k ? 'lineTo' : 'moveTo'](Math.cos(a) * 52, Math.sin(a) * 52) } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#1d1226'; g.stroke(); const e = g.createLinearGradient(-30, -40, 30, 40); e.addColorStop(0, '#9dfcff'); e.addColorStop(.5, '#25b6ff'); e.addColorStop(1, '#1447d8'); g.fillStyle = e; g.fill(); g.restore(); g.font = "400 56px 'Dela Gothic One'"; g.strokeStyle = '#1d1226'; g.lineWidth = 11; g.strokeText(String(c.c), 66, 70); g.fillStyle = '#fff'; g.fillText(String(c.c), 66, 70)
  return lz
}
export const pintaDorso = () => {
  const lz = lienzo(AN, AL), g = lz.getContext('2d')!; g.fillStyle = '#ffc91f'; g.fillRect(0, 0, AN, AL); redondo(g, 18, 18, AN - 36, AL - 36, 34); g.save(); g.clip(); const f = fondoDe({ ...CARTA.get('maga')!, id: 'dorso!', color: '#a86bff', color2: '#33107a' }); g.drawImage(f, 0, 0, AN, AL); g.restore(); g.translate(AN / 2, AL / 2); g.beginPath(); g.ellipse(0, 0, 150, 200, 0, 0, 7); g.fillStyle = '#1d1226'; g.fill(); g.lineWidth = 14; g.strokeStyle = '#ffc91f'; g.stroke()
  g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 48, -30, 26, 48, 0, 0, 7); g.fill() } g.fillStyle = '#1d1226'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 44 + 4, -22, 12, 26, 0, 0, 7); g.fill() } g.beginPath(); g.arc(0, 40, 62, .15, Math.PI - .15); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#1d1226'; g.lineWidth = 6; for (const x of [-30, 0, 30]) { g.beginPath(); g.moveTo(x, 44); g.lineTo(x, 104); g.stroke() } return lz
}
