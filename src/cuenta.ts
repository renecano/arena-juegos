import './cuenta.css'
import { h, ico, aviso, modal } from './ui'
import { red } from './red'
import { sfx } from './sfx'
import { limpiaUsuario, malaClave, malUsuario, tot } from '../shared/progreso'

/** Cuentas con usuario y contraseña: crear, entrar, recuperar, cambiar la contraseña, salir y borrar. */
type Campo = HTMLInputElement
const campo = (etq: string, a: Record<string, any>, ayuda = '') => { const i = h('input', { autocapitalize: 'none', spellcheck: 'false', ...a }) as Campo; return { i, el: h('label', { class: 'cta-c' }, h('span', {}, etq), i, ayuda ? h('small', {}, ayuda) : null) } }
const usuario = (v = '') => campo('Usuario', { maxlength: '16', autocomplete: 'username', name: 'username', value: v })
const clave = (etq: string, nueva: boolean, ayuda = '') => {
  const c = campo(etq, { type: 'password', maxlength: '100', autocomplete: nueva ? 'new-password' : 'current-password', name: nueva ? 'new-password' : 'password' }, ayuda)
  const b = h('button', { type: 'button', class: 'plano', 'aria-label': 'Mostrar contraseña', onclick: () => { const v = c.i.type === 'password'; c.i.type = v ? 'text' : 'password'; b.setAttribute('aria-label', v ? 'Ocultar contraseña' : 'Mostrar contraseña'); b.classList.toggle('activo', v) } }, ico('ojo', 18))
  const caja = h('span', { class: 'cta-ojo' }); c.i.replaceWith(caja); caja.append(c.i, b); return c
}
let abierto: { cierra: () => void, mal: (m: string) => void } | null = null
const forma = (titulo: string, texto: string, campos: { el: HTMLElement }[], boton: string, manda: () => string | object, pie: Node[] = []) => {
  abierto?.cierra()
  const mal = h('p', { class: 'cta-mal', role: 'alert' }), b = h('button', { class: 'btn ancho' }, boton)
  const m = modal(titulo, texto ? h('p', { class: 'sub' }, texto) : null, h('form', { class: 'cta', onsubmit: (e: Event) => { e.preventDefault(); const r = manda(); if (typeof r === 'string') { mal.textContent = r; return } mal.textContent = ''; b.disabled = true; b.textContent = 'Un momento…'; if (!red.cuenta(r)) falla('Sin conexión. Intenta de nuevo en unos segundos.') } }, campos.map(c => c.el), mal, b), pie.length ? h('div', { class: 'cta-pie' }, pie) : null)
  const falla = (t: string) => { mal.textContent = t; b.disabled = false; b.textContent = boton }
  abierto = { cierra: m.cierra, mal: falla }; m.el.classList.add('de-cta'); if (matchMedia('(pointer: fine)').matches) m.el.querySelector('input')?.focus()
}
const enlace = (t: string, f: () => void) => h('button', { class: 'plano', type: 'button', onclick: f }, t)
/** Lo jugado aquí sin cuenta, que se puede sumar al entrar a una. */
const suelto = () => !!red.p && !red.p.cta && tot(red.p, 'j') > 0

