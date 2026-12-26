import { crearMundo, type Sub } from './abismo-mundo'
import { hallazgo } from './abismo-arte'
import { EVENTOS, FONDO, HALLAZGOS, HERR, METAS, MONEDAS_META, RAREZA, ZONAS, veredicto, zonaDe, type EventoId, type HerrId } from '../../shared/abismo'
import { AVATARES } from '../../shared/catalog'
import { h, avatar, moneda, num } from '../ui'
import { sfx, ruido, tono } from '../sfx'
import type { Montar } from '../juego'
import './abismo.css'
export const COLS = ['#ff5d3b', '#1fd0c4', '#ffc72e', '#ff4fa0', '#8b6bff', '#8fdc2d', '#4f9dff', '#e6ecf5', '#ff9a3c', '#35e08a', '#d0364a', '#c9a27a']
const EMO = new Map(AVATARES.map(a => [a.id, a.valor])), KZ = ['#4fe3ea', '#35d6a4', '#2f8fd0', '#7a4ae0', '#1c9aa0', '#d0443c', '#1c2c70']
const ICO: Record<string, string> = { sonar: 'M12 12L19 5M12 21a9 9 0 119-9M12 17a5 5 0 115-5', lastre: 'M9 6a3 3 0 116 0M7 9h10l3 11H4zM12 13v4', cambio: 'M4 9h13l-4-4M20 15H7l4 4', tinta: 'M12 3c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11z', cofre: 'M4 11V9a4 4 0 014-4h8a4 4 0 014 4v2M3 11h18v8H3zM12 11v4', bandera: 'M6 21V4M6 4h12l-3 4 3 4H6', ok: 'M5 12l5 5 9-10' }
const ic = (n: string, t = 22) => h('span', { class: 'ico', 'aria-hidden': 'true', html: `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${ICO[n]}"/></svg>` })
/** La regla crece más despacio abajo, para que se distinga bien a quienes van juntos arriba. */
const enRegla = (m: number) => (Math.min(FONDO, m) / FONDO) ** .72 * 100
export const montar: Montar = async e => {
  const M = crearMundo(e.el); let v: any = null, fin = 0, vivo = true, id = 0
  const subs = new Map<string, Sub>(), color = (pid: string) => COLS[Math.max(0, e.sala().jug.findIndex(j => j.pid === pid)) % 12], nombre = (pid: string) => e.sala().jug.find(j => j.pid === pid)?.nombre ?? ''
  let mira = e.juega() ? e.yo : e.sala().jug[0].pid
  const foto = (x: string, t = 56) => { const c = document.createElement('canvas'), s = hallazgo(x, 160); c.width = c.height = 160; c.getContext('2d')!.drawImage(s, 0, 0); c.style.width = c.style.height = t + 'px'; return c }

  // --- Interfaz
  const capa = h('div', { class: 'ab' }); e.el.append(capa)
  const tema = h('span', { class: 'ab-tema' }), evt = h('span', { class: 'ab-ev', hidden: true }), pre = h('h1', {}), barra = h('i'), est = h('p', { class: 'ab-est', role: 'status' })
  const inp = h('input', { placeholder: 'Tu respuesta más rara', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'send', 'aria-label': 'Tu respuesta', maxlength: '50' })
  const form = h('form', { hidden: true, onsubmit: (x: Event) => { x.preventDefault(); if (inp.value.trim()) e.envia({ k: 'resp', t: inp.value.trim() }) } }, inp, h('button', { class: 'btn' }, 'Hundir'))
  const her = Object.fromEntries((Object.keys(HERR) as HerrId[]).map(k => [k, h('button', { type: 'button', title: HERR[k].desc, 'aria-label': `${HERR[k].nombre}: ${HERR[k].desc}`, onclick: () => { e.envia({ k: 'usa', h: k }); if (!inp.disabled) inp.focus() } }, ic(k), h('span', {}, HERR[k].nombre), h('b', {}))])) as Record<HerrId, HTMLButtonElement>, herr = h('div', { class: 'ab-her', hidden: true }, Object.values(her))
  const tinta = h('div', { class: 'ab-tin', hidden: true }, Array.from({ length: 7 }, (_, i) => h('i', { style: `--x:${[8, 30, 55, 78, 20, 66, 44][i]}%;--y:${[30, 62, 28, 58, 88, 92, 74][i]}%;--r:${[150, 190, 170, 200, 130, 150, 210][i]}px` })))
  const caja = h('div', { class: 'ab-caja' }, h('div', { class: 'ab-cab' }, tema, evt), pre, h('div', { class: 'ab-t' }, barra), form, est, herr, tinta)
  const ver = h('div', { class: 'ab-ver', hidden: true }), marL = h('ol', {}), mar = h('section', { class: 'ab-mar' }, h('h3', {}, 'Marcador'), marL), metL = h('div', {}), met = h('section', { class: 'ab-met' }, h('h3', { onclick: () => met.classList.toggle('abre') }, 'Tus metas', h('b', {})), metL)
  const pins = h('div', { class: 'ab-pins' }), hitos = h('div', { class: 'ab-hit' }), regla = h('div', { class: 'ab-reg', 'aria-hidden': 'true' }, ZONAS.map((z, i) => h('span', { title: z.nombre, style: `top:${enRegla(z.desde)}%;height:${enRegla(ZONAS[i + 1]?.desde ?? FONDO) - enRegla(z.desde)}%;background:${KZ[i]}` })), hitos, pins)
  const hB = h('b', {}), hZ = h('small', {}), hS = h('p', {}), hond = h('div', { class: 'ab-h' }, hB, hZ, hS), tos = h('div', { class: 'ab-tos', role: 'status' }), cart = h('div', { class: 'ab-cart', hidden: true })
  capa.append(regla, h('div', { class: 'ab-der' }, mar, met), hond, caja, ver, tos, cart)
  const avisa = (img: Node | null, t: string, s: string, c = '#ffd23f', dur = 3800) => { const x = h('div', { style: `--k:${c}` }, img, h('span', {}, h('b', {}, t), h('small', {}, s))); tos.append(x); while (tos.children.length > 3) tos.firstChild!.remove(); setTimeout(() => x.classList.add('va'), dur); setTimeout(() => x.remove(), dur + 400) }
  const cartel = (t: string, s: string, c: string) => { cart.hidden = false; cart.replaceChildren(h('b', {}, t), h('span', {}, s)); cart.style.setProperty('--k', c); cart.style.animation = 'none'; void cart.offsetWidth; cart.style.animation = ''; clearTimeout(tCar); tCar = window.setTimeout(() => cart.hidden = true, 2600) }; let tCar = 0

  // --- Marcador: siempre a la vista, con la distancia a cada quien
  const filas = new Map<string, { li: HTMLElement, m: HTMLElement, g: HTMLElement, r: HTMLElement, p: HTMLElement }>()
  const fila = (pid: string) => { let f = filas.get(pid); if (f) return f; const j = e.sala().jug.find(x => x.pid === pid)!, m = h('b', {}), g = h('small', {}), r = h('div', { class: 'r' }), p = h('span', { class: 'lugar' }); const li = h('li', { class: pid === e.yo ? 'yo' : '', style: `--k:${color(pid)}`, onclick: () => { if (!e.juega()) { mira = pid; pintaMar() } } }, p, avatar(j.avatar, j.marco, 32), h('div', { class: 'n' }, h('span', {}, pid === e.yo ? 'Tú' : j.nombre), g, r), m); marL.append(li); f = { li, m, g, r, p }; filas.set(pid, f); return f }
  let firma = ''
  const pintaMar = () => {
    const l = e.sala().jug.map(j => ({ j, m: subs.get(j.pid)?.m ?? 0 })).sort((a, b) => b.m - a.m), yo = subs.get(mira)?.m ?? 0, re = v.fase === 'revela' || v.fase === 'fin'
    let y = 0; l.forEach(({ j, m }, i) => {
      const f = fila(j.pid), alto = re ? 58 : 44; f.li.style.transform = `translateY(${y}px)`; f.li.style.order = String(i); y += alto + 4; f.li.style.height = alto + 'px'; const d = Math.round(m - yo), lis = v.ya?.includes(j.pid)
      f.li.classList.toggle('listo', v.fase === 'pregunta' && lis); f.li.classList.toggle('mira', j.pid === mira && !e.juega()); f.p.textContent = String(i + 1); f.m.textContent = `${num(m)} m`; f.g.textContent = re ? '' : v.fase === 'pregunta' && lis ? 'Ya respondió' : j.pid === mira ? (v.fase === 'pregunta' ? 'Pensando' : '') : d ? `${num(Math.abs(d))} m ${d > 0 ? 'abajo' : 'arriba'}` : 'A tu altura'
    }); marL.style.height = y + 'px'
  }
  const pintaResp = () => { const re = v.fase === 'revela'; for (const j of e.sala().jug) { const f = fila(j.pid), r = v.resp?.[j.pid], u = v.suma?.[j.pid]; f.r.replaceChildren(...(re ? [h('span', {}, r ? r.n : 'Sin respuesta'), h('em', { class: u?.rep ? 'mal' : '' }, `+${num(u?.m ?? 0)}`)] : [])) } }

  // --- Metas
  let hechas = new Set<string>()
  const pintaMetas = (avisar: boolean) => {
    const cu = v.cue?.[mira], pr = v.prof?.[mira] ?? 0; if (!cu) return; let n = 0
    metL.replaceChildren(...v.metas.map((x: string) => { const m = METAS.find(q => q.id === x)!, a = Math.min(m.n, m.v(cu, pr)), ok = a >= m.n; if (ok) { n++; if (!hechas.has(x)) { hechas.add(x); if (avisar && e.juega()) { sfx.gana(); avisa(h('span', { class: 'ab-med' }, ic('ok', 30)), 'Meta cumplida', `${m.txt}. Ganas ${MONEDAS_META[m.nivel]} monedas`, '#35e08a', 4600) } } } return h('div', { class: 'meta' + (ok ? ' ok' : '') }, h('i', { style: `width:${a / m.n * 100}%` }), h('span', {}, m.txt), ok ? ic('ok', 18) : h('small', {}, `${num(a)}/${num(m.n)}`), h('b', {}, moneda(15), MONEDAS_META[m.nivel])) }))
    met.querySelector('h3 b')!.textContent = `${n} de 3`
  }

  // --- Lo que pasa al ir bajando
  const pasa = (de: number, a: number) => {
    const L = M.lado(); for (const m of v.cof) if (m > de && m <= a) { M.chispas(L, m, '#ffd23f'); sfx.moneda(); const u = v.suma?.[mira]?.cof, k = u?.[v.cof.filter((x: number) => x > (v.suma[mira].de ?? 0) && x < m).length] as HerrId | undefined; if (k) avisa(h('span', { class: 'ab-med' }, ic(k, 30)), `Cofre: ${HERR[k].nombre}`, HERR[k].desc, '#ffd23f') }
    for (const o of v.via) if (o.m > de && o.m <= a) { const x = HALLAZGOS.find(q => q.id === o.id)!, R = RAREZA[x.r]; M.chispas(-L, o.m, R.c, 34); sfx.magia(); avisa(foto(x.id, 64), x.nombre, `Hallazgo ${R.n.toLowerCase()} para tu bitácora`, R.c, 4400) }
    ZONAS.forEach((z, i) => { if (i && z.desde > de && z.desde <= a) { M.agita(.7); tono(70, 1.4, { t: 'sine', v: .5, f2: 45 }); const mia = v.ban?.[i] === mira && v.suma?.[mira]?.ban?.includes(i); if (mia) { sfx.cuerno(); M.chispas(0, z.desde, color(mira), 50) } cartel(z.nombre, mia ? 'Primera bandera: 50 m extra' : v.ban?.[i] ? `Bandera de ${nombre(v.ban[i])}` : 'Zona nueva', i === 6 ? '#5affd8' : KZ[i]) } })
  }
  let clave = '', tRev = 0
  const pinta = () => {
    const re = v.fase === 'revela' || v.fase === 'fin', k = v.n + v.fase, preg = v.fase === 'pregunta', ev = v.ev as EventoId, nueva = clave !== k; clave = k
    capa.dataset.fase = v.fase; caja.hidden = v.fase === 'fin'; tema.textContent = v.n < 0 ? 'Inmersión' : `${v.tema}, ${v.n + 1} de ${v.de}`; evt.hidden = !ev || v.n < 0; if (ev) evt.replaceChildren(h('b', {}, EVENTOS[ev].nombre), EVENTOS[ev].desc)
    pre.textContent = v.n < 0 ? 'Entre menos gente piense tu respuesta, más te hundes' : v.q
    const pue = preg && e.juega() && !v.mia, antes = !form.hidden; form.hidden = !pue; if (pue && (nueva || !antes)) { inp.value = ''; inp.placeholder = 'Tu respuesta más rara'; inp.focus({ preventScroll: true }) }
    const H = v.her?.[e.yo]; herr.hidden = !preg || !H; if (H) for (const x of Object.keys(her) as HerrId[]) { her[x].hidden = !H[x] && !(x === 'lastre' && v.las?.[e.yo]); her[x].disabled = !H[x] || (x === 'cambio' ? !v.mia : x === 'tinta' ? false : !!v.mia) || (x === 'lastre' && v.las?.[e.yo]); her[x].classList.toggle('on', x === 'lastre' && !!v.las?.[e.yo]); her[x].lastElementChild!.textContent = String(H[x]) }
    if (nueva || v.mia) { est.className = 'ab-est' + (v.mia && !re ? ' bien' : ''); const n = e.sala().jug.length; est.textContent = re ? (v.raras?.length ? 'También valían mucho: ' + v.raras.map((x: any) => `${x.n} (${num(x.m)} m)`).join(', ') : '') : v.mia ? `${v.mia.n}: ${num(v.mia.m)} m. ${n > 1 ? 'Esperando a los demás.' : ''}` : preg ? `Hay ${v.total} respuestas válidas` : '' }
    if (nueva) {
      tinta.hidden = true; pintaResp(); clearTimeout(tRev)
      if (v.fase === 'revela') {
        const r = v.resp[mira], u = v.suma[mira] ?? { b: 0, m: 0 }, [t, n] = veredicto(u.b), ex: Node[] = []; const ch = (x: string, c = '') => ex.push(h('span', { class: c }, x))
        if (u.rep) ch('Repetida, 30 % menos', 'mal'); if (u.ra) ch(`Racha de ${u.ra}, ${Math.min(4, u.ra - 1) * 10} % más`); if (u.x2) ch('Lastre x2', 'oro'); if (v.ev === 'doble') ch('Última bajada x2', 'oro'); if (u.ex) ch(`${EVENTOS[v.ev as 'corona'].nombre} +${u.ex} m`, 'oro'); if (u.ban?.length) ch(`Bandera +${50 * u.ban.length} m`)
        ver.className = 'ab-ver v' + (r ? n : 'n'); ver.replaceChildren(h('small', {}, r ? t : 'Sin respuesta'), h('strong', {}, r ? r.n : 'Nada esta vez'), h('b', {}, `+${num(u.m)} m`), ex.length ? h('div', {}, ex) : ''); ver.hidden = false; if (r && n >= 3) sfx.gana(); else r ? sfx.bien() : sfx.mal(); tRev = window.setTimeout(() => ver.hidden = true, 5200); setTimeout(() => { if (vivo) { sfx.hondo(); ruido(2.4, { f: 300, f2: 90, v: .5, tipo: 'lowpass' }) } }, 900)
      } else ver.hidden = true
      if (preg && ev) { cartel(EVENTOS[ev].nombre, EVENTOS[ev].desc, '#ffd23f'); sfx.cuerno() }
      pintaMetas(false)
    }
    hitos.replaceChildren(...v.cof.map((m: number) => h('i', { class: 'c' + ((v.prof[mira] ?? 0) >= m ? ' ya' : ''), style: `top:${enRegla(m)}%` })), ...v.via.map((o: any) => h('i', { class: 'h' + ((v.prof[mira] ?? 0) >= o.m ? ' ya' : ''), style: `top:${enRegla(o.m)}%;--k:${RAREZA[HALLAZGOS.find(q => q.id === o.id)!.r].c}` })), ...Object.entries(v.ban).map(([i, p]) => h('i', { class: 'b', style: `top:${enRegla(ZONAS[+i].desde)}%;--k:${color(p as string)}` })))
  }

  // --- Bucle
  let ant = performance.now(), foco = .62, zoom = 1, cam = 0, pasado = 0, tMar = 0, tBaja = 0, metOk = '', lugar = 0
  const paso = (now: number) => {
    if (!vivo) return; id = requestAnimationFrame(paso); const dt = Math.min(.1, (now - ant) / 1000), t = now / 1000; ant = now; if (!v) return
    const jug = e.sala().jug, orden = [jug.find(j => j.pid === mira) ?? jug[0], ...jug.filter(j => j.pid !== mira)], hw = e.el.clientWidth / 2 / Math.min(e.el.clientHeight / 820, e.el.clientWidth / 620), par = Math.ceil((orden.length - 1) / 2), lim = Math.min(430, hw - 80), pas = Math.min(135, (lim - 135) / Math.max(1, par - 1)), cayendo = v.fase !== 'revela' || now > tBaja
    orden.forEach((j, i) => { const ob = v.prof?.[j.pid] ?? 0; let S = subs.get(j.pid); const x = i ? (i % 2 ? 1 : -1) * (135 + Math.floor((i - 1) / 2) * Math.max(24, pas)) : 0; if (!S) { S = { pid: j.pid, nombre: j.nombre, emoji: EMO.get(j.avatar) ?? '🦊', color: color(j.pid), m: ob, x, vel: 0, listo: false, x2: false }; subs.set(j.pid, S) } const a = S.m; if (cayendo) S.m += (ob - S.m) * (1 - Math.exp(-dt * 1.35)); if (Math.abs(ob - S.m) < .6) S.m = ob; S.vel += ((S.m - a) / Math.max(.001, dt) - S.vel) * Math.min(1, dt * 9); S.x += (x - S.x) * Math.min(1, dt * 3); S.listo = !!v.ya?.includes(j.pid); S.x2 = !!v.las?.[j.pid] && v.fase !== 'revela' })
    const Y = subs.get(mira) ?? subs.get(orden[0].pid)!, re = v.fase === 'revela' || v.fase === 'fin', an = e.el.clientWidth < 720, cae = Y.vel > 40
    if (Y.m > pasado) { if (re) pasa(pasado, Y.m); pasado = Y.m } if (cae) { M.agita(Math.min(.45, Y.vel / 1500)) }
    foco += ((re ? (an ? .3 : .5) : an ? .74 : .66) - foco) * Math.min(1, dt * 2.6); zoom += ((cae ? .84 : 1) - zoom) * Math.min(1, dt * 2); cam += (Y.m - cam) * Math.min(1, dt * 6)
    M.dibuja({ subs: [...subs.values()].filter(s => jug.some(j => j.pid === s.pid)), yo: Y.pid, cof: v.cof, via: v.via, ban: v.ban, espera: v.fase === 'pregunta', foco, zoom }, cam, dt, t)
    const fa = Math.max(0, fin - now); barra.style.transform = `scaleX(${v.fase === 'pregunta' ? fa / v.dur : 0})`; caja.classList.toggle('apura', v.fase === 'pregunta' && fa < 6000)
    hB.textContent = `${num(Y.m)} m`; if (now > tMar) {
      tMar = now + 120; hZ.textContent = ZONAS[zonaDe(Y.m)].nombre; const sig = [...v.cof.map((m: number) => [m, 'Cofre']), ...v.via.map((o: any) => [o.m, 'Hallazgo']), ...ZONAS.slice(1).map(z => [z.desde, z.nombre]), [FONDO, 'Fondo del mar']].filter(x => x[0] > Y.m).sort((a: any, b: any) => a[0] - b[0])[0]; hS.textContent = sig ? `${sig[1]} a ${num(sig[0] - Y.m)} m` : 'Llegaste al fondo del mar'
      const f = jug.map(j => Math.round(subs.get(j.pid)!.m)).join() + v.fase + v.ya?.length + mira; if (f !== firma) { firma = f; pintaMar(); const l = jug.map(j => subs.get(j.pid)!).sort((a, b) => b.m - a.m), n = l.indexOf(Y) + 1; if (re && lugar && n < lugar && Y.vel > 5) { sfx.turbo(); avisa(avatar(jug.find(j => j.pid === l[n].pid)!.avatar, 'm_liso', 40), `Rebasaste a ${l[n].nombre}`, `Vas en lugar ${n} de ${l.length}`, color(l[n].pid), 2600) } lugar = n
        let ult = -9; pins.replaceChildren(...[...l].sort((a, b) => a.m - b.m).map(S => { const y = enRegla(S.m) * regla.clientHeight / 100, jun = y - ult < 20; ult = y; const x = jun ? (col = (col + 1) % 4) : (col = 0); return h('i', { class: S.pid === mira ? 'yo' : '', style: `top:${y}px;--k:${S.color};--d:${x}` }, S.emoji) })) }
      if (re && Math.abs(Y.m - (v.prof[mira] ?? 0)) < 40 && now > tBaja && metOk !== clave) { metOk = clave; pintaMetas(true) }
    }
  }; let col = 0
  id = requestAnimationFrame(paso)
  if (import.meta.env.DEV) (window as any).__ab = { subs, M, get v() { return v }, set v(x) { v = x }, pinta: () => pinta(), quieta: () => cancelAnimationFrame(id) }
  const pon = (n: any, nuevo: boolean) => {
    const mia = nuevo ? n.mia : n.fase === 'pregunta' && v?.n === n.n ? v.mia : null; v = { ...n, mia }; fin = performance.now() + n.falta
    if (n.fase === 'revela') { tBaja = performance.now() + (nuevo ? 0 : 1100); if (!nuevo) pasado = v.suma?.[mira]?.de ?? pasado }
    if (nuevo) { hechas = new Set(); clave = ''; for (const [k, m] of Object.entries(n.prof ?? {})) { const S = subs.get(k); if (S) { S.m = m as number; S.vel = 0 } } pasado = n.prof?.[mira] ?? 0; cam = pasado; lugar = 0; const cu = n.cue?.[mira]; if (cu) for (const x of n.metas) { const q = METAS.find(z => z.id === x)!; if (q.v(cu, pasado) >= q.n) hechas.add(x) } }
    pinta()
  }
  const falla = (t: string) => { est.className = 'ab-est mal'; est.textContent = t }
  return {
    sync(n) { pon(n, true) },
    msg(m) {
      if (!vivo || !v) return
      if (m.k === 'estado') pon(m, false)
      else if (m.k === 'si') { v.mia = m; sfx.bien(); pinta() }
      else if (m.k === 'no') { sfx.mal(); falla(`«${m.t}» no está en la lista. Prueba otra.`); inp.select() }
      else if (m.k === 'ya') { v.ya = [...(v.ya ?? []).filter((x: string) => x !== m.pid), m.pid]; const S = subs.get(m.pid); if (S) M.burbuja(S.x, S.m * 1.3, 10, 8); if (m.pid !== e.yo) sfx.burbuja() }
      else if (m.k === 'noya') v.ya = (v.ya ?? []).filter((x: string) => x !== m.pid)
      else if (m.k === 'otra') { v.mia = null; pinta(); est.textContent = 'Va de nuevo: la siguiente es la que cuenta' }
      else if (m.k === 'pista') { est.className = 'ab-est pista'; est.replaceChildren('Una que vale ', h('b', {}, `${num(m.m)} m`), ' empieza así: ', h('kbd', {}, m.p.replace(/_/g, '·'))); sfx.magia() }
      else if (m.k === 'apura') fin = performance.now() + m.falta
      else if (m.k === 'her') {
        v.her[m.pid] = m.her; if (m.h === 'lastre') { v.las = { ...v.las, [m.pid]: true }; tono(90, .5, { v: .6, f2: 50 }); if (m.pid === e.yo) falla('Lastre listo: esta respuesta vale doble'), est.className = 'ab-est oro' }
        if (m.h === 'tinta') { if (m.pid === e.yo) { avisa(h('span', { class: 'ab-med' }, ic('tinta', 30)), 'Tinta lanzada', 'Los demás ven manchas un rato', '#b56aff') } else if (e.juega()) { tinta.hidden = false; tinta.style.animation = 'none'; void tinta.offsetWidth; tinta.style.animation = ''; ruido(.5, { f: 500, v: .5, tipo: 'lowpass' }); avisa(h('span', { class: 'ab-med' }, ic('tinta', 30)), `Tinta de ${nombre(m.pid)}`, 'Se limpia sola en unos segundos', '#b56aff'); setTimeout(() => tinta.hidden = true, 6500) } }
        const mal = est.className, nodos = [...est.childNodes]; pinta(); if (!v.mia) { est.className = mal; est.replaceChildren(...nodos) }
      }
    },
    sala() { firma = '' }, destruye() { vivo = false; cancelAnimationFrame(id); clearTimeout(tRev); clearTimeout(tCar); M.destruye(); capa.remove() },
  }
}
