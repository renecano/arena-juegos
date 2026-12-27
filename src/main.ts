import '@fontsource/dela-gothic-one/latin-400.css'
import '@fontsource/dela-gothic-one/latin-ext-400.css'
import '@fontsource-variable/bricolage-grotesque/wght.css'
import './style.css'
import { h, ico, avatar, insignia, moneda, aviso, modal, num, confeti } from './ui'
import { red, type SalaPub } from './red'
import { arranca, vAmigos, cajaAmigos, marcaAmigos, invitar, agregar, mirando } from './amigos'
import { NOCHE, cartelNoche, cierraNoche, listaNoche, rondaDe, visteNoche } from './noche'
import { cupoNoche } from '../shared/noche'
import { chat, chatAbre, chatCarga, chatEn, chatLimpia, chatLlega } from './charla'
import { sfx, enMudo, alternaMudo } from './sfx'
import { JUEGOS, ORDEN, CATALOGO, EJERCITOS, PILOTOS, KARTS, AVATARES, MARCOS, REACCIONES, ASPECTOS, RAREZA_ASPECTO, PROPIO, CON_PERSONAJE, CON_PODER, esSuyo, type Aspecto, type JuegoId } from '../shared/catalog'
import { HALLAZGOS, RAREZA, ZONAS } from '../shared/abismo'
import { nivelDe, ligaDe, LIGAS, LOGROS, misionesDe, type Perfil } from '../shared/progreso'
import { METAS_DE, PAGA_META } from '../shared/metas'
import { PODERES } from '../shared/isla'
import { OFICIOS } from '../shared/brasa'
import { CARTA, CARTAS, tieneCarta } from '../shared/cartas'
import { CATEGORIAS } from '../shared/categorias'
import { franja, cajaTemp, vTemporada, cierre, logrado } from './reto'
import { lee, retoDe } from '../shared/reto'
import type { Pantalla, Montar } from './juego'
import type { Probador } from './three/probador'

const app = document.getElementById('app')!
const cargar: Record<JuegoId, () => Promise<{ montar: Montar }>> = { ajedrez: () => import('./games/ajedrez'), carreras: () => import('./games/carreras'), cultura: () => import('./games/cultura'), abismo: () => import('./games/abismo'), bomba: () => import('./games/bomba'), royale: () => import('./games/royale'), tropezon: () => import('./games/tropezon'), golf: () => import('./games/golf'), garabato: () => import('./games/garabato'), brasa: () => import('./games/brasa'), cartas: () => import('./games/cartas') }
const p = () => red.p as Perfil
let vista = 'jugar', limpiezas: (() => void)[] = []
const oye = (t: string, f: (m: any) => void) => limpiezas.push(red.on(t, f))
const limpia = () => { limpiezas.forEach(f => f()); limpiezas = [] }

// ---------- Cabecera
const barra = () => {
  const n = nivelDe(p().xp), l = ligaDe(p().trofeos), T = [['jugar', 'Jugar'], ['amigos', 'Amigos'], ['vivo', 'En vivo'], ['rankings', 'Rankings'], ['coleccion', 'Colección']]
  return h('header', { class: 'barra' },
    h('button', { class: 'logo', onclick: () => ir('jugar') }, 'Zafarrancho'),
    h('nav', {}, T.map(([id, t]) => h('button', { class: vista === id ? 'activo' : '', onclick: () => ir(id) }, t, id === 'amigos' ? marcaAmigos() : null))),
    h('div', { class: 'yo' },
      h('button', { class: 'plano', 'aria-label': 'Sonido', onclick: (e: Event) => { const m = alternaMudo(); (e.currentTarget as HTMLElement).replaceChildren(ico(m ? 'mudo' : 'sonido')) } }, ico(enMudo() ? 'mudo' : 'sonido')),
      h('button', { class: 'saldo', title: 'Monedas', onclick: () => ir('coleccion') }, moneda(), num(p().monedas)),
      h('button', { class: 'chapa', onclick: () => ir('perfil'), title: `${l.etiqueta}, nivel ${n.nivel}` }, insignia(p().trofeos, 38), h('span', { class: 'chapa-t' }, h('b', {}, p().nombre), h('span', { class: 'xp' }, h('i', { style: `width:${n.resto / n.meta * 100}%` })), h('small', {}, `Nivel ${n.nivel}, ${l.etiqueta}`)), avatar(p().avatar, p().marco, 42))))
}
const ir = (v: string) => { if (v !== 'coleccion') { cierraProbador(); viendo = '' } vista = v; sfx.clic(); pinta(); scrollTo(0, 0) }
const pinta = () => {
  if (red.sala) return
  limpia(); if (location.hash) history.replaceState(null, '', location.pathname)
  const V: Record<string, () => HTMLElement> = { jugar: vJugar, amigos: vAmigos, vivo: vVivo, rankings: vRankings, coleccion: vColeccion, perfil: vPerfil, temporada: () => vTemporada(() => aRanking('temporada')) }
  app.className = ''; app.replaceChildren(barra(), V[vista]()); mirando(true); red.envia({ t: 'lobby', ver: vista === 'jugar' || vista === 'vivo' })
}