export const crear = () => {
  const u = usuario(), c = clave('Contraseña', true, 'Al menos 8 caracteres')
  forma('Crea tu cuenta', 'Todo lo que llevas en este navegador se queda en tu cuenta: nivel, monedas, personajes, liga y amigos.', [u, c], 'Crear cuenta', () => { const n = limpiaUsuario(u.i.value); return malUsuario(n) || malaClave(c.i.value, n) || { t: 'cta-crea', u: n, c: c.i.value } }, [enlace('Ya tengo cuenta', () => entrar())])
}
export const entrar = (nombre = '') => {
  const u = usuario(nombre), c = clave('Contraseña', false), hay = suelto(), x = h('input', { type: 'checkbox', checked: true })
  const mas = { el: h('label', { class: 'cta-x' }, x, h('span', {}, 'Sumar a mi cuenta lo que llevo jugado en este navegador')) }
  forma('Entra a tu cuenta', '', hay ? [u, c, mas] : [u, c], 'Entrar', () => {
    if (!u.i.value.trim() || !c.i.value) return 'Escribe tu usuario y tu contraseña'
    if (red.p && !red.p.cta && !(hay && x.checked)) red.guardaSuelto(); return { t: 'cta-entra', u: u.i.value, c: c.i.value, junta: hay && x.checked }
  }, [enlace('Olvidé mi contraseña', () => recuperar(u.i.value)), red.p ? enlace('Crear una cuenta', crear) : h('span')])
}
const recuperar = (nombre = '') => {
  const u = usuario(nombre), k = campo('Código de recuperación', { maxlength: '24', autocomplete: 'off', placeholder: 'XXXX-XXXX-XXXX-XXXX' }), c = clave('Contraseña nueva', true, 'Al menos 8 caracteres')
  forma('Recupera tu cuenta', 'Usa el código que te dimos al crear la cuenta. Si todavía tienes la sesión abierta en otro equipo, tu progreso sigue ahí.', [u, k, c], 'Cambiar contraseña y entrar', () => { if (k.i.value.replace(/[^a-z0-9]/gi, '').length !== 16) return 'El código tiene 16 letras y números'; if (red.p && !red.p.cta) red.guardaSuelto(); return malaClave(c.i.value, limpiaUsuario(u.i.value)) || { t: 'cta-recupera', u: u.i.value, k: k.i.value, c: c.i.value } }, [enlace('Volver', () => entrar(u.i.value))])
}
const cambiar = () => { const a = clave('Contraseña actual', false), c = clave('Contraseña nueva', true, 'Al menos 8 caracteres'); forma('Cambia tu contraseña', 'Se cierra la sesión en tus otros equipos y te damos un código de recuperación nuevo.', [a, c], 'Cambiar contraseña', () => malaClave(c.i.value, red.p!.cta!) || { t: 'cta-clave', c0: a.i.value, c: c.i.value }) }
const borrar = () => { const c = clave('Tu contraseña', false); forma('¿Borrar tu cuenta?', 'Se borran para siempre tu nivel, monedas, personajes, rankings y amigos. No hay forma de recuperarlos.', [c], 'Borrar mi cuenta', () => c.i.value ? { t: 'cta-borra', c: c.i.value } : 'Escribe tu contraseña') }
const muestraCodigo = (titulo: string, codigo: string) => {
  const m = modal(titulo, h('p', { class: 'sub' }, 'Guarda este código. Es la única forma de entrar si olvidas tu contraseña, porque no te pedimos correo. No se vuelve a mostrar.'), h('output', { class: 'cta-cod' }, codigo),
    h('div', { class: 'acciones' }, h('button', { class: 'btn', onclick: () => navigator.clipboard.writeText(`Zafarrancho\nUsuario: ${red.p?.cta}\nCódigo de recuperación: ${codigo}`).then(() => aviso('Código copiado'), () => aviso('Cópialo a mano', 'malo')) }, ico('copiar', 18), 'Copiar'), h('button', { class: 'btn claro', onclick: () => m.cierra() }, 'Ya lo guardé')))
}

/** Sección del perfil. */
export const seccion = () => {
  const p = red.p!
  if (p.cta) return h('section', { class: 'cta-s' }, h('h2', {}, 'Tu cuenta'), h('p', { class: 'sub' }, 'Entraste como ', h('b', {}, p.cta), '. Tu progreso se guarda solo y te sigue a cualquier equipo.'), h('div', { class: 'acciones' }, h('button', { class: 'btn claro', onclick: cambiar }, 'Cambiar contraseña'), h('button', { class: 'btn claro', onclick: () => red.sale() }, 'Cerrar sesión'), h('button', { class: 'plano', onclick: borrar }, 'Borrar cuenta')))
  return h('section', { class: 'cta-s' }, h('h2', {}, 'Guarda tu progreso'), h('p', { class: 'sub' }, red.cuentas ? 'Tu progreso solo se abre desde este navegador. Con una cuenta entras desde cualquier equipo y no se pierde. Es gratis y sin correo.' : 'Las cuentas no están disponibles en este momento. Tu progreso está a salvo en este navegador.'), red.cuentas ? h('div', { class: 'acciones' }, h('button', { class: 'btn', onclick: crear }, 'Crear cuenta'), h('button', { class: 'btn claro', onclick: () => entrar() }, 'Ya tengo cuenta')) : null)
}
/** Recordatorio en la portada para quien ya jugó y todavía no tiene cuenta. */
export const cajaCuenta = () => red.cuentas && suelto() ? h('section', { class: 'caja cta-caja' }, h('h3', {}, 'No pierdas tu progreso'), h('p', { class: 'nota' }, 'Crea una cuenta y entra desde cualquier equipo. Gratis y sin correo.'), h('button', { class: 'btn ancho', onclick: crear }, 'Crear cuenta'), enlace('Ya tengo cuenta', () => entrar())) : null

red.on('perfil', m => {
  if (!m.cta) return; abierto?.cierra(); abierto = null; sfx.bien()
  if (m.codigo) muestraCodigo(m.cta === 'creada' ? 'Tu cuenta está lista' : m.cta === 'recuperada' ? 'Ya estás dentro' : 'Contraseña cambiada', m.codigo)
  else aviso(m.sumado ? 'Listo. Sumamos a tu cuenta lo que llevabas aquí.' : `Hola de nuevo, ${red.p!.nombre}`)
})
red.on('cta-mal', m => { sfx.mal(); if (abierto) abierto.mal(m.m); else aviso(m.m, 'malo') })
red.on('quien', m => { if (!m.fuera) return; abierto?.cierra(); abierto = null; aviso(m.fuera === 'borrada' ? 'Tu cuenta se borró' : m.fuera === 'unida' ? 'Ese progreso ya está en tu cuenta. Entra con tu usuario.' : 'La contraseña cambió. Vuelve a entrar.', m.fuera === 'borrada' ? '' : 'malo') })
