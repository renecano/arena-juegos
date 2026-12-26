import { BARAJAS, CARTA, CARTAS, EN_BARAJA, PRECIO_CARTA, barajaValida, tieneCarta } from '../shared/cartas'
import { AL, AN, nombreDe, pintaCarta } from './games/cartas-arte'
import { aviso, confeti, h, ico, modal, moneda, num } from './ui'
import { red } from './red'
import { sfx } from './sfx'
import './baraja.css'

const dibujos = new Map<string, Promise<HTMLCanvasElement>>()
/** Copia de una tarjeta dibujada, al ancho que haga falta. */
export const naipeDe = (id: string, an: number) => { const c = h('canvas', { width: String(an), height: String(Math.round(an * AL / AN)) }); let q = dibujos.get(id); if (!q) dibujos.set(id, q = pintaCarta(id)); q.then(d => { const g = c.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.drawImage(d, 0, 0, c.width, c.height) }); return c }

/** Álbum de Baraja Viva: ver las 28 cartas, comprar las que falten y armar la baraja propia. */
export const armaBaraja = () => {
  const mias = () => red.p!.cartas, orden = [...CARTAS].sort((a, b) => a.c - b.c)
  const guardada = () => red.p!.mazo ?? []; let lista = guardada().filter(id => tieneCarta(mias(), id)), viendo = lista[0] ?? 'nopal'
  const botones = new Map<string, HTMLElement>(), detalle = h('div', { class: 'ab-d' }), cuenta = h('b', {}), curva = h('div', { class: 'ab-cu', 'aria-hidden': 'true' }), nota = h('small', {}), album = h('span', {})
  const guarda = h('button', { class: 'btn', onclick: () => red.envia({ t: 'mazo', l: lista }) }, 'Guardar baraja')
  const cambia = (id: string) => { if (lista.includes(id)) { lista = lista.filter(x => x !== id); sfx.clic() } else if (lista.length >= EN_BARAJA) { sfx.mal(); aviso('Ya llevas 12. Quita una para meter otra.') } else { lista.push(id); sfx.pop() } }
  const rejilla = h('div', { class: 'ab-g' }, orden.map(c => { const b = h('button', { class: 'ab-c', style: `--k:${c.color}`, onclick: () => { viendo = c.id; if (tieneCarta(mias(), c.id)) cambia(c.id); else sfx.clic(); pinta() } }, naipeDe(c.id, 240)); botones.set(c.id, b); return b }))
  const pinta = () => {
    for (const c of orden) { const b = botones.get(c.id)!, mia = tieneCarta(mias(), c.id), va = lista.includes(c.id); b.classList.toggle('va', va); b.classList.toggle('ajena', !mia); b.classList.toggle('activo', viendo === c.id); b.setAttribute('aria-label', `${nombreDe(c)}, ${!mia ? 'bloqueada' : va ? 'en tu baraja' : 'fuera de tu baraja'}`); b.setAttribute('aria-pressed', String(va)); b.querySelector('span')?.remove(); if (va || !mia) b.append(h('span', {}, va ? ico('palomita', 18) : [ico('candado', 14), num(PRECIO_CARTA[c.c])])) }
    const c = CARTA.get(viendo)!, precio = PRECIO_CARTA[c.c], falta = precio - red.p!.monedas, mia = tieneCarta(mias(), c.id)
    detalle.replaceChildren(naipeDe(c.id, 400), h('div', {}, h('h3', {}, nombreDe(c)), h('p', {}, c.txt), h('small', {}, `Cuesta ${c.c}, ataque ${c.a}, vida ${c.v}`), mia ? h('button', { class: 'btn claro chico', onclick: () => { cambia(c.id); pinta() } }, lista.includes(c.id) ? 'Quitar' : 'Meter') : [h('button', { class: 'btn chico', disabled: falta > 0, onclick: () => red.envia({ t: 'carta', id: c.id }) }, moneda(16), falta > 0 ? `Te faltan ${num(falta)}` : `Comprar por ${num(precio)}`), h('small', {}, 'O gana un duelo: cada victoria te regala una que te falte.')]))
    cuenta.textContent = `${lista.length} de ${EN_BARAJA}`; const n = [1, 2, 3, 4, 5, 6].map(k => lista.filter(id => CARTA.get(id)!.c === k).length); curva.replaceChildren(...n.map((x, i) => h('i', { style: `--h:${x}` }, h('em', {}, i + 1))))
    const caras = n[3] + n[4] + n[5]; nota.textContent = lista.length < EN_BARAJA ? `Te faltan ${EN_BARAJA - lista.length}` : n[0] + n[1] < 3 ? 'Ojo: casi nada que jugar al principio' : caras < 2 ? 'Ojo: pocas cartas fuertes para el final' : 'Se ve bien pareja'
    const igual = lista.join() === guardada().join(); guarda.disabled = igual || !barajaValida(mias(), lista); guarda.textContent = igual && lista.length ? 'Guardada' : 'Guardar baraja'; album.textContent = `Tienes ${CARTAS.filter(x => tieneCarta(mias(), x.id)).length} de ${CARTAS.length} cartas`
  }
  const base = h('div', { class: 'ab-b' }, h('span', {}, 'Empezar desde'), BARAJAS.map(b => h('button', { style: `--k:${b.color}`, onclick: () => { sfx.pop(); lista = b.cartas.filter(id => tieneCarta(mias(), id)); pinta() } }, b.nombre)), h('button', { onclick: () => { sfx.clic(); lista = []; pinta() } }, 'Vaciar'))
  const m = modal('Tu baraja', h('p', { class: 'sub' }, 'Elige 12 personajes distintos. ', album), base, h('div', { class: 'ab' }, rejilla, detalle), h('footer', { class: 'ab-p' }, h('span', {}, cuenta, nota), curva, guarda)); m.el.classList.add('ab-f')
  const quita = red.on('perfil', x => {
    if (!m.el.isConnected) return quita()
    if (x.carta) { sfx.moneda(); confeti(60); if (lista.length < EN_BARAJA && !lista.includes(x.carta)) lista.push(x.carta) }
    if (x.mazo) { sfx.bien(); aviso('Baraja guardada. La verás al empezar cada duelo.') } pinta()
  }); pinta()
}