// ---------- Portada
const crea = (juego: JuegoId, o: object) => red.envia({ t: 'crear', juego, ...o })
const solo = (j: JuegoId) => {
  const pick = (n: number, extra: object = {}) => { m.cierra(); crea(j, { solo: true, ya: true, nivel: n, bots: j === 'ajedrez' || j === 'cartas' ? 1 : j === 'carreras' ? 5 : j === 'royale' ? 15 : j === 'brasa' ? 11 : j === 'tropezon' ? 9 : 3, op: extra }) }
  const op: any = {}
  const m = modal(JUEGOS[j].nombre, h('p', { class: 'sub' }, j === 'ajedrez' || j === 'cartas' ? 'Elige qué tan duro pega tu rival.' : 'Elige el nivel de los bots.'),
    j === 'carreras' ? selector('Pista', ['Azar', 'Valle Real', 'Neón', 'Volcán'].map((t, i) => [i - 1, t]), -1, v => op.pista = v) : null,
    j === 'carreras' ? selector('Vueltas', [1, 2, 3, 5].map(x => [x, String(x)]), 3, v => op.vueltas = v) : null,
    j === 'ajedrez' ? selector('Color', [['', 'Azar'], ['b', 'Blancas'], ['n', 'Negras']], '', v => op.color = v) : null,
    j === 'ajedrez' ? selector('Reloj', [[0, 'Sin reloj'], [5, '5 min'], [10, '10 min']], 0, v => op.min = v) : null,
    j === 'tropezon' ? selector('Rondas', [1, 3, 5].map(x => [x, String(x)]), 3, v => op.n = v) : null,
    j === 'golf' ? selector('Hoyos', [3, 6, 9].map(x => [x, String(x)]), 6, v => op.n = v) : null,
    h('div', { class: 'niveles' }, [['Fácil', 'Para calentar', 1], ['Medio', 'Ya hay que pensarle', 2], ['Difícil', 'Sin piedad', 3]].map(([t, d, n]) => h('button', { class: `nivel n${n}`, onclick: () => pick(n as number, { min: 0, ...op }) }, h('b', {}, t as string), h('small', {}, d as string)))),
    j === 'abismo' ? h('button', { class: 'btn claro ancho', onclick: () => { m.cierra(); crea(j, { solo: true, ya: true, bots: 0, op: { diaria: true } }) } }, p().diaria === p().dia ? 'Repetir la inmersión del día (ya no cuenta)' : 'Inmersión del día: igual para todos, un intento cuenta') : null,
    j === 'cartas' ? h('button', { class: 'btn claro ancho', onclick: () => { m.cierra(); baraja() } }, p().mazo ? 'Cambiar tu baraja' : 'Armar tu propia baraja') : null,
    j === 'abismo' ? h('button', { class: 'btn claro ancho', onclick: () => { m.cierra(); bitacora() } }, `Bitácora: ${p().bit?.length ?? 0} de ${HALLAZGOS.length} hallazgos`) : null,
    ['cultura', 'bomba', 'golf', 'garabato'].includes(j) ? h('button', { class: 'btn claro ancho', onclick: () => { m.cierra(); crea(j, { solo: true, ya: true, bots: 0 }) } }, 'Sin rivales, a romper tu récord') : null)
}
const baraja = () => { sfx.clic(); import('./baraja').then(m => m.armaBaraja()).catch(() => aviso('No se pudo abrir. Revisa tu conexión.')) }
/** Colección de lo que aparece en las inmersiones de Abismo. */
const bitacora = async () => {
  const { retrato } = await import('./games/abismo-arte'), mios = p().bit ?? []
  modal('Bitácora de Abismo', h('p', { class: 'sub' }, 'En cada inmersión aparece un hallazgo por zona. Llega hasta donde esté para anotarlo aquí.'), h('div', { class: 'bitacora' }, ZONAS.map((z, i) => h('section', {}, h('h3', {}, z.nombre, h('small', {}, i ? `desde ${num(z.desde)} m` : 'desde la superficie')), h('div', {}, HALLAZGOS.filter(x => x.zona === i).map(x => { const ok = mios.includes(x.id), R = RAREZA[x.r], c = retrato(x.id); return h('div', { class: ok ? 'ok' : '', style: `--k:${R.c}` }, c, h('b', {}, ok ? x.nombre : 'Sin descubrir'), h('small', {}, ok ? R.n : `${R.n}, ${R.mo} monedas`)) }))))))
}
const selector = (t: string, ops: (readonly [any, string])[] | any[], val: any, f: (v: any) => void, activo = true) => {
  const d = h('div', { class: 'selector' }, h('span', {}, t), h('div', {}, ops.map(([v, x]: any) => h('button', { class: v === val ? 'activo' : '', disabled: !activo, onclick: (e: Event) => { d.querySelectorAll('button').forEach(b => b.classList.remove('activo')); (e.currentTarget as HTMLElement).classList.add('activo'); sfx.clic(); f(v) } }, x)))); return d
}
const NUEVOS: JuegoId[] = ['cartas', 'brasa', 'tropezon', 'golf', 'garabato']
const cartel = (j: JuegoId) => {
  const i = JUEGOS[j], s = p().stats[j]
  return h('article', { class: 'cartel c-' + j, style: `--c:${i.color};--c2:${i.color2}` },
    h('img', { src: `/arte/${j}.webp`, alt: '', loading: j === 'ajedrez' ? 'eager' : 'lazy' }),
    NUEVOS.includes(j) ? h('span', { class: 'nuevo' }, 'Nuevo') : null,
    h('div', { class: 'cartel-t' }, h('h2', {}, i.nombre), h('p', { class: 'lema' }, i.lema), h('p', { class: 'desc' }, i.desc),
      h('div', { class: 'acciones' }, h('button', { class: 'btn', onclick: () => { sfx.clic(); red.envia({ t: 'rapida', juego: j }) } }, 'Jugar en línea'), h('button', { class: 'btn claro', onclick: () => { sfx.clic(); solo(j) } }, 'Solo'), h('button', { class: 'btn claro', onclick: () => { sfx.clic(); crea(j, { publica: false }) } }, 'Con amigos')),
      s?.j ? h('small', { class: 'marca' }, `${s.g} ${s.g === 1 ? 'victoria' : 'victorias'} en ${s.j} ${s.j === 1 ? 'partida' : 'partidas'}`) : null))
}
const misiones = () => h('section', { class: 'caja' }, h('h3', {}, 'Misiones de hoy'), misionesDe(p().dia).map(m => { const v = p().misiones[m.id] ?? 0, ok = v >= m.meta; return h('div', { class: 'mision' + (ok ? ' lista' : '') }, h('span', {}, m.texto), h('span', { class: 'premio' }, ok ? ico('palomita', 18) : [moneda(15), m.monedas]), h('span', { class: 'prog' }, h('i', { style: `width:${v / m.meta * 100}%` }))) }), h('p', { class: 'nota' }, `Racha de ${p().racha} ${p().racha === 1 ? 'día' : 'días'}. Vuelve mañana y el bono crece.`))
const unirse = () => { const i = h('input', { maxlength: '4', placeholder: 'ABCD', 'aria-label': 'Código de sala', autocapitalize: 'characters', autocomplete: 'off', spellcheck: 'false' }); return h('section', { class: 'caja' }, h('h3', {}, 'Entrar con código'), h('form', { class: 'codigo', onsubmit: (e: Event) => { e.preventDefault(); if (i.value.length === 4) red.envia({ t: 'unir', cod: i.value }) } }, i, h('button', { class: 'btn' }, 'Entrar'))) }
const filaSala = (s: any) => h('div', { class: 'fila-sala', style: `--c:${JUEGOS[s.juego as JuegoId].color}` }, h('span', { class: 'pila' }, s.jug.slice(0, 4).map((j: any) => avatar(j.avatar, j.marco, 32))), h('span', { class: 'crece' }, h('b', {}, s.noche ? `${NOCHE.nombre}, ${s.noche.i} de ${s.noche.de}` : JUEGOS[s.juego as JuegoId].nombre), h('small', {}, `${s.jug.map((j: any) => j.nombre).slice(0, 3).join(', ')}${s.n > 3 ? ` y ${s.n - 3} más` : ''}`)),
  s.estado === 'espera' && s.n < s.max ? h('button', { class: 'btn chico', onclick: () => red.envia({ t: 'unir', cod: s.cod }) }, 'Entrar') : h('button', { class: 'btn chico claro', onclick: () => red.envia({ t: 'unir', cod: s.cod, ver: true }) }, ico('ojo', 16), 'Ver'))
const listaVivo = (corta: boolean) => {
  const c = h('div', { class: 'lista' }, h('p', { class: 'nota' }, 'Buscando partidas…')), t = h('small', {})
  oye('lobby', m => { t.textContent = `${m.on} ${m.on === 1 ? 'persona conectada' : 'personas conectadas'}`; const l = [...m.l].sort((a: any, b: any) => (a.estado === 'espera' ? 0 : 1) - (b.estado === 'espera' ? 0 : 1)); c.replaceChildren(...(l.length ? l.slice(0, corta ? 5 : 50).map(filaSala) : [h('p', { class: 'nota' }, 'No hay salas públicas abiertas ahora. Toca «Jugar en línea» en cualquier juego y abre la primera.')])) })
  return { c, t }
}
/** Abre Rankings en una pestaña. */
let pestana = 'liga'
const aRanking = (k: string) => { pestana = k; ir('rankings') }
const vJugar = () => { const v = listaVivo(true); return h('main', { class: 'portada' }, franja(oye, () => aRanking('reto')), h('div', { class: 'carteles' }, cartelNoche(), ORDEN.map(cartel)), h('aside', {}, cajaTemp(() => ir('temporada')), cajaAmigos(() => ir('amigos')), misiones(), unirse(), h('section', { class: 'caja' }, h('h3', {}, 'En vivo'), v.t, v.c))) }
const vVivo = () => { const v = listaVivo(false); return h('main', { class: 'angosto' }, h('h1', {}, 'En vivo'), h('p', { class: 'sub' }, 'Entra a una sala abierta o mira una partida en curso. Como público puedes mandar reacciones y escribir en el chat.'), v.t, v.c) }

