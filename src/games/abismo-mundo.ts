// El mar de Abismo: capas recortadas con paralaje, una paleta por zona y todos los batiscafos a la profundidad real de cada quien.
import { FONDO, HALLAZGOS, ZONAS, zonaDe } from '../../shared/abismo'
import { adelanta, azarDe, cofre, escena, gigante, foto, hallazgo, hoja, limpiaArte, mezcla, nave, pescadosDe, pez, pieza, roca, type G } from './abismo-arte'
import { quality } from '../three/kit'
const T2 = Math.PI * 2, EM = 1.3, clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x))
/** Colores por zona: agua arriba y abajo, tres planos de roca, primer plano, canto iluminado y brillo; luego los de sus corales. */
const PAL: Record<string, string[]> = {
  arrecife: ['#4fe3ea', '#1fb0dc', '#2ba0cf', '#2f6fb8', '#5a3f9e', '#27145c', '#ff9ec0', '#eaffff'], algas: ['#35d6a4', '#0e8f86', '#17a088', '#0d7470', '#125257', '#04282e', '#d6f56a', '#e6ffb0'],
  naufragio: ['#2f8fd0', '#174f94', '#2468a6', '#1b4680', '#40305e', '#150c26', '#ffbe6a', '#ffd89a'], medusas: ['#6a3cd0', '#33188a', '#4e2cae', '#391f8c', '#2c1470', '#10063a', '#ff8ae6', '#ffa8f0'],
  ciudad: ['#16808a', '#0a4152', '#116573', '#0c4c5c', '#1c3f50', '#041820', '#ffd56b', '#ffe6a0'], fumarolas: ['#96283a', '#451022', '#7e2032', '#571528', '#3a0e20', '#14040c', '#ff9a4a', '#ff7a3a'], fosa: ['#122056', '#060818', '#111c50', '#0c133c', '#0b0e2c', '#02030c', '#5affd8', '#5affd8'],
}
const VIVO: Record<string, string[]> = { arrecife: ['#ff5d7e', '#ffb03a', '#c05aff', '#2fe0c8'], algas: ['#ff9a3c', '#e8e04a', '#4fd07a', '#ff6a8a'], naufragio: ['#ff8a5a', '#4fc0ff', '#ffce5a', '#b07aff'], medusas: ['#ff7ae0', '#7a9cff', '#c06aff', '#5affe0'], ciudad: ['#ffd56b', '#35d0a0', '#ff8a6a', '#5ab8ff'], fumarolas: ['#ff6a2a', '#ffc23a', '#ff3d5a', '#c04aff'], fosa: ['#5affd8', '#5a8cff', '#c05aff', '#ff5ac0'] }
const PIEZA: Record<string, string[]> = { arrecife: ['coral', 'abanico', 'cerebro', 'tubos', 'anemona', 'coral'], algas: ['roca', 'anemona', 'tubos', 'cerebro'], naufragio: ['barril', 'tesoro', 'farol', 'coral', 'barril', 'huesos'], medusas: ['tubos', 'hongo', 'abanico', 'anemona', 'hongo'], ciudad: ['columna', 'columna', 'farol', 'roca', 'abanico'], fumarolas: ['chimenea', 'chimenea', 'roca', 'tubos'], fosa: ['cristal', 'hongo', 'cristal', 'huesos'] }
const cPal = new Map<string, string>()
const color = (m: number, k: number) => {
  const q = Math.round(clamp(m, 0, FONDO) / 20) * 20, id = q + ':' + k, y = cPal.get(id); if (y) return y; const i = zonaDe(q), z = ZONAS[i], sig = ZONAS[i + 1], a = PAL[z.id][k], an = 190, r = sig && sig.desde - q < an ? mezcla(a, PAL[sig.id][k], .5 - (sig.desde - q) / an / 2) : i && q - z.desde < an ? mezcla(PAL[ZONAS[i - 1].id][k], a, .5 + (q - z.desde) / an / 2) : a
  cPal.set(id, r); return r
}
const agua = (m: number) => { const i = zonaDe(m), z = ZONAS[i], f = clamp((m - z.desde) / ((ZONAS[i + 1]?.desde ?? FONDO) - z.desde), 0, 1); return mezcla(color(m, 0), color(m, 1), f) }

