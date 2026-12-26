import { h } from './ui'
import { red } from './red'

/** Chat de la sala. Es una sola pieza que se muda de lugar (sala, partida, resultados), así no se pierde lo que alguien iba escribiendo. */
interface Linea { pid: string, n: string, m: string }
const lista = h('div', { class: 'chat-l', role: 'log', 'aria-label': 'Mensajes' }), campo = h('input', { maxlength: '140', placeholder: 'Escribe a la sala', 'aria-label': 'Mensaje para la sala', autocomplete: 'off', enterkeyhint: 'send' })
const vacio = h('p', { class: 'nota' }, 'Aquí platican todos los que están en la sala.')
export const chat = h('div', { class: 'chat' }, lista, h('form', { onsubmit: (e: Event) => { e.preventDefault(); if (campo.value.trim()) red.envia({ t: 'chat', m: campo.value }); campo.value = '' } }, campo, h('button', { class: 'btn chico' }, 'Enviar')))
// Las teclas del chat no deben mover al personaje
for (const t of ['keydown', 'keyup'] as const) campo.addEventListener(t, e => { e.stopPropagation(); if (t === 'keydown' && (e as KeyboardEvent).key === 'Escape') campo.blur() })
const abajo = () => { lista.scrollTop = 1e6 }
const agrega = (x: Linea) => { vacio.remove(); const fin = lista.scrollTop + lista.clientHeight > lista.scrollHeight - 40; lista.append(h('p', { class: x.pid === red.p?.id ? 'mio' : '' }, h('b', {}, x.n), ' ', x.m)); while (lista.children.length > 80) lista.firstChild!.remove(); if (fin) abajo() }
export const chatCarga = (l: Linea[]) => { lista.replaceChildren(vacio); l.forEach(agrega); abajo() }
/** Lo pone en otro contenedor sin perder el foco ni el cursor. */
export const chatEn = (donde: HTMLElement, fijo: boolean) => {
  const foco = document.activeElement === campo, a = campo.selectionStart, y = lista.scrollTop, fin = y + lista.clientHeight > lista.scrollHeight - 40
  donde.append(chat); chat.hidden = !fijo; chat.classList.toggle('fijo', fijo)
  requestAnimationFrame(() => { if (!chat.isConnected) return; lista.scrollTop = fin ? 1e6 : y; if (foco && !chat.hidden && document.activeElement !== campo) { campo.focus({ preventScroll: true }); campo.setSelectionRange(a, a) } })
}
export const chatAbre = () => { chat.hidden = false; abajo(); campo.focus() }
/** Mensaje nuevo: si el chat está cerrado sale una burbuja un momento, para enterarse sin dejar de jugar. */
const burbujas = h('div', { class: 'burbujas', 'aria-live': 'polite' })
export const chatLlega = (x: Linea, alTocar: () => void) => {
  agrega(x); if (x.pid === red.p?.id || (chat.isConnected && !chat.hidden)) return false
  if (!burbujas.isConnected) document.body.append(burbujas)
  const b = h('button', { onclick: () => { burbujas.replaceChildren(); alTocar() } }, h('b', {}, x.n), ' ', x.m); burbujas.append(b); while (burbujas.children.length > 3) burbujas.firstChild!.remove(); setTimeout(() => b.remove(), 5000); return true
}
export const chatLimpia = () => { burbujas.replaceChildren(); chatCarga([]); campo.value = '' }