// ---------- Rankings
const vRankings = () => {
  let k = pestana; pestana = 'liga'; const c = h('div', { class: 'tabla' }), nota = h('p', { class: 'nota' })
  const T: [string, string, string][] = [['liga', 'Liga', 'Trofeos'], ['reto', 'Reto de hoy', JUEGOS[retoDe().juego].nombre], ['temporada', 'Temporada', 'Puntos'], ['semana', 'Semana', 'Puntos'], ['dia', 'Inmersión de hoy', 'Metros'], ...ORDEN.map(j => [j, JUEGOS[j].nombre, 'Victorias'] as [string, string, string])]
  const tabs = h('div', { class: 'pestanas' }, T.map(([id, t]) => h('button', { class: id === k ? 'activo' : '', onclick: (e: Event) => { k = id; tabs.querySelectorAll('button').forEach(b => b.classList.remove('activo')); (e.currentTarget as HTMLElement).classList.add('activo'); red.envia({ t: 'rank', k }) } }, t)))
  oye('rank', m => {
    if (m.k !== k) return; const u = T.find(t => t[0] === k)![2]
    c.replaceChildren(...(m.l.length ? m.l.map((x: any, i: number) => h('div', { class: 'puesto' + (x.id === p().id ? ' yo' : '') + (i < 3 ? ' top t' + (i + 1) : '') }, h('span', { class: 'lugar' }, i + 1), avatar(x.avatar, x.marco, 40), h('span', { class: 'crece' }, h('b', {}, x.nombre), h('small', {}, `Nivel ${x.nivel}, ${ligaDe(x.trofeos).etiqueta}`)), insignia(x.trofeos, 34), h('span', { class: 'valor' }, h('b', {}, k === 'reto' ? lee(retoDe().juego, x.v) : num(x.v)), h('small', {}, u)))) : [h('p', { class: 'nota' }, 'Todavía no hay nadie aquí. Una partida y el primer lugar es tuyo.')]))
    nota.textContent = m.yo && m.yo > 50 ? `Tu lugar: ${m.yo}` : m.fijo ? '' : 'El ranking se reinicia cuando el servidor descansa. Tu nivel, monedas y liga no se pierden.'
  })
  red.envia({ t: 'rank', k })
  return h('main', { class: 'angosto' }, h('h1', {}, 'Rankings'), tabs, c, nota, h('section', { class: 'escalera' }, LIGAS.map(l => h('div', { class: ligaDe(p().trofeos).id === l.id ? 'activo' : '' }, insignia(l.desde, 56, l.id), h('b', {}, l.nombre), h('small', {}, `${num(l.desde)}+`)))), h('p', { class: 'nota' }, 'Contra bots puedes subir hasta Oro I. Para llegar a Platino y Diamante tienes que ganarle a personas.'), h('br', {}), h('button', { class: 'btn claro', onclick: () => ir('temporada') }, 'Premios de la temporada'))
}

