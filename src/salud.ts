// ¿Cómo va el juego en este celular? Mide los cuadros por segundo mientras se juega y, al terminar, pregunta con un toque si se sintió fluido.
// Solo se manda si la persona toca una respuesta, y va sin nombre ni cuenta: velocidad, tarjeta gráfica, pantalla y navegador.
import { h } from './ui'
import { red } from './red'
import { JUEGOS, type JuegoId } from '../shared/catalog'

let id = 0, juego = '', n = 0, lentos = 0, ms = 0, peor = 0, enSeg = 0, seg = 0, inicio = 0, tarjeta: HTMLElement | null = null
/** Lo que el juego 3D tuvo que soltar para ir fluido; lo apunta la escena. */
export const alivios = { pasos: 0, pr: 0 }
export const mideDesde = (j: string) => {
  cancelAnimationFrame(id); juego = j; n = lentos = ms = enSeg = seg = alivios.pasos = 0; peor = 999; tarjeta = null; inicio = performance.now(); let a = 0
  const g = (t: number) => {
    id = requestAnimationFrame(g); const dt = a ? t - a : 0; a = t
    // Los primeros segundos son de carga, y una pausa larga es que cambió de aplicación
    if (t - inicio < 5000 || dt <= 0 || dt > 1500) { enSeg = seg = 0; return }
    n++; ms += dt; if (dt > 34) lentos++; enSeg++; if ((seg += dt) >= 1000) { peor = Math.min(peor, enSeg / seg * 1000); enSeg = seg = 0 }
  }
  id = requestAnimationFrame(g)
}
export const dejaDeMedir = (cierra = false) => { cancelAnimationFrame(id); if (cierra) alivios.pr = 0 }
const grafica = () => { try { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return 'sin 3D'; const x = g.getExtension('WEBGL_debug_renderer_info'), t = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); g.getExtension('WEBGL_lose_context')?.loseContext(); return t } catch { return '' } }
const navegador = () => { const u = navigator.userAgent, so = /iPhone|iPad/.exec(u)?.[0] ?? (/Android [\d.]+/.exec(u)?.[0] || (/Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'otro')), v = /(CriOS|FxiOS|SamsungBrowser|EdgA?|Firefox|Chrome|Version)\/(\d+)/.exec(u); return `${so}, ${v ? `${v[1].replace('Version', 'Safari').replace('CriOS', 'Chrome').replace('FxiOS', 'Firefox')} ${v[2]}` : 'otro'}` }
/** Tarjetita para la pantalla de resultados. Sale en pantallas táctiles, una vez por juego cada 7 días. */
export const comoVa = (): HTMLElement | null => {
  dejaDeMedir(); if (tarjeta) return tarjeta
  if (!matchMedia('(pointer: coarse)').matches || n < 200 || Date.now() - +(localStorage.getItem('va:' + juego) ?? 0) < 7 * 864e5) return null
  const j = juego, d = { juego: j, fps: Math.round(n / ms * 1000), peor: Math.round(Math.min(peor, 240)), lentos: Math.round(lentos / n * 100), pasos: alivios.pasos, pr: +alivios.pr.toFixed(2) }
  const di = (v: string) => { localStorage.setItem('va:' + j, String(Date.now())); red.envia({ t: 'va', d: { ...d, v, gpu: grafica(), pant: `${screen.width}x${screen.height} a ${+devicePixelRatio.toFixed(2)}x`, nav: navegador() } }); e.replaceChildren(h('span', {}, '¡Gracias! Con eso sabemos qué ajustar.')) }
  const e: HTMLElement = h('div', { class: 'como-va' }, h('span', {}, h('b', {}, `¿Cómo se movió ${JUEGOS[j as JuegoId].nombre} en tu celular?`), h('small', {}, 'Se manda la velocidad y el tipo de celular, sin tu nombre.')),
    h('div', {}, [['bien', 'Fluido'], ['regular', 'A ratos lento'], ['mal', 'A tirones']].map(([v, t]) => h('button', { onclick: () => di(v) }, t))))
  return tarjeta = e
}