export interface Sub { pid: string, nombre: string, emoji: string, color: string, m: number, x: number, vel: number, listo: boolean, x2: boolean }
export interface Vista { subs: Sub[], yo: string, cof: number[], via: { m: number, id: string }[], ban: Record<number, string>, espera: boolean, foco: number, zoom: number }
export const crearMundo = (el: HTMLElement) => {
  const q = quality(), cv = document.createElement('canvas'); let g = cv.getContext('2d', { alpha: false })!; cv.className = 'ab-cv'; el.prepend(cv)
  let W = 1, H = 1, d = 1, tope = { baja: 1, media: 1.75, alta: 2 }[q], lento = 0, cam = 0, temblor = 0, medio = q !== 'alta', par = 0, junta = 0, ultimo: any = null
  const mide = () => { W = el.clientWidth || 1; H = el.clientHeight || 1; d = Math.min(devicePixelRatio, tope); cv.width = W * d; cv.height = H * d; ultimo = null }; mide(); const ro = new ResizeObserver(mide); ro.observe(el)
  interface B { x: number, y: number, vx: number, vy: number, r: number, t: number, T: number, c: string }
  const bur: B[] = [], luces: B[] = [], nieve = Array.from({ length: q === 'baja' ? 50 : 130 }, (_, i) => [azarDe(i), azarDe(i + 500), .5 + azarDe(i + 900) * 1.1])
  /** Cornisas de cada pared: salen de golpe arriba y se afinan hacia abajo, para que las cosas puedan pararse encima. */
  const cornisa = (i: number, l: number, c: number) => ({ y: i * 330 + azarDe(i * 3.1 + l * 17 + c * 5) * 150, w: 70 + azarDe(i * 7.7 + l * 11 + c * 3) * 130, h: 190 + azarDe(i + l * 5 + c) * 120 })
  const borde = (y: number, l: number, c: number) => { let v = Math.sin(y / 97 + l * 2 + c) * 22 + Math.sin(y / 41 + l * 5 + c * 2) * 9 + Math.sin(y / 283 + c * 3 + l) * 38; const i = Math.floor(y / 330); for (const k of [i, i - 1]) { const o = cornisa(k, l, c), t = (y - o.y) / o.h; if (t >= 0 && t < 1) v = Math.max(v, o.w * (1 - t * t * (3 - 2 * t)) + (t < .06 ? -14 * (1 - t / .06) ** 2 : 0)) } return v }
  adelanta(HALLAZGOS.map(x => x.id)); let tex: CanvasPattern | null = null
  const pared = (hw: number, y0: number, y1: number, cy: number, p: number, l: number, base: number, m: number, mv: number) => {
    const k = clamp(hw / 720, .46, 1.35), kc = PALC[l], g1 = g.createLinearGradient(0, y0 - cy, 0, y1 - cy), g2 = g.createLinearGradient(0, y0 - cy, 0, y1 - cy), g3 = g.createLinearGradient(0, y0 - cy, 0, y1 - cy)
    for (const f of [0, .25, .5, .75, 1]) { const mm = m + (f - .5) * mv, c = color(mm, kc), a = agua(mm); g1.addColorStop(f, c); g2.addColorStop(f, l === 3 ? c : mezcla(c, color(mm, Math.min(5, kc + 1)), .55)); g3.addColorStop(f, mezcla(a, color(mm, 6), l === 2 ? .85 : .3)) }
    for (const c of [-1, 1]) {
      const pt = (extra: number, dy: number) => { const u = new Path2D(); u.moveTo(c * (hw + 200), y0 - cy); const f = (y: number) => c * (base * k + extra - borde(y + dy, l, c) * Math.max(.6, k)); let y = Math.floor(y0 / 14) * 14; const cor: number[] = []; for (let i = Math.floor((y0 + dy) / 330) - 1; i * 330 < y1 + dy; i++) cor.push(cornisa(i, l, c).y - dy); for (; y <= y1 + 14; y += 14) { u.lineTo(f(y), y - cy); for (const o of cor) if (o > y && o <= y + 14) { u.lineTo(f(o - .1), o - .1 - cy); u.lineTo(f(o + .1), o + .1 - cy) } } u.lineTo(c * (hw + 200), y1 - cy); u.closePath(); return u }
      const a = pt(0, 0), piel = (u: Path2D, f: number) => { if (!tex || q === 'baja') return; tex.setTransform(new DOMMatrix([.9 - (3 - l) * .1, 0, 0, .9 - (3 - l) * .1, c * 200 + l * 90, -cy])); g.globalCompositeOperation = 'overlay'; g.globalAlpha = f; g.fillStyle = tex; g.fill(u); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over' }; g.fillStyle = g1; g.fill(a); piel(a, [.4, .6, .9, .5][l]); if (l < 3) { g.lineWidth = l === 2 ? 5 : 3; g.lineJoin = 'round'; g.strokeStyle = g3; g.globalAlpha = l === 2 ? .8 : .55; g.stroke(a); g.globalAlpha = 1; if (l) { g.fillStyle = g2; g.fill(pt(56, 40)); if (l === 2) { g.globalAlpha = .6; g.fillStyle = g2; g.fill(pt(128, 95)); g.globalAlpha = 1 } } }
    }
  }
  const PALC = [2, 3, 4, 5]
  /** Paredes ya pintadas mientras el mar está quieto (casi toda la partida): se guardan por capa y se vuelven a hacer cada segundo, por si llegó alguna imagen. */
  const capas = [0, 1, 2, 3].map(() => ({ c: document.createElement('canvas'), clave: '', t: 0 })), ORILLA = 16; let quieto = 0
  const guarda = (l: number, clave: string, t: number, s: number, foco: number, pinta: () => void) => {
    const k = capas[l], c = k.c, w = Math.ceil((W + ORILLA * 2) * d), al = Math.ceil((H + ORILLA * 2) * d)
    if (k.clave !== clave || t - k.t > 1 + l * .13 || t < k.t) { if (c.width !== w || c.height !== al) { c.width = w; c.height = al } const g0 = g, g1 = c.getContext('2d')!; g1.setTransform(1, 0, 0, 1, 0, 0); g1.clearRect(0, 0, w, al); g1.setTransform(d * s, 0, 0, d * s, (ORILLA + W / 2) * d, (ORILLA + H * foco) * d); g = g1; try { pinta() } finally { g = g0 } k.clave = clave; k.t = t }
    const m = g.getTransform(); g.setTransform(1, 0, 0, 1, Math.round(m.e - (ORILLA + W / 2) * d), Math.round(m.f - (ORILLA + H * foco) * d)); g.drawImage(c, 0, 0); g.setTransform(m)
  }
  const pone = (c: HTMLCanvasElement, x: number, y: number, w: number, h: number) => g.drawImage(c, x, y, w, h)
  const alga = (x: number, y: number, h: number, i: number, t: number, im: HTMLCanvasElement, tallo: string, w: number) => {
    const n = Math.ceil(h / 24), en = (f: number): [number, number] => [x + Math.sin(t * .9 + i + f * 4) * 26 * f + Math.sin(i + f * 7) * 8, y - h * f]; g.lineCap = 'round'; g.strokeStyle = tallo; g.lineWidth = w * .55; g.beginPath(); for (let j = 0; j <= n; j++) g.lineTo(...en(j / n)); g.stroke()
    for (let j = 1; j <= n; j++) { const f = j / n, [a, b] = en(f), s = j % 2 ? 1 : -1, e = w / 13 * (.78 - f * .34); g.save(); g.translate(a, b); g.scale(s * e, e); g.rotate(-.55 + Math.sin(t * 1.3 + i + j) * .12); g.drawImage(im, -8, -24, 100, 40); g.restore() }
  }
  const adornos = (hw: number, y0: number, y1: number, cy: number, p: number, l: number, base: number, t: number, soloChispas = false) => {
    const k = clamp(hw / 720, .46, 1.35), kk = Math.max(.6, k), br = [.62, .34, 0][l], e = [.5, .75, 1.25][l]
    for (const c of [-1, 1]) for (let i = Math.floor((y0 - 320) / 330); i * 330 < y1 + 260; i++) {
      const o = cornisa(i, l, c), m = o.y / EM / p, z = ZONAS[zonaDe(m)].id, punta = base * k - (o.w - 14) * kk, ancho = o.w * kk; if (m < 8 || m > FONDO) continue
      if (soloChispas) { if (z === 'fumarolas' && l > 0 && Math.random() < .09) luces.push({ x: c * (punta + 40), y: o.y - 150, vx: (Math.random() - .5) * 30, vy: -70 - Math.random() * 60, r: 2 + Math.random() * 4, t: 0, T: 2, c: '#ffb04a' }); continue }
      if (z === 'algas') for (let j = 0; j < 4; j++) alga(c * (punta + 12 + j * ancho * .26), o.y - cy + 8, (230 + azarDe(i + j * 3) * 260) * [.7, .9, 1.1][l], i * 5 + j, t, hoja(br ? PAL.algas[1] : '#0a6a50', br || (j % 2 ? 0 : .28), 1), mezcla('#2f9a4a', agua(m), br), 13)
      const n = 1 + Math.floor(ancho / 62), L = PIEZA[z]
      for (let j = n - 1; j >= 0; j--) { const h = azarDe(i * 13 + j * 7 + l * 3 + c), id = L[Math.floor(h * L.length)], v = Math.floor(azarDe(h * 99) * 4), s = pieza(id, v, [...VIVO[z], PAL[z][4]], z, PAL[z][1], br, e), r = (.62 + azarDe(h * 31) * .42) * [.8, .95, 1.08][l] * Math.max(.75, Math.min(1, k * 1.2)); g.save(); g.translate(c * (punta + 26 + j * 58 * kk), o.y - cy + 6); g.scale(c * r, r); pone(s.c, -s.ox, -s.oy, s.w, s.h); g.restore() }
      if (z === 'fumarolas' && l > 0 && Math.random() < .09) luces.push({ x: c * (punta + 40), y: o.y - 150, vx: (Math.random() - .5) * 30, vy: -70 - Math.random() * 60, r: 2 + Math.random() * 4, t: 0, T: 2, c: '#ffb04a' })
    }
  }
  const brillo = (x: number, y: number, r: number, c: string, a: number) => { const u = g.createRadialGradient(x, y, 0, x, y, r); u.addColorStop(0, c); u.addColorStop(1, c + '00'); g.globalAlpha = a; g.fillStyle = u; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1 }
  const burbuja = (x: number, y: number, n = 1, r = 5) => { for (let i = 0; i < n && bur.length < 260; i++) bur.push({ x: x + (Math.random() - .5) * 26, y: y + (Math.random() - .5) * 16, vx: (Math.random() - .5) * 26, vy: -70 - Math.random() * 90, r: r * (.35 + Math.random()), t: 0, T: 1.1 + Math.random(), c: '' }) }
  const letra = (txt: string, x: number, y: number, t: number, peso = 750, al: CanvasTextAlign = 'center') => { g.font = `${peso} ${t}px 'Bricolage Grotesque Variable',sans-serif`; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(txt, x, y) }
  const pastilla = (x: number, y: number, w: number, h: number, c: string) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill() }
  return {
    cv, get cam() { return cam }, burbuja, agita(x: number) { temblor = Math.max(temblor, x) },
    chispas(x: number, m: number, c: string, n = 26) { for (let i = 0; i < n; i++) { const a = Math.random() * T2, v = 60 + Math.random() * 260; luces.push({ x, y: m * EM, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, r: 2 + Math.random() * 5, t: 0, T: .7 + Math.random() * .7, c }) } },
    /** Dónde flotan cofres y hallazgos respecto al centro. */
    lado: () => Math.min(205, W / 2 / Math.min(H / 820, W / 620) - 90),
    dibuja(v: Vista, m0: number, dt: number, t: number) {
      if (!tex) { const r = roca(); if (r.width > 1) tex = g.createPattern(r, 'repeat') }
      lento = lento * .96 + (dt > .03 ? .04 : 0)
      // Si va lento, primero 30 cuadros y luego menos resolución, sin llegar a verse pixeleado. En celulares, con el mar quieto, 30 cuadros bastan y ahorran pila
      if (lento > .75) { lento = 0; if (!medio) medio = true; else if (d > Math.min(devicePixelRatio, 1.25)) { tope = Math.max(1.25, d * .85); mide() } }
      quieto = Math.abs(m0 - cam) < .02 ? quieto + 1 : 0; junta += dt; if (ultimo && medio && quieto > 4 && par++ & 1) return ultimo; dt = Math.min(.1, junta); junta = 0
      cam = m0; temblor = Math.max(0, temblor - dt * 1.6); const s = Math.min(H / 820, W / 620) * v.zoom, hw = W / 2 / s, arr = H * v.foco / s, aba = H * (1 - v.foco) / s, cy = m0 * EM, mv = H / s / EM
      g.setTransform(d, 0, 0, d, 0, 0); const mc = m0 + (.5 - v.foco) * mv, mT = mc - mv / 2, mB = mc + mv / 2, fo = g.createLinearGradient(0, 0, 0, H); for (const f of [0, .33, .66, 1]) fo.addColorStop(f, agua(mT + (mB - mT) * f)); g.fillStyle = fo; g.fillRect(0, 0, W, H)
      const ox = Math.sin(t * .21) * 6 + (Math.random() - .5) * temblor * 14, oy = (Math.random() - .5) * temblor * 14; g.translate(Math.round((W / 2 + ox * s) * d) / d, Math.round((H * v.foco + oy) * d) / d); g.scale(s, s)
      const zi = zonaDe(m0), Z = ZONAS[zi].id, luzDia = clamp(1 - m0 / 1700, 0, 1)
      // Sol y rayos
      if (luzDia > .02) { g.globalCompositeOperation = 'lighter'; brillo(-hw * .35, -arr - 40, 760, '#c8fff0', .5 * luzDia); for (let i = 0; i < 7; i++) { const x = -hw * .7 + i * hw * .23 + Math.sin(t * .16 + i * 2) * 40, w = 26 + azarDe(i) * 60, a = (.1 + Math.sin(t * .5 + i * 1.7) * .05) * luzDia, h = arr + aba, r = g.createLinearGradient(0, -arr, 0, aba); r.addColorStop(0, `rgba(220,255,240,${a})`); r.addColorStop(1, 'rgba(220,255,240,0)'); g.fillStyle = r; g.beginPath(); g.moveTo(x, -arr); g.lineTo(x + w, -arr); g.lineTo(x + w * 2.6 + h * .32, aba); g.lineTo(x + h * .32 - w, aba); g.fill() } g.globalCompositeOperation = 'source-over' }
      else { g.globalCompositeOperation = 'lighter'; brillo(Math.sin(t * .1) * 120, 60, 620, color(m0, 7), .16 + Math.sin(t * .7) * .03); g.globalCompositeOperation = 'source-over' }
      // Grandes escenas de fondo
      ZONAS.forEach((z, i) => { const f = ZONAS[i + 1]?.desde ?? FONDO, op = Math.min(i ? clamp((m0 - z.desde + 130) / 260, 0, 1) : 1, i < ZONAS.length - 1 ? clamp((f - m0 + 130) / 260, 0, 1) : 1); if (op <= 0) return; const y = ((z.desde + f) / 2 - m0) * EM * (i === 6 ? .1 : .24) + aba * .72, im = escena(z.id, mezcla(PAL[z.id][2], PAL[z.id][0], .25), mezcla(PAL[z.id][3], PAL[z.id][1], .3), PAL[z.id][7], q === 'baja' ? .8 : 1.4), e = clamp(hw / 560, .72, 1.35); g.save(); g.translate(0, y); g.scale(e, e); g.globalAlpha = .85 * op; pone(im, -620, -680, 1240, 760); g.fillStyle = mezcla(PAL[z.id][3], PAL[z.id][1], .3); if (z.id !== 'medusas') g.fillRect(-hw / e - 20, 58, hw / e * 2 + 40, 900); g.restore() })
      const capaP = (l: number, p: number, base: number) => { const c = cy * p, y0 = c - arr - 20, y1 = c + aba + 20, viva = l < 3 && [y0 - 60, y1 + 260].some(y => ZONAS[zonaDe(clamp(y / EM / p, 0, FONDO))].id === 'algas')
        const todo = () => { pared(hw, y0, y1, c, p, l, base, mc, mv / p); if (l < 3 && !viva) adornos(hw, y0, y1, c, p, l, base, t) }
        if (quieto > 4) { guarda(l, [m0.toFixed(1), W, H, d, s, v.foco, !!tex].join(), t, s, v.foco, todo); if (l < 3 && !viva) adornos(hw, y0, y1, c, p, l, base, t, true) } else todo(); if (viva) adornos(hw, y0, y1, c, p, l, base, t) }
      capaP(0, .55, 390)
      // Fauna
      const cruza = (i: number, v2: number, an: number) => { const L = hw * 2 + an * 2, x = ((t * v2 + azarDe(i) * L * 3) % L) - L / 2; return i % 2 ? x : -x }
      { const p = .66, c = cy * p; for (let i = Math.floor((c - arr - 200) / 900); i * 900 < c + aba + 200; i++) { const y = i * 900 + 420 + azarDe(i) * 260, m = y / EM / p; if (m < 60 || m > FONDO) continue; const z = ZONAS[zonaDe(m)].id, dir = i % 2 ? -1 : 1; if (z === 'medusas') continue; const im = gigante(z, agua(m)); g.save(); g.translate(cruza(i, 34, 320), y - c + Math.sin(t * .5 + i) * 18); g.rotate(Math.sin(t * .6 + i) * .04); g.scale(dir * .92, .92); g.globalAlpha = .92; pone(im, -270, -150, 540, 300); g.restore() } }
      capaP(1, .78, 480)
      { const p = .88, c = cy * p, paso = q === 'baja' ? 520 : 300; for (let i = Math.floor((c - arr - 120) / paso); i * paso < c + aba + 120; i++) { const y = i * paso + azarDe(i + 40) * 170, m = y / EM / p; if (m < 30 || m > FONDO) continue; const z = ZONAS[zonaDe(m)].id; if (z === 'medusas' || (z === 'fosa' && i % 2)) { const im = hallazgo('medusa', 160), e = 60 + azarDe(i) * 130, x = Math.sin(i * 5.3) * hw * .8 + Math.sin(t * .3 + i) * 30, u = Math.sin(t * 1.8 + i); g.globalCompositeOperation = 'lighter'; brillo(x, y - c, e, color(m, 7), .3); g.globalCompositeOperation = 'source-over'; g.globalAlpha = .85; pone(im, x - e / 2 * (1 + u * .06), y - c - e / 2 + Math.sin(t * .6 + i) * 22, e * (1 + u * .06), e * (1 - u * .06)); g.globalAlpha = 1; continue }
        const L = pescadosDe[z], co = L[Math.floor(azarDe(i + 3) * L.length)], im = pez(mezcla(co, agua(m), .18), i & 1, 1.2), n = 6 + Math.floor(azarDe(i + 9) * 8), x0 = cruza(i, 46 + azarDe(i) * 40, 200), dir = i % 2 ? -1 : 1, e = .5 + azarDe(i + 77) * .5; for (let j = 0; j < n; j++) { const x = x0 + (azarDe(i + j * 5) - .5) * 210, yy = y - c + (azarDe(i * 2 + j * 3) - .5) * 100 + Math.sin(t * 2 + j) * 5; g.save(); g.translate(x, yy); g.scale(dir * e * (1 + Math.sin(t * 11 + j * 2) * .05), e); pone(im, -40, -30, 80, 60); g.restore() } } }
      capaP(2, 1, 600)
      // Superficie, cielo y barco nodriza
      if (cy - arr < 60) { const y = -cy - 14, ci = g.createLinearGradient(0, y - 560, 0, y); ci.addColorStop(0, '#2f7fe0'); ci.addColorStop(.6, '#8fd8ff'); ci.addColorStop(1, '#fff0c4'); g.fillStyle = ci; g.beginPath(); g.moveTo(-hw - 20, y - 900); g.lineTo(hw + 20, y - 900); for (let x = hw + 20; x >= -hw - 20; x -= 16) g.lineTo(x, y + Math.sin(x / 60 + t * 1.6) * 6 + Math.sin(x / 23 - t * 2) * 2.5); g.closePath(); g.save(); g.fill(); g.clip(); brillo(-hw * .45, y - 210, 260, '#fff6c0', .9); g.fillStyle = '#fffbe6'; g.beginPath(); g.arc(-hw * .45, y - 210, 46, 0, T2); g.fill(); g.fillStyle = '#ffffffd9'; for (let i = 0; i < 5; i++) { const x = ((azarDe(i) * 1800 + t * 9) % (hw * 2 + 400)) - hw - 200, yy = y - 170 - azarDe(i + 5) * 260; g.beginPath(); for (const [a, b, r] of [[0, 0, 30], [34, -14, 38], [74, 0, 28], [36, 6, 34]]) g.ellipse(x + a, yy + b, r, r * .7, 0, 0, T2); g.fill() } g.fillStyle = '#4fae8a'; g.beginPath(); g.moveTo(hw * .3, y + 20); g.quadraticCurveTo(hw * .45, y - 90, hw * .62, y - 60); g.quadraticCurveTo(hw * .8, y - 130, hw + 20, y + 20); g.fill(); g.restore(); g.strokeStyle = '#ffffffcc'; g.lineWidth = 5; g.beginPath(); for (let x = -hw - 20; x <= hw + 20; x += 16) g.lineTo(x, y + Math.sin(x / 60 + t * 1.6) * 6 + Math.sin(x / 23 - t * 2) * 2.5); const ba = foto('barco'); if (ba.complete && ba.naturalWidth) { g.save(); g.translate(Math.min(170, hw * .45), y + 14 + Math.sin(t * 1.3) * 5); g.rotate(Math.sin(t * .9) * .03); g.drawImage(ba, -170, -150, 340, 220); g.restore() } g.stroke() }
      // Fondo del mar
      if (cy + aba > FONDO * EM + 60) { const y = FONDO * EM - cy + 90; g.fillStyle = '#1c2a5a'; g.beginPath(); g.moveTo(-hw - 20, aba + 20); for (let x = -hw - 20; x <= hw + 20; x += 20) g.lineTo(x, y + Math.sin(x / 90) * 16); g.lineTo(hw + 20, aba + 20); g.fill() }
      // Fronteras de zona con su bandera
      const kx = Math.min(205, hw - 90), por = new Map(v.subs.map(x => [x.pid, x]))
      ZONAS.forEach((z, i) => { const y = z.desde * EM - cy; if (!i || y < -arr - 40 || y > aba + 40) return; g.strokeStyle = '#ffffff88'; g.lineWidth = 3; g.setLineDash([16, 14]); g.beginPath(); g.moveTo(-hw, y); g.lineTo(hw, y); g.stroke(); g.setLineDash([]); g.font = `800 22px 'Bricolage Grotesque Variable',sans-serif`; const tx = `${z.nombre}, ${z.desde.toLocaleString('es-MX')} m`, w = g.measureText(tx).width + 36; pastilla(-w / 2, y - 18, w, 36, '#04182acc'); g.fillStyle = '#fff'; letra(tx, 0, y + 1, 22, 800); const du = por.get(v.ban[i]), bx = w / 2 + 14; g.fillStyle = '#fff3d6'; g.fillRect(bx, y - 62, 5, 64); g.fillStyle = du?.color ?? '#8a97a8'; const on = Math.sin(t * 3 + i) * 5; g.beginPath(); g.moveTo(bx + 5, y - 62); g.quadraticCurveTo(bx + 26, y - 68 + on, bx + 54, y - 60); g.lineTo(bx + 54, y - 28); g.quadraticCurveTo(bx + 26, y - 36 + on, bx + 5, y - 28); g.fill(); if (du) { g.fillStyle = '#fff'; letra(du.emoji, bx + 29, y - 43, 24) } })
      const yo = por.get(v.yo) ?? v.subs[0]
      v.cof.forEach((m, i) => { const y = m * EM - cy; if (y < -arr - 90 || y > aba + 90) return; const ab = yo && yo.m >= m; g.save(); g.translate(kx, y + Math.sin(t * 1.4 + i) * 6); if (!ab) { g.globalCompositeOperation = 'lighter'; brillo(0, 0, 95, '#ffd23f', .3 + Math.sin(t * 3 + i) * .08); g.globalCompositeOperation = 'source-over' } pone(cofre(ab, 1.4), -58, -62, 116, 107); g.restore() })
      v.via.forEach((o, i) => { const y = o.m * EM - cy; if (y < -arr - 100 || y > aba + 100) return; const x = HALLAZGOS.find(h => h.id === o.id)!, k = ['#8fe3ff', '#c08bff', '#ffd23f'][x.r], ya = yo && yo.m >= o.m, r = 66; g.save(); g.translate(-kx, y + Math.sin(t * 1.1 + i * 2) * 8); g.globalAlpha = ya ? .35 : 1; g.globalCompositeOperation = 'lighter'; brillo(0, 0, 120, k, .4); g.globalCompositeOperation = 'source-over'; const b = g.createRadialGradient(-18, -22, 8, 0, 0, r); b.addColorStop(0, '#ffffff10'); b.addColorStop(.8, k + '22'); b.addColorStop(1, k + 'bb'); g.fillStyle = b; g.beginPath(); g.arc(0, 0, r, 0, T2); g.fill(); pone(hallazgo(o.id, 220), -58, -58, 116, 116); g.strokeStyle = '#ffffffcc'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, r - 11, 3.5, 4.3); g.stroke(); g.restore() })
      // Burbujas detrás
      for (let i = bur.length - 1; i >= 0; i--) { const b = bur[i]; if ((b.t += dt) > b.T || b.y < 6) { bur.splice(i, 1); continue } b.x += b.vx * dt + Math.sin(t * 5 + i) * .5; b.y += b.vy * dt; const y = b.y - cy; if (y < -arr || y > aba) continue; g.globalAlpha = .75 * (1 - b.t / b.T); g.strokeStyle = '#eaffff'; g.lineWidth = 2; g.fillStyle = '#ffffff33'; g.beginPath(); g.arc(b.x, y, b.r * (1 + b.t * .4), 0, T2); g.fill(); g.stroke() } g.globalAlpha = 1
      // Batiscafos: el mío al frente
      const osc = 1 - luzDia, lista = [...v.subs].sort((a, b) => +(a.pid === v.yo) - +(b.pid === v.yo)), fuera: Sub[] = []
      for (const S of lista) {
        const mio = S === yo, e = mio ? .74 : .56, y = S.m * EM - cy + Math.sin(t * 1.5 + S.x) * 5; if (y < -arr - 70 || y > aba + 70) { fuera.push(S); continue }
        g.save(); g.translate(S.x, y); const inc = -clamp(S.vel / 1900, 0, .5) + Math.sin(t * 1.1 + S.x) * .03; g.rotate(inc)
        if (osc > .1) { g.globalCompositeOperation = 'lighter'; g.save(); g.scale(e, e); g.rotate(-.32); const c = g.createLinearGradient(-80, 0, -520, 0); c.addColorStop(0, `rgba(255,240,180,${.42 * osc})`); c.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = c; g.beginPath(); g.moveTo(-84, -12); g.lineTo(-540, -150); g.lineTo(-540, 150); g.lineTo(-84, 12); g.fill(); g.restore(); brillo(0, 0, mio ? 190 : 120, S.color, .3 * osc); g.globalCompositeOperation = 'source-over' }
        g.scale(e, e); const gi = Math.sin(t * (14 + S.vel * .02)); g.fillStyle = '#d8dff0'; for (const u of [1, -1]) { g.beginPath(); g.ellipse(96, u * 17 * Math.abs(gi), 6, 18 * Math.abs(gi) + 3, 0, 0, T2); g.fill() } g.fillStyle = '#39415a'; g.beginPath(); g.arc(94, 0, 7, 0, T2); g.fill()
        pone(nave(S.color, Math.ceil(e * s * d * 2) / 2), -104, -92, 200, 170); g.save(); g.beginPath(); g.arc(-26, -4, 28, 0, T2); g.clip(); g.fillStyle = '#1f6a8a'; g.fillRect(-60, -40, 70, 70); g.fillStyle = '#fff'; g.font = '44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(S.emoji, -26, 0); g.fillStyle = '#ffffff44'; g.beginPath(); g.ellipse(-38, -20, 13, 7, -.6, 0, T2); g.fill(); g.restore(); g.restore()
        // Etiqueta con nombre y estado
        g.save(); g.translate(S.x, y + (mio ? 72 : 58)); const f = mio ? 19 : 17; g.font = `750 ${f}px 'Bricolage Grotesque Variable',sans-serif`; const nom = mio ? 'Tú' : S.nombre, w = g.measureText(nom).width + 24 + (v.espera ? 22 : 0); pastilla(-w / 2, -14, w, 28, mio ? '#fff3d6' : '#04182ad0'); g.fillStyle = mio ? '#0c1f24' : '#fff'; letra(nom, v.espera ? -10 : 0, 1, f)
        if (v.espera) { const x = w / 2 - 17; if (S.listo) { g.fillStyle = '#23c97e'; g.beginPath(); g.arc(x, 0, 9, 0, T2); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 4, 0); g.lineTo(x - 1, 4); g.lineTo(x + 5, -4); g.stroke() } else { g.fillStyle = mio ? '#0c1f2499' : '#ffffffaa'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x - 6 + i * 6, Math.sin(t * 6 - i) * 2, 2.2, 0, T2); g.fill() } } } if (S.x2) { pastilla(w / 2 + 4, -13, 34, 26, '#ffd23f'); g.fillStyle = '#3a1a00'; letra('x2', w / 2 + 21, 1, 16, 850) } g.restore()
        if (S.vel > 60 && Math.random() < dt * 60) burbuja(S.x + 30, S.m * EM - 30, 2, 8); else if (Math.random() < dt * 2.2) burbuja(S.x + 20, S.m * EM - 26, 1, 4)
      }
      g.globalCompositeOperation = 'lighter'; for (let i = luces.length - 1; i >= 0; i--) { const b = luces[i]; if ((b.t += dt) > b.T) { luces.splice(i, 1); continue } b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= .97; b.vy *= .97; brillo(b.x, b.y - cy, b.r * 3, b.c, 1 - b.t / b.T) } g.globalCompositeOperation = 'source-over'
      capaP(3, 1.35, 800)
      // Partículas del agua
      g.fillStyle = '#eaffff'; for (const [a, b, z] of nieve) { const L = 2 * hw, A = arr + aba, x = (((a * L * 5 + Math.sin(t * .3 + b * 9) * 20) % L) + L) % L - hw, y = (((b * A * 7 - cy * z * 1.1 + t * 9 * z) % A) + A) % A - arr; g.globalAlpha = .16 + z * .2; g.beginPath(); g.arc(x, y, 1 + z * 1.5, 0, T2); g.fill() } g.globalAlpha = 1
      // Líneas de caída
      const ve = yo?.vel ?? 0; if (ve > 120) { g.strokeStyle = `rgba(255,255,255,${Math.min(.35, ve / 2600)})`; g.lineWidth = 3; for (let i = 0; i < 16; i++) { const x = (azarDe(i + Math.floor(t * 9)) - .5) * 2 * hw, y = ((azarDe(i * 3) * 900 - cy * 2) % (arr + aba) + (arr + aba)) % (arr + aba) - arr; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 60 - ve * .09); g.stroke() } }
      g.setTransform(d, 0, 0, d, 0, 0); const vi = g.createRadialGradient(W / 2, H * .5, Math.min(W, H) * .35, W / 2, H * .5, Math.hypot(W, H) * .56); vi.addColorStop(0, 'rgba(0,4,20,0)'); vi.addColorStop(1, `rgba(0,4,20,${.3 + .3 * osc})`); g.fillStyle = vi; g.fillRect(0, 0, W, H)
      return ultimo = { fuera, s, hw, arr, aba, x: (x: number) => W / 2 + x * s, y: (m: number) => H * v.foco + (m * EM - cy) * s }
    },
    destruye() { ro.disconnect(); cv.remove(); limpiaArte(); bur.length = luces.length = 0; },
  }
}