// ---------- Colección
let prob: Promise<Probador> | null = null, viendo = ''
const cierraProbador = () => { prob?.then(x => x.quita()).catch(() => {}); prob = null }
const miPiloto = () => PILOTOS.find(x => x.id === p().equipo.piloto) ?? PILOTOS[0]
/** Imagen de cómo se ve alguien: su aspecto o, si no trae, el de su piloto. */
const retrato = (eq: { piloto: string, aspecto?: string }) => ASPECTOS.some(a => a.id === eq.aspecto) ? `/arte/as_${eq.aspecto!.slice(2)}.webp` : `/arte/pie_${eq.piloto}.webp`
/** Personajes: escenario 3D a un lado y todos los aspectos al otro. Tocar uno lo prueba; ponérselo o comprarlo es aparte. */
const vestidor = (nv: number) => {
  const puesto = p().equipo.aspecto ?? PROPIO; if (!viendo) viendo = puesto
  const esc = h('div', { class: 'ves-3d' }, h('span', { class: 'nota' }, 'Vistiendo al personaje')), info = h('div', { class: 'ves-i' }), pil = miPiloto()
  const boton = (a: Aspecto | null, id: string) => {
    if (id === puesto) return h('button', { class: 'btn hecho', disabled: true }, 'En uso')
    if (!a || esSuyo(p(), id)) return h('button', { class: 'btn', onclick: () => { sfx.pop(); red.envia({ t: 'equipar', id }) } }, 'Usar')
    if (a.logro) { const l = LOGROS.find(x => x.id === a.logro)!; return h('div', { class: 'ves-l' }, ico('trofeo', 22), h('span', {}, h('b', {}, `Se gana con el logro «${l.nombre}»`), l.desc)) }
    return nv < a.nivel ? h('button', { class: 'btn', disabled: true }, ico('candado', 17), `Se abre en el nivel ${a.nivel}`) : h('button', { class: 'btn', onclick: () => red.envia({ t: 'comprar', id }) }, moneda(18), `Comprar por ${num(a.precio)}`)
  }
  const cartas = [null, ...ASPECTOS].map(a => {
    const id = a?.id ?? PROPIO, R = RAREZA_ASPECTO[a?.rareza ?? 0], mio = !a || esSuyo(p(), id)
    return h('button', { class: 'ves-c' + (id === puesto ? ' puesta' : '') + (mio ? '' : ' ajena'), 'data-id': id, style: `--k:${a ? a.color : pil.color};--r:${R.c}`, 'aria-label': `Ver ${a?.nombre ?? 'Original'}`, onclick: () => { sfx.clic(); viendo = id; muestra(true) } }, h('img', { src: a ? retrato({ piloto: '', aspecto: id }) : retrato({ piloto: pil.id }), alt: '', loading: 'lazy' }), h('b', {}, a?.nombre ?? 'Original'), h('small', {}, id === puesto ? 'En uso' : mio ? 'Tuyo' : a!.logro ? [ico('trofeo', 13), 'Logro'] : nv < a!.nivel ? [ico('candado', 13), `Nivel ${a!.nivel}`] : [moneda(13), num(a!.precio)]))
  })
  const muestra = (festeja = false) => {
    const a = ASPECTOS.find(x => x.id === viendo) ?? null, R = RAREZA_ASPECTO[a?.rareza ?? 0]; for (const c of cartas) c.classList.toggle('activo', c.dataset.id === (a?.id ?? PROPIO))
    esc.style.setProperty('--k', a?.color ?? pil.color); info.replaceChildren(h('div', {}, a ? h('span', { class: 'ves-r', style: `--r:${R.c}` }, R.n) : null, h('h3', {}, a?.nombre ?? 'Original'), h('p', {}, a?.desc ?? `Como es tu piloto, ${pil.nombre}`)), boton(a, a?.id ?? PROPIO))
    prob?.then(x => x.pon(a ? { ...pil, color: a.color } : pil, a?.id, festeja)).catch(() => {})
  }
  prob ??= import('./three/probador').then(m => m.crearProbador()); prob.then(x => { if (esc.isConnected) esc.replaceChildren(x.el) }).catch(() => { prob = null; esc.replaceChildren(h('span', { class: 'nota' }, 'Tu navegador no pudo abrir la vista 3D')) })
  muestra(); return h('section', { class: 'vestidor' }, h('h2', {}, 'Personajes'), h('p', { class: 'sub' }, 'Cambian cómo te ves en Isla Brava, Última Brasa, Tropezón, Sartenazo y Rueda Suelta. El poder lo sigue poniendo tu piloto. Toca uno para verlo.'), h('div', { class: 'ves' }, h('div', { class: 'ves-e' }, esc, info), h('div', { class: 'ves-g' }, cartas)))
}
const vColeccion = () => {
  const nv = nivelDe(p().xp).nivel, eq = new Set([p().avatar, p().marco, ...Object.values(p().equipo), p().equipo.aspecto ?? PROPIO])
  const carta = (i: { id: string, nombre: string, precio: number, nivel: number, temporada?: string }, muestra: Node, desc?: string, usable = true) => {
    const mio = esSuyo(p(), i.id), puesto = eq.has(i.id), falta = nv < i.nivel
    return h('div', { class: 'carta' + (puesto ? ' puesta' : '') + (mio ? '' : ' ajena') }, h('div', { class: 'muestra' }, muestra), h('b', {}, i.nombre), desc ? h('small', {}, desc) : null,
      mio ? (usable ? h('button', { class: 'btn chico ' + (puesto ? 'hecho' : 'claro'), disabled: puesto, onclick: () => { sfx.pop(); red.envia({ t: 'equipar', id: i.id }) } }, puesto ? 'En uso' : 'Usar') : h('span', { class: 'nota' }, 'Tuya'))
        : i.temporada ? h('small', { class: 'nota' }, i.temporada) : h('button', { class: 'btn chico', disabled: falta, onclick: () => red.envia({ t: 'comprar', id: i.id }) }, falta ? [ico('candado', 15), `Nivel ${i.nivel}`] : [moneda(16), num(i.precio)]))
  }
  const hexa = (n: number) => '#' + n.toString(16).padStart(6, '0')
  oye('perfil', () => { const y = scrollY; pinta(); scrollTo(0, y) })
  return h('main', { class: 'ancha' }, h('h1', {}, 'Colección'), h('p', { class: 'sub' }, 'Todo se consigue jugando. Subir de nivel abre piezas nuevas y las monedas las hacen tuyas.'),
    vestidor(nv),
    h('h2', {}, 'Cartas de Baraja Viva'), h('p', { class: 'sub' }, `Tienes ${CARTAS.filter(c => tieneCarta(p().cartas, c.id)).length} de ${CARTAS.length}. Cada duelo que ganas te regala una que te falte.`), h('button', { class: 'btn', onclick: baraja }, 'Ver cartas y armar tu baraja'),
    h('h2', {}, 'Ejércitos de Campo de Reyes'), h('div', { class: 'cartas grandes' }, EJERCITOS.map(e => carta(e, h('img', { src: `/arte/ej_${e.id}.webp`, alt: '', loading: 'lazy', style: `background:linear-gradient(${hexa(e.tela)},#0a1518)` }), e.desc))),
    h('h2', {}, 'Pilotos de Rueda Suelta'), h('div', { class: 'cartas grandes' }, PILOTOS.map(x => carta(x, h('img', { src: `/arte/pi_${x.id}.webp`, alt: '', loading: 'lazy', style: `background:linear-gradient(${x.color},#0a1518)` }), `${x.poder}: ${x.desc}`))),
    h('h2', {}, 'Pintura del kart'), h('div', { class: 'cartas' }, KARTS.map(x => carta(x, h('span', { class: 'pintura', style: `--c:${x.valor}` })))),
    h('h2', {}, 'Avatares'), h('div', { class: 'cartas' }, AVATARES.map(x => carta(x, avatar(x.id, p().marco, 64)))),
    h('h2', {}, 'Marcos'), h('div', { class: 'cartas' }, MARCOS.map(x => carta(x, avatar(p().avatar, x.id, 64)))),
    h('h2', {}, 'Reacciones'), h('div', { class: 'cartas' }, REACCIONES.map(x => carta(x, h('span', { class: 'emo' }, x.valor), undefined, false))))
}

// ---------- Perfil
const vPerfil = () => {
  const q = p(), n = nivelDe(q.xp), l = ligaDe(q.trofeos), i = h('input', { value: q.nombre, maxlength: '16', 'aria-label': 'Tu nombre' })
  oye('perfil', () => pinta())
  return h('main', { class: 'angosto' },
    h('section', { class: 'ficha' }, avatar(q.avatar, q.marco, 96), h('form', { onsubmit: (e: Event) => { e.preventDefault(); red.envia({ t: 'nombre', n: i.value }); aviso('Nombre guardado') } }, i, h('button', { class: 'btn chico claro' }, 'Guardar')), h('div', { class: 'xp grande' }, h('i', { style: `width:${n.resto / n.meta * 100}%` })), h('small', {}, `Nivel ${n.nivel}: ${num(n.resto)} de ${num(n.meta)} de experiencia`)),
    h('section', { class: 'liga-g', style: `--c:${l.c1};--c2:${l.c2}` }, insignia(q.trofeos, 120), h('div', {}, h('h2', {}, l.etiqueta), h('p', {}, `${num(q.trofeos)} trofeos`), l.sig ? [h('div', { class: 'xp grande' }, h('i', { style: `width:${l.avance * 100}%` })), h('small', {}, `Faltan ${num(l.sig.desde - q.trofeos)} para ${l.sig.nombre}`)] : h('small', {}, 'No hay nada más arriba.'))),
    h('h2', {}, 'Tus números'), h('div', { class: 'numeros' }, ORDEN.map(j => { const s = q.stats[j]; return h('div', { style: `--c:${JUEGOS[j].color}` }, h('b', {}, JUEGOS[j].nombre), h('span', {}, `${s?.g ?? 0} / ${s?.j ?? 0}`), h('small', {}, 'ganadas / jugadas'), s?.mejor ? h('small', {}, `Récord: ${num(s.mejor)}${j === 'abismo' ? ' m' : ''}`) : null) })),
    h('h2', {}, 'Logros'), h('div', { class: 'logros' }, LOGROS.map(x => h('div', { class: q.logros.includes(x.id) ? 'hecho' : '' }, ico(q.logros.includes(x.id) ? 'trofeo' : 'candado', 24), h('span', { class: 'crece' }, h('b', {}, x.nombre), h('small', {}, x.desc)), h('span', { class: 'premio' }, moneda(15), x.monedas)))),
    h('h2', {}, 'Llevar mi cuenta a otro dispositivo'), h('p', { class: 'sub' }, 'Tu progreso vive en este navegador. Copia tu llave y pégala en el otro para seguir donde ibas. No la compartas: quien la tenga entra como tú.'),
    h('div', { class: 'acciones' }, h('button', { class: 'btn claro', onclick: () => navigator.clipboard.writeText(localStorage.getItem('ficha') ?? '').then(() => aviso('Llave copiada')) }, 'Copiar mi llave'), h('button', { class: 'btn claro', onclick: () => { const t = h('textarea', { rows: '4', 'aria-label': 'Llave' }); modal('Usar otra llave', h('p', { class: 'sub' }, 'Reemplaza la cuenta de este navegador. Copia antes tu llave actual si la quieres conservar.'), t, h('button', { class: 'btn ancho', onclick: () => { if (t.value.trim().split('.').length === 2) { localStorage.setItem('ficha', t.value.trim()); location.reload() } else aviso('Esa llave no está completa', 'malo') } }, 'Entrar con esta llave')) } }, 'Tengo una llave')))
}

