import * as T from 'three'
import { crearEscena } from '../three/escena'
import { crearAmbiente, crearMundo, arco, TEMAS, type Ambiente, type Mundo } from '../three/juguete'
import { crearMuneco, type Muneco } from '../three/muneco'
import { crearPista, puntoDe, CAE_MS, type Pista } from '../../shared/pistas'
import { nuevoCuerpo, pasoCuerpo, type Cuerpo } from '../../shared/fisica'
import { PILOTOS } from '../../shared/catalog'
import { h, ico, avatar, reloj, confeti } from '../ui'
import { sfx, tono, ruido } from '../sfx'
import type { Montar } from '../juego'
import './tropezon.css'

interface Corre { pid: string, nombre: string, av: string, color: string, m: Muneco | null, red: { t: number, e: number[] }[], x: number, y: number, z: number, a: number, v: number, fl: number, fin: number, muerto: number, fuera: boolean, eti: HTMLElement, cara: HTMLElement, est: number, modo: string, giro: number, som: number, aire: number }
const ESC = .78

export const montar: Montar = async e => {
  const E = crearEscena(e.el, { fov: 56, brillo: [.16, .5, 1], lejos: 900, trazo: { umbral: .13, lejos: 110, grosor: 1.7 } }), { s, cam } = E
  let vivo = true, v: any = null, ini = 0, hasta = 0, P: Pista | null = null, M: Mundo | null = null, A: Ambiente | null = null, extra: T.Object3D[] = [], listo = false, turno = 0, fase = ''
  const js: Corre[] = [], por = new Map<string, Corre>(), juego = e.juega(), ahora = () => performance.now() - ini, yo = () => por.get(e.yo)
  let c: Cuerpo | null = null, ck = 0, sem = 0, mira = e.yo, pisadas: number[] = [], env = 0, sim = 0, pideFin = 0, empujo = false, tiembla = 0, ant = -1, orb = 0
  const caen = new Map<number, number>(), tac = matchMedia('(pointer: coarse)').matches

  // --- Interfaz
  const capa = h('div', { class: 'tz-capa' }), titulo = h('div', { class: 'tz-tit' }), tie = h('b', {}), ronda = h('span', {}), pos = h('div', { class: 'tz-pos' }), pista = h('div', { class: 'tz-pista' }), est = h('div', { class: 'tz-est' }), centro = h('div', { class: 'tz-cen', hidden: true }), avisos = h('div', { class: 'tz-avi' }), vivos = h('div', { class: 'tz-vivos', hidden: true }), espec = h('div', { class: 'tz-esp', hidden: true }), tabla = h('div', { class: 'tz-tabla', hidden: true })
  capa.append(h('div', { class: 'tz-arr' }, ronda, tie), pista, vivos, pos, est, centro, avisos, titulo, espec, tabla); e.el.append(capa)
  const palo = h('div', { class: 'tz-palo', hidden: true }, h('i')), bS = h('button', { class: 'tz-b sal', 'aria-label': 'Brincar' }, 'Brincar'), bC = h('button', { class: 'tz-b cla', 'aria-label': 'Clavado' }, 'Clavado'); if (juego && tac) capa.append(palo, bS, bC)
  const ayuda = juego ? h('div', { class: 'tz-ayu' }, ...(tac ? ['Arrastra a la izquierda para correr. Un clavado te lanza más lejos y tumba a quien toques.'] : [h('kbd', {}, 'W A S D'), ' correr ', h('kbd', {}, 'Espacio'), ' brincar ', h('kbd', {}, 'E'), ' o clic: clavado, llega más lejos y tumba a quien toques'])) : null; if (ayuda) capa.append(ayuda)
  let tCen = 0; const grita = (t: string, sub = '', ms = 1000, cl = '') => { centro.className = 'tz-cen ' + cl; centro.replaceChildren(h('b', {}, t), sub ? h('span', {}, sub) : ''); centro.hidden = false; clearTimeout(tCen); if (ms) tCen = window.setTimeout(() => centro.hidden = true, ms) }
  const nota = (t: string) => { const x = h('div', {}, t); avisos.append(x); if (avisos.childElementCount > 3) avisos.firstChild!.remove(); setTimeout(() => x.remove(), 2800) }

  // --- Controles
  const tecla = new Set<string>(), TK: Record<string, string> = { ArrowUp: 'w', KeyW: 'w', ArrowDown: 's', KeyS: 's', ArrowLeft: 'a', KeyA: 'a', ArrowRight: 'd', KeyD: 'd' }; let salta = 0, clava = 0, giro = 0, inc = 0, jx = 0, jy = 0, idP = -1, idG = -1, gx = 0, gy = 0, px = 0, py = 0
  const kd = (x: KeyboardEvent) => { if (/INPUT|TEXTAREA/.test((x.target as HTMLElement).tagName)) return; const k = TK[x.code]; if (k) { tecla.add(k); x.preventDefault() } if (x.repeat) return; if (x.code === 'Space') { salta = .14; x.preventDefault() } if (x.code === 'KeyE' || x.code === 'ShiftLeft') clava = .14; if (!activo() && (x.code === 'ArrowRight' || x.code === 'ArrowLeft')) sigue(x.code === 'ArrowRight' ? 1 : -1) }
  const ku = (x: KeyboardEvent) => { const k = TK[x.code]; if (k) tecla.delete(k) }, ciega = () => { tecla.clear(); jx = jy = 0 }
  addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', ciega)
  const pd = (x: PointerEvent) => { const L = E.r.domElement; if (tac && juego && x.clientX < innerWidth * .5) { if (idP < 0) { idP = x.pointerId; px = x.clientX; py = x.clientY; palo.hidden = false; palo.style.left = px + 'px'; palo.style.top = py + 'px'; L.setPointerCapture(idP) } } else if (idG < 0) { idG = x.pointerId; gx = x.clientX; gy = x.clientY; mov = 0; L.setPointerCapture(idG) } }
  let mov = 0
  const pm = (x: PointerEvent) => { if (x.pointerId === idP) { const dx = x.clientX - px, dy = x.clientY - py, d = Math.hypot(dx, dy), k = Math.min(1, d / 52); jx = d ? dx / d * k : 0; jy = d ? -dy / d * k : 0; (palo.firstChild as HTMLElement).style.transform = `translate(${jx * 46}px,${-jy * 46}px)` } else if (x.pointerId === idG) { const dx = x.clientX - gx, dy = x.clientY - gy; gx = x.clientX; gy = x.clientY; mov += Math.abs(dx) + Math.abs(dy); if (mov > 6) { giro -= dx * .006; inc = Math.max(-.25, Math.min(.5, inc + dy * .003)) } } }
  const pu = (x: PointerEvent) => { if (x.pointerId === idP) { idP = -1; jx = jy = 0; palo.hidden = true } else if (x.pointerId === idG) { idG = -1; if (mov <= 6 && !tac) { if (activo()) clava = .14; else sigue(1) } else if (mov <= 6 && !activo()) sigue(1) } }
  const lz = E.r.domElement; lz.style.touchAction = 'none'; lz.addEventListener('pointerdown', pd); lz.addEventListener('pointermove', pm); lz.addEventListener('pointerup', pu); lz.addEventListener('pointercancel', pu)
  for (const [b, f] of [[bS, () => salta = .14], [bC, () => clava = .14]] as const) b.addEventListener('pointerdown', x => { x.preventDefault(); f() })
  const activo = () => { const y = yo(); return !!c && !!y && !y.fin && !y.muerto && fase === 'corre' }
  const sigue = (d: number) => { const l = js.filter(j => !j.fuera && !j.muerto && (j !== yo() || !juego)); if (!l.length) return; mira = l[(l.findIndex(j => j.pid === mira) + d + l.length) % l.length].pid }

  // --- Ronda nueva: cambia el mundo, los personajes se quedan
  const arma = async (n: any) => {
    const mio = ++turno; v = n; fase = n.fase; listo = false; tabla.hidden = true; espec.hidden = true; c = null; caen.clear(); for (const [k, t] of Object.entries(n.cae)) caen.set(+k, t as number)
    M?.quita(); A?.quita(); for (const x of extra) { x.removeFromParent() } extra = []; M = A = null
    P = crearPista(n.id, n.sem); const lo = P.tipo === 'losetas', T0 = TEMAS[P.tema], amb = await crearAmbiente(E, T0, { caja: lo ? [-15, -15, 15, 15] : [-8, 0, 8, P.meta + 10], y: lo ? -16 : 0, semilla: n.sem }); if (mio !== turno || !vivo) { amb.quita(); return } A = amb
    M = crearMundo(P.sol, P.est, T0); s.add(M.grupo); P.arcos.forEach((a, i) => { const g = arco(a.w, i ? 'META' : 'SALIDA', i ? '#ff3d6e' : '#8b5cff'); g.position.set(0, a.y, a.z); s.add(g); extra.push(g) })
    titulo.replaceChildren(h('small', {}, `Ronda ${n.r + 1} de ${n.n}${n.r === n.n - 1 && n.n > 1 ? ', vale doble' : ''}`), h('b', {}, P.nombre), h('span', {}, P.pista)); ronda.textContent = `Ronda ${n.r + 1}/${n.n}`; vivos.hidden = !lo; pista.hidden = lo; est.hidden = lo || !juego; pos.hidden = lo
    // Personajes
    await Promise.all((n.orden as string[]).map(async pid => {
      const j = e.sala().jug.find(x => x.pid === pid), u = n.u[pid]; if (!j || !u) return; let k = por.get(pid)
      if (!k) { const pil = PILOTOS.find(p => p.id === j.eq.piloto) ?? PILOTOS[0]; k = { pid, nombre: j.nombre, av: j.avatar, color: pil.color, m: null, red: [], x: 0, y: 0, z: 0, a: 0, v: 0, fl: 1, fin: 0, muerto: 0, fuera: false, eti: h('div', { class: 'tz-eti' + (pid === e.yo ? ' yo' : ''), style: `--k:${pil.color}` }, j.nombre), cara: h('button', { class: 'tz-cara' + (pid === e.yo ? ' yo' : ''), style: `--k:${pil.color}`, 'aria-label': j.nombre, onclick: () => { if (!activo()) mira = pid } }, avatar(j.avatar, 'm_liso', 30)), est: 0, modo: '', giro: 0, som: 0, aire: 0 }; por.set(pid, k); js.push(k); capa.prepend(k.eti); const m = await crearMuneco(pil, () => undefined, E.q === 'alta', j.eq.aspecto); if (!vivo) return; if (m.arma) m.arma.visible = false; m.g.scale.setScalar(ESC); m.g.rotation.order = 'YXZ'; k.m = m; s.add(m.g) }
      Object.assign(k, { x: u.e[0], y: u.e[1], z: u.e[2], a: u.e[3], v: 0, fl: 1, fin: u.fin, muerto: u.muerto, fuera: u.fuera, est: u.est, red: [], modo: '' }); k.m?.suelta(); if (k.m) k.m.g.visible = !u.fuera && !u.muerto; k.cara.classList.toggle('muerto', !!u.muerto || u.fuera)
    }))
    if (mio !== turno || !vivo) return
    pista.replaceChildren(h('i', { class: 'tz-linea' }), ...P.check.slice(1).map(q => h('i', { class: 'tz-marca', style: `left:${q[2] / P!.meta * 100}%` })), h('span', { class: 'tz-bandera' }, ico('bandera', 18)), ...(lo ? [] : js.map(j => j.cara))); vivos.replaceChildren(...(lo ? js.map(j => j.cara) : [])); for (const j of js) j.cara.style.left = ''
    const y = n.u[e.yo]; if (juego && y && !y.fin && !y.muerto && !y.fuera && fase === 'corre') { c = nuevoCuerpo(y.e[0], y.e[1], y.e[2]); c.a = y.e[3]; ck = y.ck; sem = y.e[6] }
    P.est.forEach((_, i) => { const g = M!.est[i]; g.visible = !(por.get(e.yo)?.est! & 1 << i) }); pintaEst(); giro = 0; sim = ahora() / 1000; mira = c ? e.yo : js.find(j => !j.fin && !j.muerto && !j.fuera)?.pid ?? js[0]?.pid; camOk = false; pideFin = 0; ant = 9
    await E.r.compileAsync(s, cam).catch(() => {}); if (mio !== turno || !vivo) return; listo = true; if (n.fase === 'tabla') pintaTabla(n)
  }
  const pintaEst = () => { const y = yo(); est.replaceChildren(...(P?.est ?? []).map((_, i) => h('span', { class: y && y.est & 1 << i ? 'si' : '', html: '<svg viewBox="0 0 24 24" width="34" height="34"><path d="M12 2l3 7 7 .6-5.400 4.700L18.300 21 12 17.200 5.700 21l1.700-6.700L2 9.600 9 9z"/></svg>' }))) }
  const pintaTabla = (m: any) => {
    fase = 'tabla'; espec.hidden = true; centro.hidden = true; const l = [...m.tabla], tot = [...js].sort((a, b) => m.pts[b.pid] - m.pts[a.pid]); tabla.hidden = false; const lo = P!.tipo === 'losetas'
    tabla.replaceChildren(h('h2', {}, m.ultima ? 'Final' : P!.nombre), h('ol', {}, tot.map((j, i) => { const t = l.find(x => x.pid === j.pid); return h('li', { class: j.pid === e.yo ? 'yo' : '', style: `--k:${j.color};--i:${i}` }, h('b', {}, i + 1), avatar(j.av, 'm_liso', 32), h('span', {}, j.nombre, h('small', {}, j.fuera ? 'Se fue' : lo ? t?.t ? `Aguantó ${(t.t / 1000).toFixed(1)} s` : 'No se cayó' : t?.t ? `${(t.t / 1000).toFixed(2)} s` : 'No llegó', t?.est ? `, ${t.est} ${t.est === 1 ? 'estrella' : 'estrellas'}` : '')), h('em', {}, `+${t?.g ?? 0}`), h('strong', {}, m.pts[j.pid])) })), h('p', {}, m.ultima ? '' : m.r + 2 === v.n || v.r + 2 === v.n ? 'La siguiente vale doble' : 'Viene la siguiente ronda'))
  }

  // --- Física de quien juega
  const reaparece = () => { if (!c || !P) return; const k = P.check[ck]; Object.assign(c, nuevoCuerpo(k[0] + (Math.random() - .5) * 3, k[1] + 1.4, k[2])); sem++; camOk = false; nota('De vuelta al último punto'); sfx.hondo() }
  const viva = (i: number) => { const t = caen.get(i); return t === undefined || ahora() < t + CAE_MS }
  const paso1 = (t: number) => {
    const y = yo(); if (!c || !y || !P || !M || !A) return; const corre = activo() && t > 0, k = Math.sin(giro), q = Math.cos(giro)
    const ix = (tecla.has('d') ? 1 : 0) - (tecla.has('a') ? 1 : 0) + jx, iy = (tecla.has('w') ? 1 : 0) - (tecla.has('s') ? 1 : 0) + jy
    salta = Math.max(0, salta - 1 / 60); clava = Math.max(0, clava - 1 / 60)
    const ev = pasoCuerpo(c, corre ? import.meta.env.DEV && (window as any).__tzp ? (window as any).__tzp(c, t) : { x: k * iy - q * ix, z: q * iy + k * ix, salta: salta > 0, clava: clava > 0 } : { x: 0, z: 0, salta: false, clava: false }, M.piezas, t, 1 / 60, P.tipo === 'losetas' ? s => viva(s.id!) : s => s.id !== -2)
    if (ev.salto) { salta = 0; tono(330, .16, { v: .22, f2: 720 }) } if (ev.clavado) { clava = 0; empujo = false; ruido(.25, { f: 700, f2: 2600, v: .2 }) } if (ev.trampolin) { tono(200, .4, { t: 'triangle', v: .4, f2: 1100 }); A.brillo.emit({ x: c.x, y: c.y + .2, z: c.z }, { v: [0, 5, 0], spread: 4, color: 0xffd23f, size: .22, life: .6, n: 20, g: 8 }) }
    if (ev.golpe) { sfx.golpe(); tiembla = .5; A.brillo.emit({ x: c.x, y: c.y + 1, z: c.z }, { spread: 6, color: 0xffe066, size: .3, life: .5, n: 22 }) } if (ev.cae && ev.cae > 9) { sfx.paso(); A.humo.emit({ x: c.x, y: c.y + .1, z: c.z }, { spread: 1.6, color: 0xffffff, a: .5, size: .5, grow: 1.4, life: .5, n: 8 }) }
    if (!corre) return
    for (const o of js) { if (o === y || o.fuera || o.muerto || Math.abs(o.y - c.y) > 1.3) continue; const dx = c.x - o.x, dz = c.z - o.z, d = Math.hypot(dx, dz); if (d > 1.35 || d < .001) continue; if (c.clava > .1 && !empujo && dx * Math.sin(c.a) + dz * Math.cos(c.a) < 0) { empujo = true; e.envia({ k: 'empuja', a: o.pid, r: v.r }); sfx.golpe() } if (d < .95) { const u = (.95 - d) * .55; c.x += dx / d * u; c.z += dz / d * u } }
    if (P.tipo === 'losetas') { if (c.pisa >= 0 && !caen.has(c.pisa)) { caen.set(c.pisa, t * 1000); pisadas.push(c.pisa) } if (c.y < P.fondo) { y.muerto = t * 1000; e.envia({ k: 'muere', r: v.r }); c = null; sfx.hondo(); grita('¡Te caíste!', '', 1600); setTimeout(() => { if (vivo && fase === 'corre') { sigue(1); espec.hidden = false } }, 1400) } return }
    if (c.y > -2) { const n = puntoDe(P, c.z); if (n > ck) { ck = n; tono(660, .12, { t: 'triangle', v: .2 }); tono(880, .2, { t: 'triangle', v: .2, en: .08 }) } } if (c.y < P.fondo || c.y < P.check[ck][1] - 9) reaparece()
    P.est.forEach((q, i) => { if (!(y.est & 1 << i) && Math.hypot(c!.x - q[0], c!.y + .8 - q[1], c!.z - q[2]) < 1.5) { y.est |= 1 << i; M!.est[i].visible = false; manda(true); e.envia({ k: 'est', i, r: v.r }); A!.brillo.emit({ x: q[0], y: q[1], z: q[2] }, { spread: 6, color: 0xffd23f, size: .3, life: .7, n: 30 }); sfx.moneda(); nota('Estrella: +10 puntos'); pintaEst() } })
    if (c.z > P.meta) { y.fin = t * 1000; manda(true); e.envia({ k: 'meta', r: v.r }); pideFin = performance.now(); sfx.gana(); const n = js.filter(j => j.fin && j !== y).length + 1; grita(`${n}.º lugar`, `${t.toFixed(2)} s`, 2600, n === 1 ? 'oro' : ''); if (n === 1) confeti(); setTimeout(() => { if (vivo && fase === 'corre') espec.hidden = false }, 2600) }
  }
  const manda = (ya = false) => { if (!c || !v || (!ya && env < .066)) return; env = 0; const r = (x: number) => Math.round(x * 100) / 100, m: any = { k: 'e', r: v.r, e: [r(c.x), r(c.y), r(c.z), r(c.a), r(Math.hypot(c.vx, c.vz)), (c.piso || c.aire < .12 ? 1 : 0) | (c.tumbo > 0 ? 2 : 0) | (c.clava > 0 ? 4 : 0), sem] }; if (pisadas.length) m.p = pisadas.splice(0, 8); e.envia(m) }

  const ca = new T.Vector3(), lk = new T.Vector3(), tg = new T.Vector3(), lkT = new T.Vector3(), m4 = new T.Matrix4(); let camOk = false, tLis = 0
  const cuadro = (dt: number, t: number) => {
    if (!listo || !P || !M || !A) return; const now = ahora(), tt = now / 1000, lo = P.tipo === 'losetas'
    const sg = Math.ceil(-tt); if (now < 0 && sg <= 3 && sg !== ant) { ant = sg; grita(String(sg), '', 850); sfx.semaforo() } if (now >= 0 && ant > 0) { ant = 0; if (now < 1500 && fase === 'corre') { grita('¡YA!', '', 800, 'oro'); sfx.semaforo(true) } setTimeout(() => ayuda?.remove(), 5000) }
    titulo.classList.toggle('fuera', now > -3200)
    if (c && Math.abs(sim - tt) > .5) sim = tt; while (sim + 1 / 60 <= tt) { sim += 1 / 60; if (c) paso1(sim) }
    M.posa(tt); env += dt; if (c && now > -400 && fase === 'corre') manda(); const y = yo(); if (pideFin && y?.fin && performance.now() - pideFin > 1200) { pideFin = performance.now(); e.envia({ k: 'meta', r: v.r }) }
    // Personajes
    for (const j of js) {
      if (!j.m) continue; const mio = j === y && c
      if (mio && c) { const u = Math.min(1, dt * 32); j.x += (c.x - j.x) * u; j.y += (c.y - j.y) * u; j.z += (c.z - j.z) * u; if (Math.abs(c.z - j.z) + Math.abs(c.y - j.y) > 5) { j.x = c.x; j.y = c.y; j.z = c.z } j.a = c.a; j.v = Math.hypot(c.vx - c.bx, c.vz - c.bz); j.fl = (c.piso || c.aire < .12 ? 1 : 0) | (c.tumbo > 0 ? 2 : 0) | (c.clava > 0 ? 4 : 0) }
      else if (j.red.length) { const T1 = performance.now() - 140; while (j.red.length > 2 && j.red[1].t < T1) j.red.shift(); const a = j.red[0], b = j.red[1] ?? a, salto = a.e[6] !== b.e[6]; let u = a === b ? 0 : Math.max(0, Math.min(1.4, (T1 - a.t) / (b.t - a.t))); if (salto) u = u < 1 ? 0 : 1; const li = (i: number) => a.e[i] + (b.e[i] - a.e[i]) * u; j.x = li(0); j.y = li(1); j.z = li(2); j.a = a.e[3] + Math.atan2(Math.sin(b.e[3] - a.e[3]), Math.cos(b.e[3] - a.e[3])) * u; j.v = b.e[4]; j.fl = b.e[5] }
      j.m.g.visible = !j.fuera && !(j.muerto && j.y < P.fondo + 1); if (!j.m.g.visible) continue
      const modo = j.fl & 2 ? 'tumbo' : j.fl & 4 ? 'clava' : j.fin && j.fl & 1 ? 'fiesta' : j.fl & 1 ? '' : 'aire'
      if (modo !== j.modo) { if (modo === 'tumbo') j.m.todo('muere2', { vel: 1.4 }); else if (modo === 'clava') j.m.todo('cae', { fija: true }); else if (modo === 'aire') j.m.todo('cae', { fija: true, vel: 1.4 }); else if (modo === 'fiesta') j.m.todo('cheer', { fija: true }); else { j.m.suelta(); if (j.modo === 'aire' && j.v < 2) j.m.gesto('aterriza') } j.modo = modo }
      const inc2 = modo === 'clava' ? 1.25 : 0; j.giro += (inc2 - j.giro) * Math.min(1, dt * 14); j.m.g.position.set(j.x, j.y + (j.giro > .1 ? j.giro * .28 : 0), j.z); j.m.pinta({ dt, vx: Math.sin(j.a) * j.v, vz: Math.cos(j.a) * j.v, a: j.a, f: 0, lejos: E.q === 'baja' && Math.abs(j.z - cam.position.z) > 40 }); j.m.g.rotation.x = j.giro
      if (modo === '' && j.v > 5 && (j.som -= dt) < 0) { j.som = .26; if (mio) sfx.paso(); if (Math.abs(j.z - cam.position.z) < 30) A.humo.emit({ x: j.x, y: j.y + .1, z: j.z }, { v: [0, .7, 0], spread: .5, color: 0xffffff, a: .35, size: .35, grow: .8, life: .45 }) }
      for (const f of M.falsas) if (!f.v && Math.abs(j.z - f.s.p[2]) < .75 && Math.abs(j.x - f.s.p[0]) < 1.75 && Math.abs(j.y - f.s.p[1] + 1.9) < 2.5) { f.v = .001; f.m.userData.v = [(Math.random() - .5) * 5, 5, 9]; if (Math.abs(j.z - cam.position.z) < 30) ruido(.25, { f: 420, v: .4, tipo: 'lowpass' }) }
    }
    for (const f of M.falsas) if (f.v > 0 && f.v < 3) { f.v += dt; const q = f.m.userData.v; q[1] -= 20 * dt; f.m.position.x += q[0] * dt; f.m.position.y += q[1] * dt; f.m.position.z += q[2] * dt; f.m.rotation.x += dt * 6; f.m.rotation.z += dt * q[0]; f.m.visible = f.v < 2.6 }
    M.est.forEach((g, i) => { g.rotation.y = t * 2.2; g.position.y = P!.est[i][1] + Math.sin(t * 3 + i) * .14 })
    for (const im of M.losetas) { let toca = false; im.userData.sol.forEach((x: any, k: number) => { const q = caen.get(x.id); if (q === undefined) return; const u = (now - q) / CAE_MS; if (u > 4) { if (im.userData['z' + k]) return; im.userData['z' + k] = 1 } toca = true; const ti = u < 1 ? Math.sin(t * 60 + k) * .05 * u : 0, y = u < 1 ? -.12 * Math.min(1, u * 6) : -.12 - (u - 1) ** 2 * 4; im.setMatrixAt(k, u > 4 ? m4.makeScale(0, 0, 0) : m4.makeTranslation(x.p[0] + ti, x.p[1] + y, x.p[2] + ti)); im.setColorAt(k, COL.set(im.userData.col).lerp(BLA, Math.min(.75, u))) }); if (toca) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true } }
    // Cámara
    let f = por.get(mira) ?? js[0]; if (!f) return; if ((f.fuera || (f.muerto && f !== y)) && !activo()) { sigue(1); f = por.get(mira) ?? f }
    const intro = now < -3000, vert = cam.aspect < 1, d = lo ? (vert ? 15 : 12.5) : vert ? 12 : 9.6, al = (lo ? 8.6 : 5) + inc * 9
    if (intro && !lo) { const u = Math.max(0, Math.min(1, 1 - (-now - 3000) / 5000)), zz = P.meta * (1 - u) * .92 + 2; tg.set(7 * Math.sin(u * 5), P.y1 * (1 - u) + 11, zz - 13); lkT.set(0, P.y1 * (1 - u) + 1, zz + 3); camOk = false }
    else { if (f.fin && f === y) orb += dt * .5; else orb = 0; const g = giro + (orb ? Math.PI * .8 + orb : 0), yy = f === y && f.y < -3 ? Math.max(f.y, -3) : f.y; tg.set(f.x * .8 - Math.sin(g) * d, yy + (orb ? 3 : al), f.z - Math.cos(g) * d); lkT.set(f.x * .92 + Math.sin(g) * 3, yy + 1.2, f.z + Math.cos(g) * (orb ? 0 : 3.4)) }
    if (!camOk) { ca.copy(tg); lk.copy(lkT); camOk = !intro } else { ca.lerp(tg, 1 - Math.exp(-dt * 8)); lk.lerp(lkT, 1 - Math.exp(-dt * 11)) } cam.position.copy(ca); if (tiembla > 0) { tiembla -= dt; cam.position.x += (Math.random() - .5) * tiembla * .7; cam.position.y += (Math.random() - .5) * tiembla * .7 } cam.lookAt(lk); cam.fov = vert ? 66 : 56; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); A.update(dt, t, lk)
    for (const j of js) { tg.set(j.x, j.y + 2.45, j.z); const q = tg.distanceTo(cam.position); tg.project(cam); const ve = !!j.m?.g.visible && tg.z < 1 && q < 55 && Math.abs(tg.x) < 1.05 && !intro; j.eti.style.display = ve ? '' : 'none'; if (ve) j.eti.style.transform = `translate(-50%,-100%) translate(${(tg.x + 1) / 2 * e.el.clientWidth}px,${(1 - tg.y) / 2 * e.el.clientHeight}px) scale(${Math.max(.6, Math.min(1, 15 / q))})` }
    if ((tLis += dt) > .12) {
      tLis = 0; tie.textContent = reloj(Math.max(0, hasta - performance.now())); tie.classList.toggle('poco', hasta - performance.now() < 10e3)
      if (!lo) { const o = [...js].filter(j => !j.fuera).sort((a, b) => (a.fin && b.fin ? a.fin - b.fin : a.fin ? -1 : b.fin ? 1 : b.z - a.z)), n = o.indexOf(f) + 1; pos.replaceChildren(String(n), h('sup', {}, 'º'), h('small', {}, `/${o.length}`)); for (const j of js) { j.cara.style.left = `${Math.max(0, Math.min(1, (j.fin ? P.meta : j.z) / P.meta)) * 100}%`; j.cara.style.zIndex = String(j === y ? 40 : 30 - o.indexOf(j)); j.cara.classList.toggle('muerto', j.fuera) } }
      if (!espec.hidden || !juego) { espec.hidden = false; espec.textContent = `Viendo a ${f.nombre}. ${tac ? 'Toca' : 'Haz clic'} para cambiar` } if (fase !== 'corre' || activo()) espec.hidden = true
    }
  }
  const COL = new T.Color(), BLA = new T.Color(0xffffff); let espera: any[] = [], cadena = Promise.resolve(), arranco = false
  const inicia = (n: any) => { ini = performance.now() + n.falta; hasta = performance.now() + n.resta; cadena = cadena.then(() => arma(n)).then(() => { if (!vivo) return; for (const m of espera.splice(0)) llega(m); if (!arranco) { arranco = true; E.bucle(cuadro) } }).catch(x => { console.error(x); grita('No cargó la pista', 'Sal y vuelve a entrar', 0) }) }
  const llega = (m: any) => {
    const a = por.get(m.pid)
    if (m.k === 'cae') { for (const [i, t] of m.l) if (!caen.has(i)) caen.set(i, t) }
    else if (m.k === 'meta') { if (a) { a.fin = m.t; if (m.pid === e.yo) pideFin = 0; else nota(`${a.nombre} llegó en ${m.pos}.º`) } }
    else if (m.k === 'muere') { if (a) { a.muerto = 1; a.cara.classList.add('muerto'); if (m.pid !== e.yo) nota(`${a.nombre} se cayó. Quedan ${m.quedan}`) } if (m.quedan === 1 && activo() && js.length > 1) { grita('¡Quedaste al último!', '', 2000, 'oro'); sfx.gana(); confeti() } }
    else if (m.k === 'est') { if (a && a.pid !== e.yo) { a.est |= 1 << m.i; if (A && Math.abs(a.z - cam.position.z) < 30) A.brillo.emit({ x: a.x, y: a.y + 1.4, z: a.z }, { spread: 4, color: 0xffd23f, size: .22, life: .5, n: 14 }) } }
    else if (m.k === 'resta') { hasta = performance.now() + m.ms } else if (m.k === 'fuera') { if (a) { a.fuera = true; nota(`${a.nombre} se fue`) } }
    else if (m.k === 'empujon') { if (c && c.inmune <= 0) { Object.assign(c, { vx: m.x * 8, vz: m.z * 8, vy: 5, tumbo: .7, inmune: 1.2, piso: false }); tiembla = .4; sfx.golpe(); nota(`${por.get(m.de)?.nombre ?? 'Alguien'} te tumbó`) } }
    else if (m.k === 'golpe') { if (a && A) A.brillo.emit({ x: a.x, y: a.y + 1, z: a.z }, { spread: 5, color: 0xffe066, size: .26, life: .5, n: 16 }) }
    else if (m.k === 'tabla') { hasta = performance.now() + m.resta; pintaTabla(m) }
  }
  if (import.meta.env.DEV) (window as any).__tz = { E, js, tecla, caen, get P() { return P }, get M() { return M }, get A() { return A }, get c() { return c }, get fase() { return fase }, ahora, get listo() { return listo }, salta: () => salta = .14, giro: (x: number) => giro = x, get v() { return v } }
  return {
    sync(n, nuevo) { if (v && !nuevo && n.r === v.r && n.fase === fase) { ini = performance.now() + n.falta; hasta = performance.now() + n.resta; for (const j of js) { const u = n.u[j.pid]; if (u) { j.fin ||= u.fin; j.muerto ||= u.muerto; j.fuera = u.fuera } } for (const [k, t] of Object.entries(n.cae)) if (!caen.has(+k)) caen.set(+k, t as number); return } inicia(n) },
    msg(m) {
      if (m.k === 'ronda') return inicia(m)
      if (m.k === 'e') { const t = performance.now(); for (const [pid, x] of Object.entries(m.a as Record<string, number[]>)) { const j = por.get(pid); if (!j || (pid === e.yo && c)) continue; j.red.push({ t, e: x }); if (j.red.length > 12) j.red.shift() } return }
      if (listo) llega(m); else espera.push(m)
    },
    destruye() { vivo = false; removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', ciega); clearTimeout(tCen); E.destruye(); capa.remove() },
  }
}
