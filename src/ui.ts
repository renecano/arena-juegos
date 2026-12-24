import { AVATARES, MARCOS } from '../shared/catalog'
import { ligaDe, LIGAS } from '../shared/progreso'
type Hijo = Node | string | number | null | undefined | false | Hijo[]
export const h = <K extends keyof HTMLElementTagNameMap>(t: K, a: Record<string, any> = {}, ...hijos: Hijo[]): HTMLElementTagNameMap[K] => {
  const e = document.createElement(t)
  for (const [k, v] of Object.entries(a)) {
    if (v == null || v === false) continue
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v)
    else if (k === 'class') e.className = v
    else if (k === 'style') e.style.cssText = v
    else if (k === 'html') e.innerHTML = v // solo para SVG propios
    else if (k in e && typeof v !== 'string') (e as any)[k] = v
    else e.setAttribute(k, v === true ? '' : String(v))
  }
  const pon = (x: Hijo) => { if (Array.isArray(x)) x.forEach(pon); else if (x != null && x !== false) e.append(x as any) }
  hijos.forEach(pon); return e
}
const P: Record<string, string> = {
  volver: 'M15 5l-7 7 7 7', cerrar: 'M6 6l12 12M18 6L6 18', copiar: 'M9 9h10v10H9zM5 15V5h10', ojo: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6', chat: 'M4 5h16v11H9l-5 4z', cara: 'M12 3a9 9 0 100 18 9 9 0 000-18zM8.5 10v.5M15.5 10v.5M8 14.5c2 2.6 6 2.6 8 0', sonido: 'M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 010 7M19 6a9 9 0 010 12', mudo: 'M4 9v6h4l5 4V5L8 9zM17 10l4 4M21 10l-4 4', mas: 'M12 5v14M5 12h14', bandera: 'M6 21V4h12l-3 4 3 4H6', mano: 'M4 13l5-5 3 2 3-2 5 5-6 6-2-2-2 2z', candado: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3', palomita: 'M5 12.5l5 5L20 7', trofeo: 'M7 4h10v5a5 5 0 01-10 0zM7 6H3v1a4 4 0 004 4M17 6h4v1a4 4 0 01-4 4M12 14v4M8 21h8', bolsa: 'M5 8h14l1 13H4zM9 8V6a3 3 0 016 0v2', rayo: 'M13 2L5 14h6l-1 8 8-12h-6z', giro: 'M4 12a8 8 0 0114-5l2 2M20 4v5h-5M20 12a8 8 0 01-14 5l-2-2M4 20v-5h5', camara: 'M3 7h13v10H3zM16 11l5-3v8l-5-3', ajuste: 'M5 7h9M18 7h1M5 17h1M10 17h9M14 4.500v5M8 14.500v5', plano: 'M4 4h16v16H4zM4 9.300h16M4 14.600h16M9.300 4v16M14.600 4v16', persona: 'M12 4a4 4 0 100 8 4 4 0 000-8zM4 21c1-5 4-7 8-7s7 2 8 7',
}
export const ico = (n: string, t = 20) => h('span', { class: 'ico', 'aria-hidden': 'true', html: `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${P[n] ?? ''}"/></svg>` })
const av = new Map(AVATARES.map(a => [a.id, a.valor])), mc = new Map(MARCOS.map(m => [m.id, m.valor]))
export const avatar = (a: string, marco = 'm_liso', t = 44) => h('span', { class: 'avatar', style: `--t:${t}px;--marco:${mc.get(marco) ?? '#5b6275'}` }, h('span', {}, av.get(a) ?? '🦊'))
let uid = 0
/** Insignia de liga dibujada: gema facetada sobre escudo, distinta en cada rango. */
export const insignia = (trofeos: number, t = 44, forzar?: string) => {
  const l = forzar ? { ...LIGAS.find(x => x.id === forzar)!, i: LIGAS.findIndex(x => x.id === forzar), div: 0 } : ligaDe(trofeos), g = 'lg' + uid++, alas = l.i >= 3, pts = [5, 5, 6, 6, 8, 8, 10][l.i]
  const poli = (r: number, off = 0) => Array.from({ length: pts }, (_, k) => { const a = -Math.PI / 2 + off + k / pts * Math.PI * 2; return `${32 + Math.cos(a) * r},${31 + Math.sin(a) * r}` })
  const f = poli(17), c = poli(8)
  return h('span', { class: 'insignia', title: l.nombre, html: `<svg width="${t}" height="${t}" viewBox="0 0 64 64"><defs><linearGradient id="${g}" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="${l.c1}"/><stop offset="1" stop-color="${l.c2}"/></linearGradient></defs>
  ${alas ? `<path d="M14 40C4 36 1 24 3 13c5 6 9 8 15 9zM50 40c10-4 13-16 11-27-5 6-9 8-15 9z" fill="url(#${g})" stroke="#0008" stroke-width="1.500"/>` : ''}
  <path d="M32 3l22 8v20c0 15-10 24-22 30C20 55 10 46 10 31V11z" fill="${l.c2}" stroke="#0009" stroke-width="2"/><path d="M32 7l18 6.600V31c0 12.500-8 20.500-18 25.700C22 51.500 14 43.500 14 31V13.600z" fill="#0006"/>
  ${f.map((p, k) => `<polygon points="${p} ${f[(k + 1) % pts]} ${c[(k + 1) % pts]} ${c[k]}" fill="url(#${g})" opacity="${.6 + .4 * Math.abs(Math.cos(k * 1.7))}"/>`).join('')}<polygon points="${c.join(' ')}" fill="${l.c1}"/><polygon points="${f.join(' ')}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1"/>
  ${l.div ? Array.from({ length: 4 - l.div }, (_, k) => `<circle cx="${32 + (k - (3 - l.div) / 2) * 7}" cy="53" r="2.300" fill="#fff3d6"/>`).join('') : l.i > 4 ? `<path d="M22 6l4 5 6-8 6 8 4-5-2 10H24z" fill="${l.c1}" stroke="#0008"/>` : ''}</svg>` })
}
export const moneda = (t = 18) => h('span', { class: 'ico', html: `<svg width="${t}" height="${t}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.500" fill="#b8741a"/><circle cx="12" cy="11.200" r="9.800" fill="#ffcf3f"/><circle cx="12" cy="11.200" r="7" fill="#f0a92a"/><path d="M8.500 7.500h7v2.200l-4 4h4v2.300h-7v-2.200l4-4h-4z" fill="#fff3d6"/></svg>` })
let tt = 0
export const aviso = (m: string, tipo = '') => { document.querySelector('.aviso')?.remove(); const e = h('div', { class: 'aviso ' + tipo, role: 'status' }, m); document.body.append(e); clearTimeout(tt); tt = window.setTimeout(() => e.remove(), 3200) }
export const modal = (titulo: string, ...c: Hijo[]) => {
  const cierra = () => { f.remove(); removeEventListener('keydown', k) }, k = (e: KeyboardEvent) => { if (e.key === 'Escape') cierra() }
  const f = h('div', { class: 'fondo', onclick: (e: Event) => { if (e.target === f) cierra() } }, h('div', { class: 'modal', role: 'dialog', 'aria-label': titulo }, h('header', {}, h('h2', {}, titulo), h('button', { class: 'plano', 'aria-label': 'Cerrar', onclick: cierra }, ico('cerrar'))), ...c))
  addEventListener('keydown', k); document.body.append(f); return { el: f, cierra }
}
export const num = (n: number) => Math.round(n).toLocaleString('es-MX')
export const reloj = (ms: number) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }
export const crono = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${String(Math.floor(ms / 10) % 100).padStart(2, '0')}`
export const confeti = (n = 120) => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const c = h('canvas', { class: 'confeti' }); c.width = innerWidth; c.height = innerHeight; document.body.append(c); const g = c.getContext('2d')!, C = ['#ff5d3b', '#ffd23f', '#1fd0c4', '#ff4fa0', '#fff3d6', '#5b8cff']
  const p = Array.from({ length: n }, () => ({ x: innerWidth * (.3 + Math.random() * .4), y: innerHeight * .55, vx: (Math.random() - .5) * 17, vy: -9 - Math.random() * 14, a: Math.random() * 6, va: (Math.random() - .5) * .4, c: C[Math.floor(Math.random() * 6)], s: 6 + Math.random() * 9 })); let t0 = performance.now()
  const f = (t: number) => { g.clearRect(0, 0, c.width, c.height); for (const q of p) { q.vy += .38; q.vx *= .985; q.x += q.vx; q.y += q.vy; q.a += q.va; g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.fillStyle = q.c; g.fillRect(-q.s / 2, -q.s / 4 * Math.cos(q.a * 2), q.s, q.s / 2 * Math.cos(q.a * 2)); g.restore() } if (t - t0 < 3800) requestAnimationFrame(f); else c.remove() }
  requestAnimationFrame(f)
}
