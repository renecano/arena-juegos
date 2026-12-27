import './amigos.css'
import { h, ico, avatar, insignia, aviso, modal } from './ui'
import { red } from './red'
import { sfx } from './sfx'
import { JUEGOS, ORDEN, type JuegoId } from '../shared/catalog'
import { ligaDe, type Amigo } from '../shared/progreso'

export interface AmigoVivo extends Amigo { on: boolean, sala: { juego: JuegoId, estado: string, cod: string, hay: boolean, noche?: boolean } | null }
interface Dm { id: string, m: string, h: number, mio?: boolean }
const st: { l: AmigoVivo[], solic: Amigo[], pedidas: string[], enlace: string, listo: boolean } = { l: [], solic: [], pedidas: [], enlace: '', listo: false }
const oyentes = new Set<() => void>()
/** Vuelve a pintar `f` cada vez que cambia la lista, mientras su elemento siga en pantalla. */
const vivo = <E extends HTMLElement>(e: E, f: () => void) => { const g = () => { if (e.isConnected) f(); else if (puesto) oyentes.delete(g) }; let puesto = false; requestAnimationFrame(() => { puesto = true }); oyentes.add(g); f(); return e }
const cambio = () => { for (const f of [...oyentes]) f() }
/** Dice si se puede pedir la amistad de alguien de la sala. */
export const estadoCon = (id: string) => id === red.p?.id ? 'yo' : st.l.some(a => a.id === id) ? 'amigo' : st.solic.some(a => a.id === id) ? 'pide' : st.pedidas.includes(id) ? 'pedida' : 'nadie'

// ---------- Mensajes guardados en este navegador
const llave = () => 'dm:' + red.p?.id
let dms: Record<string, { l: Dm[], sin: number }> = {}, deQuien = ''
const carga = () => { if (deQuien === red.p?.id) return; deQuien = red.p?.id ?? ''; try { dms = JSON.parse(localStorage.getItem(llave()) ?? '{}') } catch { dms = {} } }
const guarda = () => { try { localStorage.setItem(llave(), JSON.stringify(dms)) } catch {} }
const con = (id: string) => dms[id] ??= { l: [], sin: 0 }
export const pendientes = () => { carga(); return st.solic.length + Object.entries(dms).reduce((s, [id, d]) => s + (st.l.some(a => a.id === id) ? d.sin : 0), 0) }

// ---------- Aviso flotante: invitaciones, solicitudes y mensajes, esté donde esté la persona
const pila = h('div', { class: 'llegan', 'aria-live': 'polite' })
const flota = (clave: string, de: Amigo, titulo: string, texto: string, ms: number, bot: (cierra: () => void) => Node[]) => {
  if (!pila.isConnected) document.body.append(pila)
  pila.querySelector(`[data-k="${CSS.escape(clave)}"]`)?.remove(); const cierra = () => { clearTimeout(t); e.remove() }
  const e: HTMLElement = h('div', { class: 'llega', 'data-k': clave, role: 'status' }, avatar(de.avatar, de.marco, 46), h('div', { class: 'crece' }, h('b', {}, titulo), h('span', {}, texto)), h('div', { class: 'llega-b' })); const t = window.setTimeout(() => e.remove(), ms)
  e.lastElementChild!.append(...bot(cierra)); pila.append(e); while (pila.children.length > 3) pila.firstChild!.remove()
}

