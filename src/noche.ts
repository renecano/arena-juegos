import './noche.css'
import { h, ico, avatar, moneda, num, confeti } from './ui'
import { red, type SalaPub } from './red'
import { sfx } from './sfx'
import { JUEGOS, ORDEN, ASPECTOS, PILOTOS, type JuegoId } from '../shared/catalog'
import { LOGROS } from '../shared/progreso'
import { MAX_RONDAS, MIN_RONDAS, caben, type Corona, type Lugar, type NochePub } from '../shared/noche'
import type { Probador } from './three/probador'

/** Noche de juegos en pantalla: el cartel de la portada, la lista que arma el anfitrión, el marcador entre juegos y la coronación. */
export const NOCHE = { nombre: 'Noche de juegos', color: '#ffc91f', color2: '#4a1fa8', desc: 'El mismo grupo juega varios juegos seguidos. Cada lugar da puntos, el último juego vale doble y al final hay campeón.' }
const N = () => red.sala!.noche as NochePub, yo = () => red.p?.id, pide = (k: string, o: object = {}) => red.envia({ t: 'noche', k, ...o })
const ORDINAL = ['', 'Primer', 'Segundo', 'Tercer', 'Cuarto', 'Quinto', 'Sexto', 'Séptimo', 'Octavo', 'Noveno', 'Décimo', 'Undécimo', 'Duodécimo']

// El tiempo que falta se ancla al reloj de aquí en cuanto llega
let hasta = 0, corona: (Corona & { mo: number, logros: string[] }) | null = null
red.on('sala', () => { const s = red.sala!; if (s.noche) hasta = performance.now() + s.noche.falta; if (s.estado !== 'fin') { corona = null; sueltaCampeon() } })
red.on('perfil', m => { if (m.corona) corona = m.corona })

export const crea = (bots = 0) => { sfx.clic(); red.envia({ t: 'crear', noche: [], publica: false, bots, nivel: 2 }) }
export const cartelNoche = () => h('article', { class: 'cartel c-noche', style: `--c:${NOCHE.color};--c2:${NOCHE.color2}` },
  h('img', { src: '/arte/noche.webp', alt: '' }), h('span', { class: 'nuevo' }, 'Nuevo'),
  h('div', { class: 'cartel-t' }, h('h2', {}, NOCHE.nombre), h('p', { class: 'lema' }, 'Varios juegos seguidos, un solo campeón'), h('p', { class: 'desc' }, 'Cada juego da puntos según tu lugar, y el último vale doble.'),
    h('div', { class: 'acciones' }, h('button', { class: 'btn', onclick: () => crea() }, 'Con amigos'), h('button', { class: 'btn claro', onclick: () => crea(3) }, 'Contra bots'))))

/** Lista de juegos de la noche: el anfitrión la arma, los demás la ven. */
export const listaNoche = (s: SalaPub) => {
  const n = N(), soy = s.host === yo(), ok = new Set(caben(s.jug.length)), pon = (l: JuegoId[]) => { sfx.clic(); pide('juegos', { l }) }
  return h('section', { class: 'no-lista' }, h('header', {}, h('h3', {}, `${n.juegos.length} juegos, en este orden`), soy ? h('div', { class: 'no-azar' }, h('span', {}, 'Al azar'), [3, 5, 7].map(k => h('button', { 'aria-label': `${k} juegos al azar`, onclick: () => { sfx.pop(); pide('juegos', { azar: k }) } }, k))) : null),
    h('ol', { class: 'no-orden' }, n.juegos.map((j, i) => h('li', { style: `--c:${JUEGOS[j].color}` }, h('img', { src: `/arte/${j}.webp`, alt: '' }), h('b', {}, `${i + 1}. ${JUEGOS[j].nombre}`), i === n.juegos.length - 1 ? h('em', {}, 'Vale doble') : null))),
    soy ? [h('p', { class: 'nota' }, 'Toca un juego para ponerlo o quitarlo. Los que agregas van al final.'), h('div', { class: 'no-todos' }, ORDEN.map(j => {
      const i = n.juegos.indexOf(j), cabe = ok.has(j)
      return h('button', { class: i >= 0 ? 'activo' : '', style: `--c:${JUEGOS[j].color}`, 'aria-pressed': String(i >= 0), disabled: i >= 0 ? n.juegos.length <= MIN_RONDAS : !cabe || n.juegos.length >= MAX_RONDAS, onclick: () => pon(i >= 0 ? n.juegos.filter(x => x !== j) : [...n.juegos, j]) }, h('img', { src: `/arte/${j}.webp`, alt: '', loading: 'lazy' }), h('b', {}, JUEGOS[j].nombre), i >= 0 ? h('i', {}, i + 1) : JUEGOS[j].max < 6 || !cabe ? h('small', {}, `Solo para ${JUEGOS[j].max}`) : null)
    }))] : null)
}

