import { h, ico, avatar, confeti } from '../ui'
import { sfx, tono, ruido } from '../sfx'
import type { Montar } from '../juego'
import './garabato.css'

interface Trazo { c: string, w: number, p: number[], r?: number }
const W = 1000, H = 700, COL = ['#1d1b26', '#7b8190', '#ffffff', '#e8324a', '#ff8a1c', '#ffd21f', '#35b34a', '#1fb8c4', '#2456d6', '#8b46e0', '#ff6fb5', '#8a5530', '#f6c39a'], TAM = [6, 14, 28, 50]

export const montar: Montar = async e => {
  let v: any = null, hasta = 0, palabra = '', vivo = true, tr: Trazo[] = [], color = COL[0], tam = 1, modo: 'lapiz' | 'cubo' | 'goma' = 'lapiz', gesto = -1, lote: number[] = [], nuevo = false, tEnv = 0, ux = 0, uy = 0, sonT = 0
  const S = Math.min(2, Math.max(1, devicePixelRatio)) > 1.2 ? 1.6 : 1.2, cv = h('canvas', { width: W * S, height: H * S, class: 'ga-cv', 'aria-label': 'Papel de dibujo' }), g = cv.getContext('2d', { willReadFrequently: true })!, juego = e.juega()
  const jug = (pid: string) => e.sala().jug.find(j => j.pid === pid), nom = (pid: string) => pid === 'casa' ? 'La casa' : jug(pid)?.nombre ?? 'Alguien', soy = () => v?.de === e.yo

  const arriba = h('div', { class: 'ga-pal' }), ronda = h('span', { class: 'ga-ron' }), tie = h('div', { class: 'ga-tie' }, h('i'), h('b', {}, '')), lista = h('ol', { class: 'ga-lis' }), dichos = h('div', { class: 'ga-dic', role: 'log' }), i = h('input', { maxlength: '40', placeholder: '¿Qué es?', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', 'aria-label': 'Tu respuesta', enterkeyhint: 'send' }), forma = h('form', { class: 'ga-for', onsubmit: (x: Event) => { x.preventDefault(); const t = i.value.trim(); if (t) e.envia({ k: 'a', t }); i.value = ''; i.focus() } }, i, h('button', { class: 'btn' }, 'Decir'))
  const tapa = h('div', { class: 'ga-tapa', hidden: true }), lap = h('div', { class: 'ga-lapiz', hidden: true, html: '<svg viewBox="0 0 48 48" width="64" height="64"><path d="M4 44l3-12L33 6l9 9-26 26z" fill="#ffc22e" stroke="#33204a" stroke-width="2.500" stroke-linejoin="round"/><path d="M28 11l9 9 5-5a3 3 0 000-4l-5-5a3 3 0 00-4 0z" fill="#ff6f91" stroke="#33204a" stroke-width="2.500"/><path d="M4 44l3-12 9 9z" fill="#ffe7c2" stroke="#33204a" stroke-width="2.500" stroke-linejoin="round"/><path class="punta" d="M4 44l1.500-6 4.500 4.500z"/></svg>' })
  const bCol = COL.map(c => h('button', { class: 'ga-col', style: `--c:${c}`, 'aria-label': 'Color ' + c, onclick: () => { color = c; if (modo === 'goma') modo = 'lapiz'; herr() } })), bTam = TAM.map((t, k) => h('button', { class: 'ga-tam', 'aria-label': `Grueso ${k + 1}`, onclick: () => { tam = k; herr() } }, h('i', { style: `--t:${8 + k * 7}px` })))
  const TR: Record<string, string> = { lapiz: 'M4 20l2-7L16 3l5 5L11 18zM13 6l5 5', cubo: 'M4 12l8-8 8 8-7 7a2 2 0 01-3 0zM6 12h13M21 15c1.500 2 1.500 4 0 4s-1.500-2 0-4', goma: 'M4 15l9-10 7 6-8 9H8zM9 10l7 6' }, trz = (d: string) => h('span', { class: 'ico', html: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg>` })
  const bMod = ([['lapiz', 'Lápiz'], ['cubo', 'Rellenar'], ['goma', 'Borrador']] as const).map(([m, t]) => h('button', { class: 'ga-mod', 'data-m': m, title: t, 'aria-label': t, onclick: () => { modo = m; herr() } }, trz(TR[m])))
  const barra = h('div', { class: 'ga-bar', hidden: true }, h('div', { class: 'ga-cols' }, bCol), h('div', { class: 'ga-g' }, bTam), h('div', { class: 'ga-g' }, bMod, h('button', { class: 'ga-mod', title: 'Deshacer', 'aria-label': 'Deshacer', onclick: () => { if (!soy()) return; tr.pop(); pintaTodo(); e.envia({ k: 'atras' }) } }, ico('volver', 24)), h('button', { class: 'ga-mod', title: 'Borrar todo', 'aria-label': 'Borrar todo', onclick: () => { if (!soy()) return; tr = []; pintaTodo(); e.envia({ k: 'borra' }) } }, ico('cerrar', 24))))
  const hoja = h('div', { class: 'ga-hoja' }, h('span', { class: 'ga-cinta a' }), h('span', { class: 'ga-cinta b' }), cv, lap, tapa), capa = h('div', { class: 'ga' }, h('div', { class: 'ga-top' }, tie, h('div', { class: 'ga-cent' }, ronda, arriba)), lista, h('div', { class: 'ga-med' }, hoja, barra), h('div', { class: 'ga-lado' }, dichos, juego ? forma : null)); e.el.append(capa)
  const herr = () => { bCol.forEach((b, k) => b.classList.toggle('si', COL[k] === color && modo !== 'goma')); bTam.forEach((b, k) => b.classList.toggle('si', k === tam)); bMod.forEach(b => b.classList.toggle('si', b.dataset.m === modo)); cv.style.cursor = soy() && v?.fase === 'dibuja' ? 'crosshair' : 'default' }

  // --- Papel
  const limpia = () => { g.setTransform(S, 0, 0, S, 0, 0); g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round' }
  const pinta = (t: Trazo, d = 0) => {
    const p = t.p; if (t.r) return rellena(p[0], p[1], t.c); g.strokeStyle = g.fillStyle = t.c; g.lineWidth = t.w; if (p.length === 2) { g.beginPath(); g.arc(p[0], p[1], t.w / 2, 0, 7); g.fill(); return }
    let k = Math.max(0, d - 4); g.beginPath(); if (k === 0) g.moveTo(p[0], p[1]); else g.moveTo((p[k] + p[k + 2]) / 2, (p[k + 1] + p[k + 3]) / 2)
    for (let q = k + 2; q < p.length - 2; q += 2) g.quadraticCurveTo(p[q], p[q + 1], (p[q] + p[q + 2]) / 2, (p[q + 1] + p[q + 3]) / 2); g.lineTo(p[p.length - 2], p[p.length - 1]); g.stroke()
  }
  const rellena = (x: number, y: number, c: string) => {
    const w = cv.width, al = cv.height, im = g.getImageData(0, 0, w, al), D = new Uint32Array(im.data.buffer), n = parseInt(c.slice(1), 16), R = n >> 16, G = n >> 8 & 255, B = n & 255, nu = (255 << 24 | B << 16 | G << 8 | R) >>> 0, x0 = Math.min(w - 1, Math.max(0, Math.round(x * S))), y0 = Math.min(al - 1, Math.max(0, Math.round(y * S))), o = D[y0 * w + x0], r0 = o & 255, g0 = o >> 8 & 255, b0 = o >> 16 & 255
    if (Math.abs(r0 - R) + Math.abs(g0 - G) + Math.abs(b0 - B) < 12) return; const ve = new Uint8Array(w * al), ig = (k: number) => { const q = D[k]; return !ve[k] && Math.abs((q & 255) - r0) + Math.abs((q >> 8 & 255) - g0) + Math.abs((q >> 16 & 255) - b0) < 150 }, pila = [y0 * w + x0]
    while (pila.length) { let k = pila.pop()!; if (!ig(k)) continue; const f = Math.floor(k / w) * w; while (k > f && ig(k - 1)) k--; let a = false, b = false; for (; k < f + w && ig(k); k++) { ve[k] = 1; D[k] = nu; if (k >= w) { const s = ig(k - w); if (s && !a) pila.push(k - w); a = s } if (k < w * (al - 1)) { const s = ig(k + w); if (s && !b) pila.push(k + w); b = s } } }
    g.putImageData(im, 0, 0)
  }
  const pintaTodo = () => { limpia(); for (const t of tr) pinta(t) }
  const mueveLap = (x: number, y: number, c: string) => { lap.hidden = false; lap.style.left = x / W * 100 + '%'; lap.style.top = y / H * 100 + '%'; lap.style.setProperty('--c', c); const t = performance.now(); if (t - sonT > 90) { sonT = t; ruido(.07, { f: 2600 + Math.random() * 1500, q: 1.6, v: .045 }) } }
  const pon = (m: any) => { if (m.n || !tr.length) { tr.push({ c: m.c, w: m.w, p: [...m.p], r: m.r || undefined }); pinta(tr[tr.length - 1]) } else { const t = tr[tr.length - 1], d = t.p.length; t.p.push(...m.p); pinta(t, d) } }

  // --- Dibujar
  const donde = (x: PointerEvent) => { const r = cv.getBoundingClientRect(); return [Math.round((x.clientX - r.left) / r.width * W), Math.round((x.clientY - r.top) / r.height * H)] }, col = () => modo === 'goma' ? '#ffffff' : color, gru = () => TAM[tam] * (modo === 'goma' ? 1.4 : 1) | 0
  const suelta = () => { if (!lote.length) return; e.envia({ k: 't', n: nuevo ? 1 : 0, c: col(), w: gru(), p: lote }); lote = []; nuevo = false; tEnv = performance.now() }
  cv.addEventListener('pointerdown', x => { if (!soy() || v.fase !== 'dibuja' || gesto >= 0 || x.button) return; x.preventDefault(); const [a, b] = donde(x); if (modo === 'cubo') { const t = { c: color, w: 2, p: [a, b], r: 1 }; tr.push(t); pinta(t); e.envia({ k: 't', r: 1, n: 1, c: color, w: 2, p: [a, b] }); sfx.burbuja(); return } gesto = x.pointerId; cv.setPointerCapture(gesto); tr.push({ c: col(), w: gru(), p: [a, b] }); pinta(tr[tr.length - 1]); nuevo = true; lote = [a, b]; ux = a; uy = b })
  cv.addEventListener('pointermove', x => { if (x.pointerId !== gesto) return; const t = tr[tr.length - 1]; if (!t) return; for (const q of x.getCoalescedEvents?.().length ? x.getCoalescedEvents() : [x]) { const [a, b] = donde(q); if (Math.hypot(a - ux, b - uy) < 4) continue; ux = a; uy = b; const d = t.p.length; t.p.push(a, b); pinta(t, d); lote.push(a, b); if (lote.length >= 150) suelta() } if (performance.now() - tEnv > 70) suelta() })
  const fin = (x: PointerEvent) => { if (x.pointerId === gesto) { gesto = -1; suelta() } }; cv.addEventListener('pointerup', fin); cv.addEventListener('pointercancel', fin); cv.style.touchAction = 'none'

  // --- Estado
  const letras = () => { const t = palabra || v.pal || v.mas || ''; arriba.replaceChildren(...t.split(' ').map((p: string) => h('span', { class: 'ga-w' }, [...p].map(x => h('i', { class: x === '_' ? 'no' : '' }, x === '_' ? '' : x))))); arriba.classList.toggle('sabe', !!palabra || !!v.pal) }
  const pinLista = () => { const o = [...e.sala().jug].sort((a, b) => v.pts[b.pid] - v.pts[a.pid]); lista.replaceChildren(...o.map((j, k) => h('li', { class: (j.pid === e.yo ? 'yo ' : '') + (v.ya[j.pid] !== undefined ? 'ya ' : '') + (v.de === j.pid ? 'dib' : '') }, h('b', {}, k + 1), avatar(j.avatar, j.marco, 38), h('span', {}, h('strong', {}, j.nombre), h('small', {}, `${v.pts[j.pid]} pts`)), v.de === j.pid ? trz(TR.lapiz) : v.ya[j.pid] !== undefined ? h('em', {}, `+${v.ya[j.pid]}`) : null))) }
  const di = (pid: string, t: string, cl = '') => { const j = jug(pid); dichos.append(h('p', { class: cl }, j ? avatar(j.avatar, 'm_liso', 24) : null, h('b', {}, nom(pid)), ' ', t)); while (dichos.childElementCount > 40) dichos.firstChild!.remove(); dichos.scrollTop = 1e6 }
  let opsL: string[] | null = null
  const estado = (n: any) => {
    const otro = !v || n.i !== v.i, cam = otro || n.fase !== v.fase; v = { ...n }; hasta = performance.now() + n.resta; if (otro) { palabra = ''; opsL = null; tr = []; limpia(); dichos.replaceChildren(); gesto = -1; lote = [] } if (n.fase !== 'elige') opsL = null
    ronda.textContent = n.i < 0 ? 'Afila tu lápiz' : `Dibujo ${n.i + 1} de ${n.n}`; letras(); pinLista(); lap.hidden = n.fase !== 'dibuja' || lap.hidden; const mio = soy() && n.fase === 'dibuja'; barra.hidden = !mio; forma.hidden = soy() && n.fase !== 'muestra'; capa.classList.toggle('mio', mio); herr()
    if (!cam) return; tapa.hidden = n.fase === 'dibuja'
    if (n.i < 0) tapa.replaceChildren(h('h2', {}, 'Garabato'), h('p', {}, n.casa ? 'Ocho dibujos. Adivina cada uno lo más rápido que puedas.' : 'Uno dibuja, los demás adivinan. Mientras más rápido, más puntos.'))
    else if (n.fase === 'elige') { if (!soy()) tapa.replaceChildren(n.de === 'casa' ? h('h2', {}, 'Va otro') : avatar(jug(n.de)?.avatar ?? '', jug(n.de)?.marco, 84), h('h2', {}, n.de === 'casa' ? '' : `Dibuja ${nom(n.de)}`), h('p', {}, n.de === 'casa' ? '' : 'Está eligiendo palabra')); else pintaOps() }
    else if (n.fase === 'dibuja') { tono(700, .12, { t: 'triangle', v: .2 }); if (!soy() && juego && !matchMedia('(pointer: coarse)').matches) i.focus() }
    else if (n.fase === 'muestra') { const l = Object.entries(n.ya as Record<string, number>).sort((a, b) => b[1] - a[1]); tapa.replaceChildren(h('p', {}, 'Era'), h('h2', { class: 'gr' }, n.pal), h('ul', {}, l.length ? l.map(([pid, x]) => h('li', {}, avatar(jug(pid)?.avatar ?? '', 'm_liso', 28), h('b', {}, nom(pid)), h('em', {}, `+${x}`))) : h('li', {}, 'Nadie le atinó')), n.casa || jug(n.de)?.bot ? h('small', { class: 'ga-cred' }, 'Dibujo de Quick, Draw!, de Google (CC BY 4.0)') : ''); n.ya[e.yo] ? sfx.bien() : sfx.pop() }
    else if (n.fase === 'fin') tapa.replaceChildren(h('h2', {}, 'Se acabó el papel'))
  }
  const pintaOps = () => { if (!soy() || v.fase !== 'elige') return; tapa.hidden = false; tapa.replaceChildren(h('h2', {}, 'Te toca dibujar'), h('p', {}, 'Elige una palabra'), h('div', { class: 'ga-ops' }, (opsL ?? []).map((t, k) => h('button', { onclick: () => { sfx.clic(); e.envia({ k: 'elige', i: k }) } }, t)))) }
  let ulS = -1; const reloj = setInterval(() => { if (!v || !vivo) return; const r = Math.max(0, hasta - performance.now()), s = Math.ceil(r / 1000); (tie.firstChild as HTMLElement).style.setProperty('--p', String(v.fase === 'dibuja' ? r / v.dur * 100 : 0)); tie.lastChild!.textContent = v.fase === 'dibuja' || (v.fase === 'elige' && soy()) ? String(s) : ''; tie.classList.toggle('poco', v.fase === 'dibuja' && s <= 10); if (v.fase === 'dibuja' && s <= 5 && s !== ulS && s > 0) sfx.tic(.3); ulS = s }, 100)
  limpia(); herr()
  if (import.meta.env.DEV) (window as any).__ga = { get v() { return v }, get tr() { return tr }, get palabra() { return palabra }, get ops() { return opsL } }
  return {
    sync(n) { v = null; estado(n); palabra = n.palabra ?? ''; if (n.tr?.length) { tr = n.tr; pintaTodo() } if (n.ops) { opsL = n.ops; pintaOps() } letras() },
    msg(m) {
      if (!v) return
      if (m.k === 'estado') estado(m)
      else if (m.k === 'ops') { opsL = m.l; pintaOps(); sfx.bien() }
      else if (m.k === 'palabra') { palabra = m.p; letras() }
      else if (m.k === 't') { if (m.de === e.yo) return; pon(m); mueveLap(m.p[m.p.length - 2], m.p[m.p.length - 1], m.c) }
      else if (m.k === 'limpia') { if (m.de === e.yo) return; tr = []; limpia() } else if (m.k === 'atras') { if (m.de === e.yo) return; tr.pop(); pintaTodo() }
      else if (m.k === 'pista') { v.mas = m.mas; letras(); sfx.pop() } else if (m.k === 'resta') hasta = performance.now() + m.ms
      else if (m.k === 'dijo') { di(m.pid, m.t, m.cerca && m.pid === e.yo ? 'cerca' : ''); if (m.cerca && m.pid === e.yo) { di(m.pid, '¡Casi! Estás a una letra o dos', 'cerca'); sfx.tic(.5) } }
      else if (m.k === 'bien') { v.pts = m.pts; v.ya = m.ya; pinLista(); di(m.pid, `¡le atinó! +${m.g}`, 'bien'); if (m.pid === e.yo) { sfx.gana(); confeti(70) } else sfx.moneda() }
    },
    sala() { if (v) pinLista() },
    destruye() { vivo = false; clearInterval(reloj); capa.remove() },
  }
}
