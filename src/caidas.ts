import { ASPECTOS, type Piloto } from '../shared/catalog'
import { h } from './ui'
import { ruido, tono } from './sfx'
import './caidas.css'

// Anuncio en grande de cada caída y latido cuando quedan pocos. Lo comparten los battle royale.
export interface Caida { nombre: string, pil: Piloto, asp?: string, causa: string, quedan: number, mia?: boolean }
const LATE = 3 // con cuántos en pie empieza el latido
const cara = (c: { pil: Piloto, asp?: string }) => `/arte/ca_${ASPECTOS.some(a => a.id === c.asp) ? c.asp!.slice(2) : c.pil.id}.webp`
const color = (c: Caida) => ASPECTOS.find(a => a.id === c.asp)?.color ?? c.pil.color
const lista = (n: string[]) => n.length < 2 ? n[0] : n.slice(0, -1).join(', ') + ' y ' + n[n.length - 1]
const presion = (q: number) => q === 2 ? 'Duelo final' : q === 3 ? 'Solo quedan 3' : q === 5 ? 'Quedan 5. Nadie está a salvo' : ''

/** `ocupado` dice si hay otro letrero grande en pantalla: la caída espera a que se quite. */
export const crearCaidas = (capa: HTMLElement, o: { verbo: [string, string], ocupado: () => boolean }) => {
  const caja = h('div', { class: 'cai', 'aria-live': 'polite' }), borde = h('div', { class: 'cai-borde' }); capa.append(borde, caja)
  let cola: Caida[] = [], reloj = 0, late = 0, espera = 0, puesta = false

  const tambor = (pocos: boolean) => {
    tono(92, .75, { v: .75, f2: 34 }); ruido(.28, { f: 420, f2: 90, v: .5, tipo: 'lowpass' }); tono(74, .9, { v: .65, f2: 30, en: .24 })
    for (const [f, v] of [[196, .1], [233, .07], [294, .045]]) tono(f, 1.7, { t: 'triangle', v, f2: f * .97, en: .24 })
    if (pocos) tono(49, 2, { t: 'sawtooth', v: .12, a: .3, en: .3 })
  }
  const sigue = () => {
    clearTimeout(reloj); reloj = 0; puesta = false; caja.replaceChildren(); if (!cola.length) return
    if (o.ocupado() && espera++ < 20) { reloj = window.setTimeout(sigue, 200); return }
    espera = 0
    // Si se juntaron varias, salen en un solo letrero
    const van = cola.splice(0, cola.length > 1 ? 3 : 1), u = van[van.length - 1], q = u.quedan, varias = van.length > 1, p = presion(q), ms = p ? 2700 : 2100
    const x = h('div', { class: 'cai-b' + (van.some(c => c.mia) ? ' mia' : '') + (varias ? ' varias' : ''), style: `--k:${color(u)};--ms:${ms}ms` },
      h('div', { class: 'cai-f' }, van.map(c => h('i', { style: `--k:${color(c)}` }, h('img', { src: cara(c), alt: '' })))),
      h('div', { class: 'cai-t' }, h('small', {}, varias ? `Cayeron ${van.length}` : u.mia ? o.verbo[1] : o.verbo[0]), h('b', {}, lista(van.map(c => c.nombre))), h('span', {}, p || (varias ? '' : u.causa))),
      h('div', { class: 'cai-n' }, h('b', {}, h('s', {}, String(q + van.length)), h('em', {}, String(q))), h('small', {}, 'en pie')))
    caja.append(x); puesta = true; borde.classList.remove('ve'); void borde.offsetWidth; borde.classList.add('ve'); tambor(q <= LATE)
    reloj = window.setTimeout(sigue, ms)
  }
  const pulso = (q: number) => {
    clearInterval(late); late = 0; borde.classList.toggle('late', q > 1 && q <= LATE); if (q < 2 || q > LATE) return
    const ms = q === 2 ? 780 : 1050; borde.style.setProperty('--lat', ms + 'ms')
    late = window.setInterval(() => { if (document.hidden) return; tono(58, .16, { v: .42, f2: 38 }); tono(50, .18, { v: .3, f2: 34, en: .2 }) }, ms)
  }
  /** Quita el letrero para dar paso a otro más importante. */
  const corta = () => { if (puesta) sigue() }
  const limpia = () => { cola = []; clearTimeout(reloj); reloj = 0; puesta = false; caja.replaceChildren(); clearInterval(late); late = 0; borde.classList.remove('late', 've') }
  return {
    precarga(l: { pil: Piloto, asp?: string }[]) { for (const c of l) new Image().src = cara(c) },
    cae(c: Caida) { cola.push(c); pulso(c.quedan); if (!reloj) sigue() },
    corta, limpia,
  }
}