/** Las rondas de la noche en fila: las jugadas llevan a quien las ganó. */
const camino = (n: NochePub) => h('ol', { class: 'no-camino', 'aria-label': 'Rondas' }, n.juegos.map((j, i) => {
  const g = n.ganan[i], x = g && n.t.find(q => g.pids.includes(q.pid))
  return h('li', { class: g ? 'ya' : i === n.i ? 'sigue' : '', style: `--c:${JUEGOS[j].color}`, title: JUEGOS[j].nombre + (x ? `, ganó ${x.nombre}` : '') }, h('img', { src: `/arte/${j}.webp`, alt: JUEGOS[j].nombre }), x ? avatar(x.avatar, x.marco, 26) : i === n.juegos.length - 1 ? h('em', {}, 'x2') : null)
}))
let visto = ''
const reducido = () => matchMedia('(prefers-reduced-motion: reduce)').matches
/** Marcador general. La primera vez que sale en cada ronda enseña cómo estaba y se acomoda. */
const tabla = (n: NochePub, anima: boolean, res: any[] | null, u: (r: any) => string) => {
  const nuevos = red.sala!.jug.filter(j => !n.t.some(x => x.pid === j.pid)), fila = (x: Lugar, i: number) => {
    const sube = x.antes ? x.antes - (i + 1) : 0, r = res?.find(q => q.pid === x.pid), pts = h('b', {}, num(x.pts))
    const e = h('li', { class: (x.pid === yo() ? 'yo ' : '') + (x.esta ? '' : 'fuera ') + (n.campeon.includes(x.pid) ? 'rey' : '') }, h('span', { class: 'lugar' }, i + 1), avatar(x.avatar, x.marco, 40),
      h('span', { class: 'crece' }, h('b', {}, x.nombre), h('small', {}, !x.esta ? 'Se fue' : x.ultPos < 99 ? `${x.ultPos}.º${r ? `, ${u(r)}` : ''}` : 'No jugó esta ronda')),
      sube ? h('span', { class: 'no-mueve ' + (sube > 0 ? 'sube' : 'baja'), 'aria-label': sube > 0 ? `Subió ${sube}` : `Bajó ${-sube}` }, sube > 0 ? '▲' : '▼', Math.abs(sube)) : null,
      x.ult ? h('span', { class: 'no-mas' }, `+${x.ult}`) : null, h('span', { class: 'no-pts' }, pts, h('small', {}, 'puntos')))
    if (anima && !reducido()) {
      const de = x.antes || n.t.length
      requestAnimationFrame(() => { if (de !== i + 1) e.animate([{ transform: `translateY(${(de - i - 1) * (e.offsetHeight + 6)}px)` }, { transform: 'none' }], { duration: 800, delay: 900, fill: 'backwards', easing: 'cubic-bezier(.3,1.3,.5,1)' }) })
      const t0 = performance.now(), v0 = x.pts - x.ult; pts.textContent = num(v0); const paso = () => { const k = Math.max(0, Math.min(1, (performance.now() - t0 - 350) / 600)); pts.textContent = num(v0 + x.ult * k); if (k < 1 && e.isConnected || k === 0) requestAnimationFrame(paso) }; requestAnimationFrame(paso)
    }
    return e
  }
  return h('ol', { class: 'no-tabla' }, n.t.map(fila), n.fin ? null : nuevos.map(j => h('li', { class: j.pid === yo() ? 'yo' : '' }, h('span', { class: 'lugar' }, '–'), avatar(j.avatar, j.marco, 40), h('span', { class: 'crece' }, h('b', {}, j.nombre), h('small', {}, 'Entra en la siguiente')), h('span', { class: 'no-pts' }, h('b', {}, 0), h('small', {}, 'puntos')))))
}