// ---------- Sala
let pant: Pantalla | null = null, montando = 0, pendientes: any[] = [], capa: HTMLElement, modoJuego = false
const quitaJuego = () => { montando++; pant?.destruye(); pant = null; pendientes = []; modoJuego = false }
const salir = (luego?: () => void) => {
  const s = red.sala, juego = s?.estado === 'juega' && s.jug.some(j => j.pid === p().id) && s.jug.filter(j => !j.bot).length > 1
  const enNoche = !!s?.noche && !s.noche.fin && s.estado !== 'espera' && s.jug.some(j => j.pid === p().id) && s.jug.filter(j => !j.bot).length > 1
  const ya = () => { red.salir(); quitaJuego(); cierraNoche(); chatLimpia(); pinta(); luego?.() }
  if (!juego && !enNoche) return ya()
  const m = modal(enNoche ? '¿Dejar la noche de juegos?' : '¿Abandonar la partida?', h('p', { class: 'sub' }, (juego ? 'Hay más gente jugando. Si te vas ahora cuenta como derrota y puedes perder trofeos.' : 'Tu grupo sigue jugando.') + (enNoche ? ` Tus puntos de la noche se guardan: puedes volver con el código ${s!.cod}.` : '')), h('div', { class: 'acciones' }, h('button', { class: 'btn', onclick: () => m.cierra() }, 'Seguir jugando'), h('button', { class: 'btn claro', onclick: () => { m.cierra(); ya() } }, 'Abandonar')))
}
const comun = () => {
  const s = red.sala!, mias = REACCIONES.filter(r => esSuyo(p(), r.id)), panel = h('div', { class: 'emos', hidden: true }, mias.map(r => h('button', { 'aria-label': r.nombre, onclick: () => { red.envia({ t: 'reac', e: r.id }) } }, r.valor)))
  const punto = h('i', { class: 'punto', hidden: true }), hueco = h('div', { class: 'hueco' })
  const abre = () => { if (!hueco.contains(chat)) chatEn(hueco, false); chat.hidden = !chat.hidden; panel.hidden = true; punto.hidden = true; if (!chat.hidden) chatAbre() }
  const publico = h('span', { class: 'mirando' }, ico('ojo', 16), s.esp.length)
  const lis = h('div', { class: 'metas-l', hidden: true }), bot = h('button', { class: 'plano metas-b', hidden: true, 'aria-label': 'Tus metas', onclick: () => { clearTimeout(tMet); lis.hidden = !lis.hidden } }, ico('trofeo', 18), h('b', {}, '0/3'))
  return { punto, publico, hueco, abre, met: { bot, lis }, el: h('div', { class: 'herr' }, h('button', { class: 'plano', 'aria-label': 'Salir', onclick: () => salir() }, ico('volver')), h('button', { class: 'plano', 'aria-label': 'Sonido', onclick: (e: Event) => (e.currentTarget as HTMLElement).replaceChildren(ico(alternaMudo() ? 'mudo' : 'sonido')) }, ico(enMudo() ? 'mudo' : 'sonido')), publico, bot, lis, h('span', { class: 'der' }, h('button', { class: 'plano', 'aria-label': 'Reacciones', onclick: () => { panel.hidden = !panel.hidden; if (hueco.contains(chat)) chat.hidden = true } }, ico('cara')), h('button', { class: 'plano ch-b', 'aria-label': 'Chat', onclick: abre }, ico('chat'), punto)), panel, hueco) }
}
/** Metas de la partida en curso: un botón arriba con el avance y una lista que se abre sola al empezar. */
let metas: { ids: string[], c: Record<string, number> } | null = null, tMet = 0
const pintaMetas = (abre = false) => {
  const j = red.sala?.juego as JuegoId, l = (METAS_DE[j] ?? []).filter(m => metas?.ids.includes(m.id)); if (!C || !metas || !l.length) return
  const { bot, lis } = C.met, listo = (m: typeof l[0]) => (metas!.c[m.k] ?? 0) >= m.n; bot.hidden = false; bot.lastElementChild!.textContent = `${l.filter(listo).length}/${l.length}`
  lis.replaceChildren(h('b', {}, 'Tus metas'), ...l.map(m => { const a = Math.min(m.n, Math.floor(metas!.c[m.k] ?? 0)); return h('div', { class: a >= m.n ? 'ok' : '' }, h('i', { style: `width:${a / m.n * 100}%` }), h('span', {}, m.txt), h('small', {}, m.n > 1 && a < m.n ? `${num(a)}/${num(m.n)}` : ''), h('em', {}, moneda(15), PAGA_META[m.nivel])) }))
  if (abre) { lis.hidden = false; clearTimeout(tMet); tMet = window.setTimeout(() => lis.hidden = true, 5500) }
}
red.on('metas', m => {
  const antes = metas; metas = { ids: m.ids, c: m.c }; const nueva = !antes || antes.ids !== m.ids && antes.ids.join() !== m.ids.join() || !Object.keys(m.c).length
  if (!nueva) for (const x of METAS_DE[red.sala?.juego as JuegoId] ?? []) if (m.ids.includes(x.id) && (m.c[x.k] ?? 0) >= x.n && (antes!.c[x.k] ?? 0) < x.n && modoJuego) { sfx.moneda(); const e = h('div', { class: 'metok', role: 'status' }, moneda(30), h('span', {}, h('b', {}, 'Meta cumplida'), `${x.txt}, +${PAGA_META[x.nivel]} monedas`)); document.querySelector('.metok')?.remove(); app.append(e); setTimeout(() => e.remove(), 3600) }
  pintaMetas(nueva)
})
let C: ReturnType<typeof comun> | null = null
const opciones = (s: SalaPub) => {
  const soy = s.host === p().id, op = (o: object) => red.envia({ t: 'op', op: o }), r: Node[] = []
  if (s.juego === 'ajedrez') r.push(selector('Reloj', [[0, 'Sin reloj'], [3, '3 min'], [5, '5 min'], [10, '10 min'], [15, '15 min']], s.op.min ?? 10, v => op({ min: v }), soy))
  if (s.juego === 'royale' || s.juego === 'brasa') r.push(selector('Rellenar con bots', [[0, 'No'], [1, 'Fáciles'], [2, 'Medios'], [3, 'Difíciles']], s.op.rel ?? 2, v => op({ rel: v }), soy))
  if (s.juego === 'carreras') r.push(selector('Pista', [[-1, 'Azar'], [0, 'Valle Real'], [1, 'Neón'], [2, 'Volcán']], s.op.pista ?? -1, v => op({ pista: v }), soy), selector('Vueltas', [1, 2, 3, 5].map(x => [x, String(x)]), s.op.vueltas ?? 3, v => op({ vueltas: v }), soy))
  if (s.juego === 'tropezon') r.push(selector('Rondas', [1, 3, 5].map(x => [x, String(x)]), s.op.n ?? 3, v => op({ n: v }), soy))
  if (s.juego === 'cartas' && s.jug.some(j => j.pid === p().id)) r.push(h('button', { class: 'btn claro', onclick: baraja }, p().mazo ? 'Cambiar tu baraja' : 'Armar tu propia baraja'))
  if (s.juego === 'golf') r.push(selector('Hoyos', [3, 6, 9].map(x => [x, String(x)]), s.op.n ?? 6, v => op({ n: v }), soy))
  if (s.juego === 'garabato') r.push(selector('Vueltas', [1, 2, 3].map(x => [x, String(x)]), s.op.n ?? 2, v => op({ n: v }), soy), selector('Tiempo para dibujar', [45, 60, 80].map(x => [x, x + ' s']), s.op.seg ?? 60, v => op({ seg: v }), soy))
  if (s.juego === 'cultura') { const el = new Set<string>(s.op.cats ?? []); r.push(selector('Preguntas', [7, 10, 15].map(x => [x, String(x)]), s.op.n ?? 10, v => op({ n: v }), soy), h('div', { class: 'temas' }, h('span', {}, 'Temas'), h('div', {}, Object.entries(CATEGORIAS).map(([k, [t, c]]) => h('button', { style: `--c:${c}`, disabled: !soy, class: !el.size || el.has(k) ? 'activo' : '', onclick: () => { if (!el.size) el.add(k); else if (el.has(k)) el.delete(k); else el.add(k); op({ cats: [...el] }) } }, t))), h('small', {}, el.size ? `${el.size} elegidos` : 'Todos los temas. Toca uno para jugar solo con ese.'))) }
  return r
}
const vSala = () => {
  const s = red.sala!, no = s.noche, i = no ? { ...NOCHE, min: 2, max: cupoNoche(no.juegos) } : JUEGOS[s.juego as JuegoId], figs = no ? no.juegos.some(j => CON_PERSONAJE.includes(j)) : CON_PERSONAJE.includes(s.juego as JuegoId), yo = s.jug.find(j => j.pid === p().id), soy = s.host === p().id, url = `${location.origin}/#${s.cod}`
  const falta = Math.max(0, i.min - s.jug.length)
  const enlace = async () => { const d = { title: 'Zafarrancho', text: no ? 'Te invito a una noche de juegos' : `Te reto a ${i.nombre}`, url }; if (navigator.share && matchMedia('(pointer: coarse)').matches) navigator.share(d).catch(() => {}); else { await navigator.clipboard.writeText(url).catch(() => {}); aviso('Enlace copiado. Mándalo a quien quieras retar.') } }
  const platica = h('section', { class: 'platica' }, h('h3', {}, 'Chat de la sala'))
  C = comun(); chatEn(platica, true); mirando(true)
  return h('div', { class: 'sala', style: `--c:${i.color};--c2:${i.color2}` }, h('img', { class: 'fondo-s', src: `/arte/${no ? 'noche' : s.juego}.webp`, alt: '' }), C.el,
    h('div', { class: 'sala-c' }, h('header', {}, h('h1', {}, i.nombre), h('p', {}, i.desc)),
      h('div', { class: 'invita' }, h('span', { class: 'cod' }, s.cod), soy && !s.solo ? h('button', { class: 'btn claro', onclick: () => red.envia({ t: 'op', op: {}, publica: !s.publica }) }, s.publica ? 'Pública: cualquiera entra' : 'Privada: solo con enlace') : h('span', { class: 'nota' }, s.publica ? 'Sala pública' : 'Sala privada')),
      s.solo ? null : h('div', { class: 'junto' }, invitar(enlace), platica),
      h('div', { class: 'asientos' }, s.jug.map(j => h('div', { class: 'asiento' + (j.listo || j.bot ? ' listo' : '') + (j.ok ? '' : ' lejos') }, avatar(j.avatar, j.marco, 56), h('b', {}, j.nombre), h('small', {}, j.bot ? ['', 'Bot fácil', 'Bot medio', 'Bot difícil'][j.bot] : `Nivel ${j.nivel}, ${ligaDe(j.trofeos).nombre}`), figs ? [h('small', { class: 'tag' }, ASPECTOS.find(x => x.id === j.eq.aspecto)?.nombre ?? PILOTOS.find(x => x.id === j.eq.piloto)?.nombre), h('img', { class: 'quien', src: retrato(j.eq), alt: '' })] : !no && s.juego === 'ajedrez' ? h('small', { class: 'tag' }, EJERCITOS.find(x => x.id === j.eq.ejercito)?.nombre) : null, j.pid === s.host ? h('span', { class: 'anf' }, 'Anfitrión') : null, j.bot || j.pid === p().id ? null : agregar(j.pid),
        soy && j.bot ? h('span', { class: 'ctl' }, h('button', { onclick: () => red.envia({ t: 'bot', sube: j.pid }) }, 'Nivel'), h('button', { onclick: () => red.envia({ t: 'bot', quita: j.pid }) }, 'Quitar')) : soy && j.pid !== p().id ? h('span', { class: 'ctl' }, h('button', { onclick: () => red.envia({ t: 'saca', pid: j.pid }) }, 'Sacar')) : null)),
        soy && s.jug.length < i.max ? h('button', { class: 'asiento vacio', onclick: () => { sfx.pop(); red.envia({ t: 'bot', nivel: 2 }) } }, ico('mas', 30), 'Añadir bot') : null),
      no ? listaNoche(s) : null,
      yo && (figs || (!no && s.juego === 'ajedrez')) ? elegir(no ? no.juegos.find(j => CON_PODER.includes(j)) ?? 'golf' : s.juego as JuegoId) : null,
      no ? null : h('div', { class: 'opciones' }, opciones(s)),
      h('div', { class: 'acciones centro' }, soy && yo ? h('button', { class: 'btn enorme', disabled: falta > 0, onclick: () => red.envia({ t: 'iniciar' }) }, falta ? `Falta ${falta} por entrar` : no ? 'Empezar la noche' : 'Empezar') : yo ? h('button', { class: 'btn enorme' + (yo.listo ? ' hecho' : ''), onclick: () => { sfx.clic(); red.envia({ t: 'listo' }) } }, yo.listo ? 'Listo, esperando' : 'Estoy listo') : h('button', { class: 'btn enorme', onclick: () => red.envia({ t: 'sentar' }) }, 'Sentarme a jugar'))))
}
const elegir = (juego: JuegoId) => {
  const fila = (t: string, l: { id: string, nombre: string, img: string, sub?: string, ayuda?: string }[], act: string) => h('section', { class: 'elige' }, h('h3', {}, t), h('div', { class: 'elegir' }, l.map(x => h('button', { class: x.id === act ? 'activo' : '', title: x.ayuda, onclick: () => { sfx.pop(); red.envia({ t: 'equipar', id: x.id }) } }, h('img', { src: x.img, alt: '' }), h('b', {}, x.nombre), x.sub ? h('small', {}, x.sub) : null))))
  if (juego === 'ajedrez') return fila('Tu ejército', EJERCITOS.filter(x => esSuyo(p(), x.id)).map(x => ({ ...x, img: `/arte/ej_${x.id}.webp` })), p().equipo.ejercito)
  const poder = CON_PODER.includes(juego), pil = fila(poder ? 'Tu piloto y su poder' : 'Tu piloto', PILOTOS.filter(x => esSuyo(p(), x.id)).map(x => ({ id: x.id, nombre: x.nombre, img: `/arte/pi_${x.id}.webp`, sub: poder ? juego === 'brasa' ? OFICIOS[x.poder]?.n : x.poder : undefined, ayuda: poder ? juego === 'royale' ? PODERES[x.poder]?.desc : juego === 'brasa' ? OFICIOS[x.poder]?.desc : x.desc : undefined })), p().equipo.piloto)
  const asp = p().equipo.aspecto ?? PROPIO
  return h('div', { class: 'eliges' }, fila('Cómo te ves', [{ id: PROPIO, nombre: 'Original', img: `/arte/pie_${p().equipo.piloto}.webp` }, ...ASPECTOS.filter(x => esSuyo(p(), x.id)).map(x => ({ id: x.id, nombre: x.nombre, img: `/arte/as_${x.id.slice(2)}.webp` }))], ASPECTOS.some(x => x.id === asp) ? asp : PROPIO), pil)
}
/** Juego que está montado: en una noche la sala cambia de juego un instante antes de montarse el nuevo. */
let puesto: JuegoId | '' = ''
const abreJuego = async (v: any) => {
  quitaJuego(); limpia(); cierraProbador(); modoJuego = true; const s = red.sala!, j = puesto = s.juego as JuegoId, yo = ++montando
  app.className = 'en-juego'; const el = h('div', { class: 'lienzo j-' + j }); C = comun(); chatEn(C.hueco, false); mirando(false); capa = h('div', { class: 'flotan' })
  const carga = h('div', { class: 'cargando', style: `--c:${JUEGOS[j].color}` }, h('b', {}, JUEGOS[j].nombre), h('span', {}, s.noche ? rondaDe(s) : 'Preparando la partida'))
  app.replaceChildren(el, C.el, capa, carga); pintaMetas(true)
  try {
    let m; try { m = await cargar[j]() } catch (e) {
      // Se publicó una versión nueva con esta pestaña abierta: los archivos viejos ya no existen. Se recarga una vez y se vuelve a la misma sala
      if (Date.now() - +(sessionStorage.getItem('recarga') ?? 0) < 20e3) throw e
      sessionStorage.setItem('recarga', String(Date.now())); carga.replaceChildren(h('b', {}, JUEGOS[j].nombre), h('span', {}, 'Hay una versión nueva, actualizando')); location.reload(); return
    }
    if (yo !== montando) return
    const pn = await m.montar({ el, yo: p().id, juega: () => !!red.sala?.jug.some(x => x.pid === p().id), sala: () => red.sala!, envia: x => red.envia({ t: 'g', d: x }) })
    if (yo !== montando) { pn.destruye(); return }
    pant = pn; pn.sync(v, true); for (const x of pendientes.splice(0)) x.t === 'juego' ? pn.sync(x.v, false) : pn.msg(x.d)
    carga.remove()
  } catch (e) { console.error(e); if (yo === montando) carga.replaceChildren(h('b', {}, 'No se pudo cargar el juego'), h('span', {}, 'Puede ser la conexión o que tu navegador no tenga gráficos 3D activos.'), h('button', { class: 'btn', onclick: () => location.reload() }, 'Reintentar')) }
}
/** La carta que se lleva quien gana un duelo de Baraja Viva. */
const ganada = (id: string) => { const e = h('div', { class: 'ab-gana' }); import('./baraja').then(m => e.append(m.naipeDe(id, 200), h('p', {}, h('b', {}, 'Carta nueva'), h('br', {}), `Ya tienes ${CARTAS.filter(c => tieneCarta(p().cartas, c.id)).length} de ${CARTAS.length}`))).catch(() => e.append(h('p', {}, `Carta nueva de costo ${CARTA.get(id)!.c}`))); return e }
const resultados = (s: SalaPub, premio?: any) => {
  document.querySelector('.resultados')?.remove(); if (!s.res) return
  const yo = s.res.find((r: any) => r.pid === p().id), soy = s.host === p().id, emp = s.res.length > 1 && !s.res.some((r: any) => r.gano) && s.res.every((r: any) => r.pos === 1)
  const tit = !yo ? (emp ? 'Empate' : `Gana ${s.res[0].nombre}`) : emp ? 'Empate' : s.res.length === 1 ? 'Partida terminada' : yo.gano ? '¡Victoria!' : yo.pos <= 3 && s.res.length > 3 ? `${['', 'Primer', 'Segundo', 'Tercer'][yo.pos]} lugar` : 'Será la próxima'
  const u = (r: any) => s.juego === 'abismo' ? `${num(r.pts)} m` : s.juego === 'carreras' ? (r.pts ? `${(r.pts / 1000).toFixed(2)} s` : 'No llegó') : s.juego === 'royale' || s.juego === 'brasa' ? `${r.pts} ${r.pts === 1 ? 'eliminado' : 'eliminados'}` : s.juego === 'bomba' ? `${r.pts} palabras` : `${num(r.pts)} pts`
  const n = nivelDe(p().xp)
  const gente = s.jug.filter(j => !j.bot).length + s.esp.length > 1, pie = gente ? h('div', { class: 'res-chat' }) : null
  const e = h('div', { class: 'resultados' }, h('div', { class: 'res-c', style: `--c:${JUEGOS[s.juego as JuegoId].color}` }, h('h1', {}, tit),
    h('ol', {}, s.res.map((r: any) => h('li', { class: r.pid === p().id ? 'yo' : '' }, h('span', { class: 'lugar' }, r.pos), avatar(r.avatar, r.marco, 38), h('b', { class: 'crece' }, r.nombre), r.bot || r.pid === p().id ? null : agregar(r.pid), h('span', {}, u(r))))),
    premio ? h('div', { class: 'botin' }, h('div', {}, insignia(p().trofeos, 64), h('b', { class: premio.tr < 0 ? 'neg' : '' }, `${premio.tr >= 0 ? '+' : ''}${premio.tr}`), h('small', {}, ligaDe(p().trofeos).etiqueta)), h('div', {}, h('b', {}, `+${premio.xp}`), h('small', {}, `Nivel ${n.nivel}`), h('span', { class: 'xp' }, h('i', { style: `width:${n.resto / n.meta * 100}%` }))), h('div', {}, moneda(40), h('b', {}, `+${premio.mo}`), h('small', {}, 'Monedas'))) : null,
    premio ? h('div', { class: 'novedades' }, premio.reto ? logrado(premio.reto) : null, premio.liga ? h('p', { class: 'gorda' }, `Subiste a ${LIGAS.find(l => l.id === premio.liga)!.nombre}`) : premio.div ? h('p', {}, `Ahora eres ${premio.div}`) : null, premio.nivel ? h('p', {}, `Nivel ${premio.nivel}: hay cosas nuevas en tu colección`) : null, premio.record ? h('p', {}, 'Nuevo récord personal') : null, premio.diaria ? h('p', {}, 'Tu inmersión del día ya está en el ranking') : null, premio.cumplidas.map((t: string) => h('p', {}, `Misión cumplida: ${t}`)), premio.extra?.metas.length ? h('p', {}, `Metas cumplidas: ${premio.extra.metas.length} de 3`) : null, premio.nuevos?.length ? h('div', { class: 'nuevos' }, h('p', {}, `Nuevo en tu bitácora, que ya lleva ${p().bit?.length ?? 0} de ${HALLAZGOS.length}`), h('div', {}, premio.nuevos.map((x: string) => { const z = HALLAZGOS.find(q => q.id === x)!; return h('span', { style: `--k:${RAREZA[z.r].c}` }, h('img', { src: `/arte/abismo/${x}.webp`, alt: '' }), z.nombre) }))) : null, premio.carta ? ganada(premio.carta) : null, premio.logros.map((l: string) => h('p', {}, `Logro: ${LOGROS.find(x => x.id === l)!.nombre}`))) : null,
    h('div', { class: 'acciones centro' }, soy ? h('button', { class: 'btn', onclick: () => red.envia({ t: 'iniciar' }) }, s.op.reto ? 'Repetir por gusto' : 'Revancha') : h('span', { class: 'nota' }, 'Quien abrió la sala puede lanzar la revancha.'), h('button', { class: 'btn claro', onclick: () => { quitaJuego(); app.className = ''; app.replaceChildren(vSala()) } }, 'Volver a la sala'), h('button', { class: 'btn claro', onclick: () => salir() }, 'Salir')), pie))
  if (s.noche) { visteNoche(e, s, u, () => salir()); const q = s.noche; if (!q.fin) cargar[q.juegos[q.i]]().catch(() => {}) }
  app.append(e); mirando(true); if (pie) chatEn(pie, true); const mia = e.querySelector<HTMLElement>('li.yo'), l = mia?.parentElement; if (mia && l) l.scrollTop = mia.offsetTop - l.offsetTop - l.clientHeight / 2
}
let ultPremio: any = null, tRes = 0
red.on('sala', () => {
  const s = red.sala!; if (location.hash !== '#' + s.cod) history.replaceState(null, '', '#' + s.cod)
  limpia(); if (C) C.publico.lastChild!.textContent = String(s.esp.length)
  if (puesto === s.juego) pant?.sala?.(s)
  if (modoJuego && s.estado === 'espera') quitaJuego() // otra noche con el mismo grupo
  if (s.estado === 'juega') { ultPremio = null; clearTimeout(tRes); if (C && modoJuego && !C.hueco.contains(chat)) chatEn(C.hueco, false); document.querySelector('.resultados')?.remove(); return }
  if (s.estado === 'fin' && modoJuego) { if (!document.querySelector('.resultados')) { clearTimeout(tRes); tRes = window.setTimeout(() => { if (red.sala?.estado === 'fin' && modoJuego) resultados(red.sala, ultPremio) }, s.juego === 'ajedrez' ? 4200 : 1500) } else resultados(s, ultPremio); return }
  // Entró entre un juego y otro de la noche: no hay partida que montar, solo el marcador
  if (s.noche && s.estado === 'fin') { if (!document.querySelector('.resultados')) { app.className = 'en-juego'; C = comun(); app.replaceChildren(C.el) } resultados(s); return }
  app.className = ''; const y = document.querySelector('.sala-c') ? scrollY : 0; app.replaceChildren(vSala()); scrollTo(0, y)
})
red.on('juego', m => { if (!m.nuevo && !modoJuego && red.sala?.noche && red.sala.estado === 'fin') return; if (m.nuevo || !modoJuego) abreJuego(m.v); else if (pant) pant.sync(m.v, false); else pendientes.push(m) })
red.on('g', m => { if (pant) pant.msg(m.d); else if (modoJuego) pendientes.push(m) })
red.on('chats', m => chatCarga(m.l))
red.on('chat', m => { if (chatLlega(m, () => C?.abre()) && C) C.punto.hidden = false })
red.on('reac', m => {
  sfx.pop(); const s = red.sala, n = s?.jug.find(j => j.pid === m.pid)?.nombre ?? s?.esp.find(j => j.pid === m.pid)?.nombre ?? ''
  const e = h('div', { class: 'vuela', style: `left:${8 + Math.random() * 28}%;--g:${(Math.random() - .5) * 60}px` }, h('span', {}, m.e), h('small', {}, n)); document.body.append(e); setTimeout(() => e.remove(), 2600)
})
red.on('perfil', m => {
  if (m.premio) { ultPremio = m.premio; if (m.premio.gano) { sfx.gana(); setTimeout(() => confeti(), 300) } else if (!m.premio.empate && m.premio.humanos) sfx.pierde(); if (document.querySelector('.resultados') && red.sala) resultados(red.sala, ultPremio) }
  if (m.compra) { sfx.moneda(); confeti(60); aviso(`${CATALOGO.get(m.compra)!.nombre} ya es tuyo`) }
  if (!red.sala && !document.querySelector('.barra')) pinta()
  else if (!red.sala && !['coleccion', 'perfil'].includes(vista)) document.querySelector('.barra')?.replaceWith(barra())
  if (m.bono) aviso(`Día ${m.racha} seguido: ganaste ${m.bono} monedas`)
})
red.on('quien', () => bienvenida())
arranca(cod => { const va = () => red.envia({ t: 'unir', cod }); red.sala ? salir(va) : va() }, () => { if (red.sala) aviso('Lo encuentras en Amigos al salir de la sala'); else ir('amigos') })
red.on('buscando', () => aviso('Buscando la sala…'))
red.on('nosala', () => { quitaJuego(); cierraNoche(); if (p()) { aviso('Esa sala ya no existe', 'malo'); pinta() } })
red.on('fuera', () => { quitaJuego(); cierraNoche(); chatLimpia(); aviso('Te sacaron de la sala', 'malo'); pinta() })
red.on('aviso', m => { if (m.bien) return aviso(m.m); sfx.mal(); aviso(m.m, 'malo') })
red.on('temporada', m => cierre(m.cierre))
red.on('estado', () => {
  document.querySelector('.corte')?.remove()
  if (red.estado === 'conecta' && p()) document.body.append(h('div', { class: 'corte', role: 'status' }, 'Reconectando…'))
  if (red.estado === 'cae') { quitaJuego(); app.replaceChildren(h('div', { class: 'cargando' }, h('b', {}, 'Abriste el juego en otra pestaña'), h('button', { class: 'btn', onclick: () => location.reload() }, 'Jugar aquí'))) }
})
const bienvenida = () => {
  const i = h('input', { maxlength: '16', placeholder: 'Tu nombre', 'aria-label': 'Tu nombre', autocomplete: 'nickname' })
  app.className = ''; app.replaceChildren(h('div', { class: 'hola' }, h('img', { src: '/arte/ajedrez.webp', alt: '' }), h('form', { onsubmit: (e: Event) => { e.preventDefault(); if (i.value.trim().length < 2) return aviso('Escribe al menos dos letras', 'malo'); red.presentar(i.value.trim()) } }, h('h1', {}, 'Zafarrancho'), h('p', {}, 'Batallas de ajedrez, carreras, minigolf, obstáculos, dibujos, trivia, respuestas raras y palabras explosivas. Solo o contra quien se deje.'), i, h('button', { class: 'btn enorme' }, 'Entrar a jugar'), h('small', {}, 'Gratis, sin correo ni contraseña.')))); i.focus()
}
app.replaceChildren(h('div', { class: 'cargando' }, h('b', {}, 'Zafarrancho'), h('span', {}, 'Conectando')))
// Enlace de amistad: se usa en cuanto hay cuenta, aunque la persona acabe de crearla
const deAmigo = () => { const k = location.hash.match(/^#amigo=([\w.-]+)/)?.[1]; if (k) { history.replaceState(null, '', location.pathname); vista = 'amigos'; red.envia({ t: 'am-enlace', k }) } return !!k }
deAmigo()
const desdeUrl = () => location.hash.slice(1).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4)
if (desdeUrl().length === 4) red.destino(desdeUrl())
addEventListener('hashchange', () => { if (deAmigo()) { if (red.sala) red.emite('sala'); else pinta(); return } const c = desdeUrl(); if (c.length === 4 && c !== red.sala?.cod) { if (red.sala) { red.salir(); quitaJuego() } red.envia({ t: 'unir', cod: c }) } })
red.conecta()