// ---------- Conversación privada
let abierta = ''
export const platica = (a: Amigo) => {
  carga(); document.querySelector<HTMLElement>('.fondo.plat')?.remove(); pila.querySelector(`[data-k="dm${CSS.escape(a.id)}"]`)?.remove()
  const l = h('div', { class: 'chat-l', role: 'log' }), i = h('input', { maxlength: '300', placeholder: `Escribe a ${a.nombre}`, 'aria-label': `Mensaje para ${a.nombre}`, autocomplete: 'off', enterkeyhint: 'send' }), nota = h('p', { class: 'nota' })
  for (const t of ['keydown', 'keyup'] as const) i.addEventListener(t, e => { if ((e as KeyboardEvent).key !== 'Escape') e.stopPropagation() })
  let n = -1
  const pinta = () => {
    const d = con(a.id), v = st.l.find(x => x.id === a.id); if (d.sin) { d.sin = 0; guarda(); queueMicrotask(cambio) }
    nota.textContent = !v ? 'Ya no están en su lista de amigos.' : v.on ? '' : `${a.nombre} no está en línea. Lo verá cuando entre.`; i.disabled = !v
    if (n === d.l.length) return; n = d.l.length
    l.replaceChildren(...(n ? d.l.map(x => h('p', { class: x.mio ? 'mio' : '' }, x.m, h('small', {}, new Date(x.h).toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' })))) : [h('p', { class: 'nota' }, 'Todavía no se han escrito. Los mensajes se guardan solo en este navegador.')])); l.scrollTop = 1e6
  }
  const m = modal(a.nombre, l, nota, h('form', { onsubmit: (e: Event) => { e.preventDefault(); if (i.value.trim()) red.envia({ t: 'am-dm', id: a.id, m: i.value }); i.value = '' } }, i, h('button', { class: 'btn chico' }, 'Enviar')))
  m.el.classList.add('plat'); abierta = a.id; vivo(m.el, () => { abierta = a.id; pinta() }); l.scrollTop = 1e6; if (matchMedia('(pointer: fine)').matches) i.focus()
}

// ---------- Invitar
const invitados = new Map<string, number>()
const invita = (id: string) => { sfx.pop(); red.envia({ t: 'am-invita', id }); invitados.set(id + red.sala?.cod, Date.now()); cambio(); setTimeout(cambio, 20500) }
let reto: { id: string, juego: string } | null = null
const reta = (a: AmigoVivo) => { const m = modal(`Jugar con ${a.nombre}`, h('p', { class: 'sub' }, 'Elige el juego. Se abre una sala privada y le llega la invitación.'), h('div', { class: 'reta' }, h('button', { class: 'am-noche', style: '--c:#ffc91f', onclick: () => { m.cierra(); reto = { id: a.id, juego: 'noche' }; red.envia({ t: 'crear', noche: [], publica: false }) } }, h('img', { src: '/arte/noche.webp', alt: '' }), h('b', {}, 'Noche de juegos')), ORDEN.map(j => h('button', { style: `--c:${JUEGOS[j].color}`, onclick: () => { m.cierra(); reto = { id: a.id, juego: j }; red.envia({ t: 'crear', juego: j, publica: false }) } }, h('img', { src: `/arte/${j}.webp`, alt: '' }), h('b', {}, JUEGOS[j].nombre))))) }
red.on('sala', () => { if (reto && (red.sala?.noche ? 'noche' : red.sala?.juego) === reto.juego && red.sala!.estado === 'espera' && red.sala!.host === red.p?.id) { const id = reto.id; reto = null; invita(id) } })
const estado = (a: AmigoVivo) => !a.on ? 'Sin conexión' : a.sala?.noche ? 'En una noche de juegos' : a.sala ? `${a.sala.estado === 'juega' ? 'Jugando' : 'En una sala de'} ${JUEGOS[a.sala.juego]?.nombre ?? ''}` : 'En línea'
const orden = (l: AmigoVivo[]) => [...l].sort((a, b) => +b.on - +a.on || a.nombre.localeCompare(b.nombre))
const comparte = async (url: string, text: string, ok: string) => { if (navigator.share && matchMedia('(pointer: coarse)').matches) navigator.share({ title: 'Zafarrancho', text, url }).catch(() => {}); else try { await navigator.clipboard.writeText(url); aviso(ok) } catch { modal('Copia el enlace', h('input', { value: url, readonly: true, onfocus: (e: Event) => (e.target as HTMLInputElement).select() })) } }
const miEnlace = () => { red.envia({ t: 'am-espera' }); comparte(`${location.origin}/#amigo=${st.enlace}`, 'Agrégame en Zafarrancho', 'Enlace copiado. Quien lo abra queda en tu lista de amigos.') }
const punto = (a: AmigoVivo) => h('span', { class: 'am-av' + (a.on ? ' on' : '') }, avatar(a.avatar, a.marco, 44))

/** Fila de la sala: un toque y la invitación sale. */
export const invitar = (enlace: () => void) => {
  const l = h('div', { class: 'inv-l' }), e = h('section', { class: 'inv' }, h('header', {}, h('h3', {}, 'Invita a tus amigos'), h('button', { class: 'btn chico claro', onclick: enlace }, ico('copiar', 16), 'Copiar enlace')), l)
  return vivo(e, () => {
    const s = red.sala; if (!s) return; const dentro = new Set([...s.jug, ...s.esp].map(j => j.pid)), am = orden(st.l).filter(a => !dentro.has(a.id))
    l.replaceChildren(...(am.length ? am.map(a => { const ya = Date.now() - (invitados.get(a.id + s.cod) ?? 0) < 20e3; return h('div', { class: a.on ? '' : 'off' }, punto(a), h('span', { class: 'crece' }, h('b', {}, a.nombre), h('small', {}, estado(a))), h('button', { class: 'btn chico' + (ya ? ' hecho' : a.on ? '' : ' claro'), disabled: ya, 'aria-label': `Invitar a ${a.nombre}`, onclick: () => { invita(a.id); if (!a.on) aviso(`${a.nombre} verá la invitación si entra en los próximos 10 minutos`) } }, ya ? 'Invitado' : 'Invitar')) })
      : [h('p', { class: 'nota' }, st.l.length ? 'Todos tus amigos ya están aquí.' : 'Todavía no tienes amigos en tu lista. Manda el enlace de la sala, y cuando entren toca «Agregar amigo» en su lugar: la próxima vez los invitas desde aquí.')]))
  })
}
/** Botón para el lugar de alguien en la sala o en los resultados. */
export const agregar = (id: string) => {
  const e = h('span', { class: 'am-mas' })
  return vivo(e, () => { const q = estadoCon(id); e.replaceChildren(...(q === 'nadie' ? [h('button', { onclick: () => { sfx.pop(); red.envia({ t: 'am-pide', id }) } }, 'Agregar amigo')] : q === 'pide' ? [h('button', { onclick: () => red.envia({ t: 'am-si', id }) }, 'Aceptar amistad')] : q === 'pedida' ? [h('small', {}, 'Solicitud enviada')] : q === 'amigo' ? [h('small', {}, 'Tu amigo')] : [])) })
}
const fila = (a: AmigoVivo) => {
  const sin = con(a.id).sin, s = a.sala
  return h('div', { class: 'puesto am' + (a.on ? '' : ' off') }, punto(a), h('span', { class: 'crece' }, h('b', {}, a.nombre), h('small', {}, estado(a))), h('span', { class: 'am-liga' }, insignia(a.trofeos, 32)),
    h('span', { class: 'am-b' }, s?.cod && s.estado === 'espera' && s.hay ? h('button', { class: 'btn chico', onclick: () => red.envia({ t: 'unir', cod: s.cod }) }, 'Entrar') : s?.cod && s.estado === 'juega' ? h('button', { class: 'btn chico claro', onclick: () => red.envia({ t: 'unir', cod: s.cod, ver: true }) }, 'Ver') : h('button', { class: 'btn chico' + (a.on ? '' : ' claro'), onclick: () => reta(a) }, 'Jugar'),
      h('button', { class: 'plano', 'aria-label': `Escribir a ${a.nombre}${sin ? `, ${sin} sin leer` : ''}`, onclick: () => platica(a) }, ico('chat'), sin ? h('i', { class: 'cuenta' }, sin) : null),
      h('button', { class: 'plano', 'aria-label': `Quitar a ${a.nombre}`, onclick: () => { const m = modal(`¿Quitar a ${a.nombre}?`, h('p', { class: 'sub' }, 'Dejan de verse en la lista los dos, y ya no se podrán invitar ni escribir.'), h('div', { class: 'acciones' }, h('button', { class: 'btn', onclick: () => m.cierra() }, 'Conservar'), h('button', { class: 'btn claro', onclick: () => { m.cierra(); delete dms[a.id]; guarda(); red.envia({ t: 'am-quita', id: a.id }) } }, 'Quitar'))) } }, ico('cerrar', 18))))
}
const solicitud = (a: Amigo) => h('div', { class: 'puesto am' }, avatar(a.avatar, a.marco, 44), h('span', { class: 'crece' }, h('b', {}, a.nombre), h('small', {}, `Quiere ser tu amigo. Nivel ${a.nivel}, ${ligaDe(a.trofeos).nombre}`)), h('span', { class: 'am-b' }, h('button', { class: 'btn chico', onclick: () => red.envia({ t: 'am-si', id: a.id }) }, 'Aceptar'), h('button', { class: 'btn chico claro', onclick: () => red.envia({ t: 'am-no', id: a.id }) }, 'Rechazar')))
const agregarPorEnlace = () => { const i = h('input', { placeholder: 'Pega aquí su enlace', 'aria-label': 'Enlace de amistad', autocomplete: 'off' }); return h('form', { class: 'am-pega', onsubmit: (e: Event) => { e.preventDefault(); const k = i.value.split('amigo=').pop()!.trim(); if (k) red.envia({ t: 'am-enlace', k }); i.value = '' } }, i, h('button', { class: 'btn claro' }, 'Agregar')) }
export const vAmigos = () => {
  carga(); const sol = h('div', { class: 'tabla' }), l = h('div', { class: 'tabla' }), t = h('h2', {}), ts = h('h2', {}, 'Solicitudes')
  const e = h('main', { class: 'angosto' }, h('h1', {}, 'Amigos'), h('section', { class: 'am-yo' }, h('div', {}, h('h3', {}, 'Agrega a alguien'), h('p', { class: 'sub' }, 'Mándale tu enlace: al abrirlo quedan como amigos los dos. También puedes agregar a quien esté contigo en una sala.')), h('button', { class: 'btn', onclick: miEnlace }, ico('copiar', 18), 'Mandar mi enlace'), agregarPorEnlace()), ts, sol, t, l)
  return vivo(e, () => {
    ts.hidden = sol.hidden = !st.solic.length; sol.replaceChildren(...st.solic.map(solicitud)); const on = st.l.filter(a => a.on).length; t.textContent = st.l.length ? `Tu lista: ${on} en línea` : 'Tu lista'
    l.replaceChildren(...(st.l.length ? orden(st.l).map(fila) : [h('p', { class: 'nota' }, st.listo ? 'Aquí van a aparecer tus amigos, con quién está en línea y a qué juega.' : 'Cargando tu lista…')]))
  })
}
/** Cuadro de la portada con quién está en línea. */
export const cajaAmigos = (abre: () => void) => {
  const l = h('div', { class: 'lista' }), e = h('section', { class: 'caja' }, h('h3', {}, 'Amigos'), l, h('button', { class: 'btn claro ancho', onclick: abre }, 'Ver todos'))
  return vivo(e, () => { const on = orden(st.l).filter(a => a.on); l.replaceChildren(...(on.length ? on.slice(0, 5).map(a => h('div', { class: 'am-c' }, punto(a), h('span', { class: 'crece' }, h('b', {}, a.nombre), h('small', {}, estado(a))), h('button', { class: 'btn chico', onclick: () => reta(a) }, 'Jugar'))) : [h('p', { class: 'nota' }, st.l.length ? 'Nadie de tu lista está en línea.' : 'Agrega a tus amigos para invitarlos con un toque.')])); e.lastElementChild!.textContent = st.l.length ? 'Ver todos' : 'Agregar amigos' })
}
export const marcaAmigos = () => { const e = h('i', { class: 'cuenta' }); return vivo(e, () => { const n = pendientes(); e.hidden = !n; e.textContent = String(n) }) }
/** Le dice al servidor si hace falta saber quién está en línea: durante una partida no, y así se gasta menos. */
let ve = false
export const mirando = (v: boolean) => { if (v !== ve) { ve = v; red.envia({ t: 'am-ve', ve }) } }

/** Escucha al servidor. `entrar` lleva a una sala; quien la da decide si antes hay que confirmar que se abandona la partida. */
export const arranca = (entrar: (cod: string) => void, verAmigos: () => void) => {
  red.on('amigos', m => { carga(); Object.assign(st, { l: m.l, solic: m.solic, pedidas: m.pedidas, enlace: m.enlace, listo: true }); cambio() })
  red.on('estado', () => { if (red.estado === 'ok' && ve) red.envia({ t: 'am-ve', ve }) })
  red.on('invita', m => { if (red.sala?.cod === m.cod) return; const j = JUEGOS[m.juego as JuegoId]; if (!j) return; sfx.bien(); flota('inv' + m.de.id, m.de, `${m.de.nombre} te invita`, m.noche ? 'a una noche de juegos' : `a jugar ${j.nombre}`, 45e3, x => [h('button', { class: 'btn chico', onclick: () => { x(); entrar(m.cod) } }, 'Entrar'), h('button', { class: 'btn chico claro', onclick: x }, 'Ahora no')]) })
  red.on('amigo', m => {
    if (m.k === 'ya') return aviso(`${m.de.nombre} ya está en tu lista`)
    sfx.bien(); if (m.k === 'nuevo') return aviso(`${m.de.nombre} y tú ya son amigos`)
    flota('sol' + m.de.id, m.de, m.de.nombre, 'quiere ser tu amigo', 20e3, x => [h('button', { class: 'btn chico', onclick: () => { x(); red.envia({ t: 'am-si', id: m.de.id }) } }, 'Aceptar'), h('button', { class: 'btn chico claro', onclick: () => { x(); verAmigos() } }, 'Después')])
  })
  red.on('dm', m => {
    carga(); const d = con(m.con); if (d.l.some(x => x.id === m.id)) return; d.l.push({ id: m.id, m: m.m, h: m.h, mio: m.mio }); d.l.sort((a, b) => a.h - b.h); d.l = d.l.slice(-100)
    const viendo = abierta === m.con && document.querySelector('.fondo.plat'); if (!m.mio && !viendo) { d.sin++; sfx.pop(); flota('dm' + m.con, m.de, m.de.nombre, m.m, 7e3, x => [h('button', { class: 'btn chico', onclick: () => { x(); platica(m.de) } }, 'Responder')]) }
    guarda(); cambio()
  })
}
