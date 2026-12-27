// Reto del día y temporada: franja de la portada, caja lateral, página de la temporada y avisos.
import { h, ico, avatar, insignia, moneda, modal, num, confeti } from './ui'
import { red } from './red'
import { sfx } from './sfx'
import { JUEGOS, MARCOS } from '../shared/catalog'
import { LIGAS, type Perfil } from '../shared/progreso'
import { INTENTOS, lee, ligaTemp, MARCO_PODIO, MEDALLAS, MIN_TEMP, pagaReto, paraManana, PODIO, PREMIOS, puedeReto, rachaReto, retoDe, temporada, vale } from '../shared/reto'
import './reto.css'

type Oye = (t: string, f: (m: any) => void) => void
const p = () => red.p as Perfil
/** Medalla dibujada: 1 bronce, 2 plata, 3 oro; 0 es el hueco. */
export const medalla = (n: number, t = 44) => { const c = MEDALLAS[n].c; return h('span', { class: 'medalla' + (n ? '' : ' hueca'), title: MEDALLAS[n].n, html: `<svg width="${t}" height="${t}" viewBox="0 0 48 48"><path d="M14 3h9l3 15h-7zM34 3h-9l-3 15h7z" fill="${n ? '#e0334c' : '#33505a'}"/><path d="M34 3h-9l-1.500 8 4 7H31z" fill="${n ? '#a81c36' : '#2a444d'}"/><circle cx="24" cy="30" r="15" fill="#0007"/><circle cx="24" cy="29" r="14.500" fill="${c}"/><circle cx="24" cy="29" r="11" fill="#0002"/><circle cx="24" cy="29" r="10" fill="${c}"/><path d="M24 21.500l2.300 4.900 5.300.7-3.900 3.700 1 5.300-4.700-2.600-4.700 2.600 1-5.300-3.900-3.700 5.300-.7z" fill="${n ? '#fff8e0' : '#0005'}"/><path d="M13 24a12 12 0 0 1 9-7" stroke="#fff" stroke-opacity=".6" stroke-width="2.200" fill="none" stroke-linecap="round"/></svg>` }) }
const cuenta = (ms: number) => { const m = Math.max(1, Math.ceil(ms / 60e3)); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min` }
const marco = (id: string) => MARCOS.find(m => m.id === id)!

// ---------- Reto del día
export const franja = (oye: Oye, alRanking: () => void) => {
  const r = retoDe(), j = JUEGOS[r.juego], q = p().reto?.d === r.dia ? p().reto! : null, hecho = q?.pts != null, puede = puedeReto(p()), racha = rachaReto(p())
  const tabla = h('ol', { class: 'reto-top' }), v = hecho ? vale(r.juego, q!.pts!) : 0
  oye('rank', m => {
    if (m.k !== 'reto') return
    const l = m.l.slice(0, 3), yo = m.yo as number | null
    tabla.replaceChildren(...(l.length ? l.map((x: any, i: number) => h('li', { class: x.id === p().id ? 'yo' : '' }, h('span', { class: 'lugar' }, i + 1), avatar(x.avatar, x.marco, 30), h('b', {}, x.nombre), h('span', {}, lee(r.juego, x.v)))) : [h('li', { class: 'nadie' }, 'Nadie lo ha terminado hoy. El primer lugar está libre.')]), ...(yo && yo > 3 ? [h('li', { class: 'yo' }, h('span', { class: 'lugar' }, yo), avatar(p().avatar, p().marco, 30), h('b', {}, p().nombre), h('span', {}, lee(r.juego, v)))] : []))
  })
  red.envia({ t: 'rank', k: 'reto' })
  const tiempo = h('span', {}, cuenta(paraManana())), id = setInterval(() => { if (!tiempo.isConnected) return clearInterval(id); tiempo.textContent = cuenta(paraManana()) }, 30e3)
  const boton = h('button', { class: 'btn' + (puede ? '' : ' claro'), onclick: () => { sfx.clic(); red.envia({ t: 'reto' }) } }, !puede ? 'Repetir por gusto' : q ? 'Volver a intentar' : 'Jugar el reto')
  return h('section', { class: 'reto', style: `--c:${j.color};--c2:${j.color2}` }, h('img', { src: `/arte/${r.juego}.webp`, alt: '' }),
    h('div', { class: 'reto-t' }, h('span', { class: 'reto-e' }, 'Reto del día'), h('h2', {}, j.nombre), h('p', {}, r.texto),
      hecho ? h('div', { class: 'reto-m' }, medalla(q!.med, 58), h('span', {}, h('b', {}, v || r.juego !== 'carreras' ? lee(r.juego, v) : 'Sin tiempo'), h('small', {}, MEDALLAS[q!.med].n)))
        : h('div', { class: 'reto-m tres' }, r.medallas.map((m, i) => h('span', {}, medalla(i + 1, 34), h('small', {}, lee(r.juego, m), h('em', {}, moneda(13), pagaReto(i + 1, racha + 1)))))),
      h('div', { class: 'acciones' }, boton, h('button', { class: 'btn claro', onclick: alRanking }, 'Ver ranking')),
      h('small', { class: 'reto-n' }, puede && !q ? 'Un solo intento cuenta. ' : puede ? `Se cortó antes de terminar: te queda ${INTENTOS - q!.n} intento. ` : '', racha > 1 ? `Llevas ${racha} días seguidos. ` : '', 'Cambia en ', tiempo, '.')),
    h('div', { class: 'reto-d' }, h('h3', {}, 'Los mejores de hoy'), tabla))
}
/** Lo del reto en la pantalla de resultados. */
export const logrado = (x: { v: number, med: number, racha: number, mo: number, pts: number }) => { const sig = retoDe(p().reto!.d); return h('div', { class: 'reto-r' }, medalla(x.med, 74), h('p', {}, x.med ? `Medalla de ${MEDALLAS[x.med].n.toLowerCase()} en el reto del día` : 'Reto del día terminado'), h('small', {}, `+${x.mo} monedas y +${x.pts} puntos de temporada`, x.racha > 1 ? `, ${x.racha} días seguidos` : '', x.med < 3 ? `. ${MEDALLAS[x.med + 1].n}: ${lee(sig.juego, sig.medallas[x.med])}` : '')) }

// ---------- Temporada
const faltan = (cierra: number) => { const ms = cierra - Date.now(), d = Math.floor(ms / 86400e3); return d >= 1 ? `${d} ${d === 1 ? 'día' : 'días'}` : cuenta(ms) }
const estado = () => { const t = temporada(), mia = p().temp?.id === t.id ? p().temp! : { max: 0, pts: 0, j: 0 }; return { t, mia, l: ligaTemp(p()), falta: Math.max(0, MIN_TEMP - mia.j) } }
export const cajaTemp = (abre: () => void) => {
  const { t, mia, l, falta } = estado(), pr = PREMIOS[l.id]
  return h('section', { class: 'caja temp', style: `--c:${l.c1};--c2:${l.c2}` }, h('small', { class: 'temp-e' }, `Temporada ${t.n}, cierra en ${faltan(t.cierra)}`), h('h3', {}, t.nombre),
    h('div', { class: 'temp-p' }, insignia(l.desde, 54, l.id), h('span', { class: 'crece' }, h('b', {}, falta ? `Juega ${falta} ${falta === 1 ? 'partida' : 'partidas'} más` : 'Tu premio ya es seguro'), h('small', {}, `${falta ? 'para ganar' : 'Al cerrar recibes'} ${num(pr.mo)} monedas${pr.marco ? ' y marco' : ''}`))),
    falta ? h('span', { class: 'prog' }, h('i', { style: `width:${mia.j / MIN_TEMP * 100}%` })) : null, h('button', { class: 'btn claro ancho', onclick: abre }, 'Ver premios'))
}
export const vTemporada = (alRanking: () => void) => {
  const { t, mia, l, falta } = estado(), iL = LIGAS.findIndex(x => x.id === l.id), cerradas = [...(p().temporadas ?? [])].reverse(), ultimo = new Date(t.cierra - 86400e3).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', timeZone: 'America/Mexico_City' })
  return h('main', { class: 'angosto' }, h('h1', {}, t.nombre), h('p', { class: 'sub' }, `Temporada ${t.n}. Termina el ${ultimo} a medianoche, hora de Ciudad de México. Cobras según la liga más alta que toques en el mes, y tus trofeos no se borran.`),
    h('section', { class: 'temp-yo', style: `--c:${l.c1};--c2:${l.c2}` }, insignia(l.desde, 104, l.id), h('div', { class: 'crece' }, h('h2', {}, `Premio de ${l.nombre}`), h('p', {}, falta ? `Termina ${falta} ${falta === 1 ? 'partida' : 'partidas'} más este mes para poder cobrarlo.` : 'Ya es tuyo al cerrar el mes. Si subes de liga, crece.'), h('span', { class: 'xp grande' }, h('i', { style: `width:${Math.min(1, mia.j / MIN_TEMP) * 100}%` })), h('small', {}, `${Math.min(MIN_TEMP, mia.j)} de ${MIN_TEMP} partidas`)), h('div', { class: 'temp-pts' }, h('b', {}, num(mia.pts)), h('small', {}, 'puntos del mes'), h('button', { class: 'btn chico', onclick: alRanking }, 'Ver ranking'))),
    h('h2', {}, 'Premios por liga'), h('div', { class: 'temp-l' }, LIGAS.map((x, i) => { const pr = PREMIOS[x.id]; return h('div', { class: (i === iL ? 'activo' : '') + (i <= iL ? ' ya' : ''), style: `--c:${x.c1};--c2:${x.c2}` }, insignia(x.desde, 60, x.id), h('b', {}, x.nombre), h('span', { class: 'premio' }, moneda(16), num(pr.mo)), pr.marco ? [avatar(p().avatar, pr.marco, 50), h('small', {}, p().items.includes(pr.marco) ? 'Marco tuyo' : 'Marco exclusivo')] : h('small', {}, 'Solo monedas')) })), h('p', { class: 'nota' }, 'Cada liga entrega también los marcos de las ligas de abajo.'),
    h('h2', {}, 'Los tres primeros del mes'), h('div', { class: 'temp-3' }, PODIO.map((mo, i) => h('div', {}, h('span', { class: 'lugar' }, i + 1), h('span', { class: 'premio' }, moneda(18), `+${num(mo)}`))), h('div', {}, avatar(p().avatar, MARCO_PODIO, 50), h('small', {}, `Y el marco ${marco(MARCO_PODIO).nombre}`))), h('p', { class: 'nota' }, 'Los puntos salen de cada partida y del reto del día. Ganarle a personas da más.'),
    h('h2', {}, 'Tus temporadas'), cerradas.length ? h('div', { class: 'temp-v' }, cerradas.map(x => { const s = temporada(x.id), g = LIGAS.find(q => q.id === x.liga)!; return h('div', {}, insignia(g.desde, 58, g.id), h('b', {}, s.nombre.replace('Temporada ', '').replace(/^./, c => c.toUpperCase())), h('small', {}, `Temporada ${s.n}, ${g.nombre}`), h('small', {}, `${num(x.pts)} puntos${x.pos ? `, lugar ${x.pos}` : ''}`)) })) : h('p', { class: 'nota' }, 'Aquí se guarda la insignia de cada temporada que cierres.'))
}
/** Se abre al entrar por primera vez después de que cerró un mes. */
export const cierre = (x: { id: string, liga: string, pts: number, pos: number, mo: number, marcos: string[], falto: number }) => {
  const s = temporada(x.id), l = LIGAS.find(q => q.id === x.liga)!, n = temporada(), nuevo = x.marcos.at(-1)
  if (x.mo) { sfx.gana(); setTimeout(() => confeti(), 250) }
  const m = modal(x.mo ? 'Premio de temporada' : 'Terminó la temporada', h('div', { class: 'temp-c', style: `--c:${l.c1};--c2:${l.c2}` }, insignia(l.desde, 130, l.id), h('h3', {}, `${s.nombre}, liga ${l.nombre}`), h('p', {}, `${num(x.pts)} puntos${x.pos ? `, lugar ${x.pos} del mes` : ''}`),
    x.mo ? h('div', { class: 'temp-g' }, h('span', {}, moneda(38), h('b', {}, `+${num(x.mo)}`)), nuevo ? h('span', {}, avatar(p().avatar, nuevo, 56), h('small', {}, marco(nuevo).nombre)) : null) : h('p', { class: 'nota' }, `Te faltaron ${x.falto} partidas para cobrar. Tus trofeos siguen contigo.`),
    h('p', { class: 'nota' }, `Ya empezó la ${n.nombre}.`)), h('div', { class: 'acciones centro' }, nuevo ? h('button', { class: 'btn', onclick: () => { red.envia({ t: 'equipar', id: nuevo }); m.cierra() } }, 'Ponerme el marco') : null, h('button', { class: 'btn' + (nuevo ? ' claro' : ''), onclick: () => m.cierra() }, 'Seguir')))
}