// ---------- Campeón en 3D: una sola vitrina que se conserva mientras se vuelve a pintar el marcador
let vit: Promise<Probador> | null = null, vitDe = ''
const sueltaCampeon = () => { vit?.then(x => x.quita()).catch(() => {}); vit = null; vitDe = '' }
export const cierraNoche = () => { corona = null; visto = ''; sueltaCampeon() }
const figura = (x: Lugar) => {
  const asp = ASPECTOS.find(a => a.id === x.eq.aspecto), pil = PILOTOS.find(p => p.id === x.eq.piloto) ?? PILOTOS[0]
  const e = h('div', { class: 'no-rey', style: `--k:${asp?.color ?? pil.color}` }, h('img', { src: asp ? `/arte/as_${asp.id.slice(2)}.webp` : `/arte/pie_${pil.id}.webp`, alt: '' }))
  vit ??= import('./three/probador').then(m => m.crearProbador())
  vit.then(v => { if (!e.isConnected) return; e.replaceChildren(v.el); if (vitDe !== x.pid) { vitDe = x.pid; v.pon(asp ? { ...pil, color: asp.color } : pil, asp?.id, true) } }).catch(() => { vit = null })
  return e
}

const cuenta = () => {
  const e = h('b', { class: 'no-cuenta', role: 'timer' }), f = () => { const s = Math.max(0, Math.ceil((hasta - performance.now()) / 1000)); if (e.textContent !== String(s)) { e.textContent = String(s); e.classList.toggle('ya', s <= 3) } }
  f(); const i = setInterval(() => { if (e.isConnected) f(); else if (puesto) clearInterval(i) }, 200); let puesto = false; setTimeout(() => { puesto = true }, 400); return e
}
/** Viste la hoja de resultados con el marcador de la noche. `caja` ya trae lo ganado en la partida y el chat; aquí se reacomoda. */
export const visteNoche = (caja: HTMLElement, s: SalaPub, u: (r: any) => string, salir: () => void) => {
  const n = N(), hoja = caja.firstElementChild as HTMLElement, soy = s.host === yo(), mio = s.jug.find(j => j.pid === yo()), x = n.t.find(q => q.pid === yo()), ult = n.ganan[n.i - 1], clave = `${s.cod}${n.i}${n.fin}`, anima = visto !== clave; visto = clave
  const botin = hoja.querySelector('.botin'), nov = hoja.querySelector('.novedades'), chat = hoja.querySelector('.res-chat'), va = hoja.querySelector('.como-va'), gente = s.jug.filter(j => !j.bot && j.ok), sig = JUEGOS[n.juegos[n.i]], acciones = h('div', { class: 'acciones' })
  caja.classList.add('noche'); if (!anima) caja.classList.add('quieta')
  if (n.fin) {
    const c = n.t.filter(q => n.campeon.includes(q.pid)), soyRey = n.campeon.includes(yo()!); hoja.style.setProperty('--c', NOCHE.color)
    if (anima) { sfx.gana(); if (c.length) for (const t of [500, 1500, 2700]) setTimeout(() => { if (caja.isConnected || document.querySelector('.resultados.noche')) confeti(90) }, t) }
    acciones.append(soy ? h('button', { class: 'btn', onclick: () => { sfx.clic(); pide('otra') } }, 'Otra noche con este grupo') : h('span', { class: 'nota' }, 'Quien abrió la sala puede armar otra noche.'), h('button', { class: 'btn claro', onclick: salir }, 'Salir'))
    hoja.replaceChildren(h('div', { class: 'no-izq' }, c[0] ? figura(c[0]) : null, h('div', { class: 'no-titulo' }, h('p', {}, ico('trofeo', 22), 'La corona de la noche es para'), h('h1', {}, soyRey && c.length === 1 ? '¡ti!' : c.map(q => q.nombre).join(' y ')), c[0] ? h('p', { class: 'nota' }, `${num(c[0].pts)} puntos y ${c[0].oros} ${c[0].oros === 1 ? 'ronda ganada' : 'rondas ganadas'}`) : null)),
      h('div', { class: 'no-der' }, camino(n), tabla(n, anima, s.res, u), corona ? h('p', { class: 'no-premio' }, moneda(24), `Tu premio por la noche: ${num(corona.mo)} monedas`) : null, corona?.logros.length ? h('p', { class: 'no-premio' }, ico('trofeo', 20), `Logro: ${corona.logros.map(l => LOGROS.find(q => q.id === l)?.nombre).join(', ')}`) : null, nov, acciones, va, chat))
    return
  }
  hoja.style.setProperty('--c', JUEGOS[ult.juego].color)
  const listos = gente.filter(j => j.listo).length, solo = s.jug.length < 2
  const tit = !x?.ult ? `${n.t.find(q => ult.pids.includes(q.pid))?.nombre ?? 'Nadie'} gana la ronda` : x.ultPos === 1 ? ult.pids.length > 1 ? 'Empate en primer lugar' : '¡Ganaste la ronda!' : `${ORDINAL[x.ultPos]} lugar, +${x.ult}`
  if (mio) acciones.append(h('button', { class: 'btn' + (mio.listo ? ' hecho' : ''), onclick: () => { sfx.clic(); red.envia({ t: 'listo' }) } }, mio.listo ? `Listo, ${listos} de ${gente.length}` : 'Estoy listo')); else if (s.jug.length < Math.min(...n.juegos.map(j => JUEGOS[j].max))) acciones.append(h('button', { class: 'btn', onclick: () => red.envia({ t: 'sentar' }) }, 'Jugar la siguiente'))
  if (soy && solo) acciones.append(h('button', { class: 'btn claro', onclick: () => red.envia({ t: 'bot', nivel: 2 }) }, 'Añadir bot'))
  if (soy) acciones.append(gente.length > 1 && !solo ? h('button', { class: 'btn claro', onclick: () => red.envia({ t: 'iniciar' }) }, 'Empezar ya') : '', h('button', { class: 'btn claro', onclick: () => { sfx.clic(); pide('pausa') } }, n.pausa ? 'Seguir' : 'Pausar'))
  acciones.append(h('button', { class: 'btn claro', onclick: salir }, 'Salir'))
  hoja.replaceChildren(h('div', { class: 'no-izq' }, h('p', { class: 'no-ronda' }, `Ronda ${n.i} de ${n.juegos.length}: ${JUEGOS[ult.juego].nombre}`), h('h1', {}, tit), camino(n), tabla(n, anima, s.res, u)),
    h('div', { class: 'no-der' }, h('section', { class: 'no-sigue', style: `--c:${sig.color}` }, h('img', { src: `/arte/${sig.id}.webp`, alt: '' }), h('div', {}, h('small', {}, n.i === n.juegos.length - 1 ? 'Último juego, vale doble' : 'Sigue'), h('h2', {}, sig.nombre), h('p', {}, sig.lema)), n.pausa ? h('span', { class: 'no-pausa' }, solo ? 'Falta un rival' : 'En pausa') : cuenta()), acciones, botin, nov, va, chat))
}
/** Texto de la pantalla de carga. */
export const rondaDe = (s: SalaPub) => s.noche ? `Ronda ${s.noche.i + 1} de ${s.noche.juegos.length}${s.noche.i === s.noche.juegos.length - 1 ? ', vale doble' : ''}` : ''
