import * as T from 'three'
import { crearEscena } from '../three/escena'
import { crearCircuito } from '../three/circuito'
import { crearKart, type KartVis } from '../three/kart'
import { ANCHO } from '../three/trazo'
import { nuevoKart, paso, golpea, roce, conduce, type Kart, type Mando } from './fisica'
import { PILOTOS, KARTS } from '../../shared/catalog'
import { h, ico, avatar, crono, confeti } from '../ui'
import { sfx, motor } from '../sfx'
import type { Montar } from '../juego'
import './carreras.css'

interface Auto { pid: string, nombre: string, bot: number, vis: KartVis, k: Kart | null, red: { t: number, e: number[] }[], x: number, z: number, y: number, a: number, v: number, prog: number, slip: number, giro: number, fl: number, trompo: number, meta: number, fuera: boolean, eti: HTMLElement, pil: typeof PILOTOS[0], sem: number, usa: number, pide?: number }
const ICO: Record<string, string> = { Escudo: 'M12 3l8 3v6c0 5-3.500 8-8 9.500C7.500 20 4 17 4 12V6z', Portal: 'M12 3a9 9 0 100 18 9 9 0 000-18M12 7a5 5 0 105 5M12 11v2', Terremoto: 'M2 15l4-6 3 5 3-9 3 11 3-6 4 5M3 20h18', 'Turbo doble': 'M4 6l7 6-7 6zM12 6l7 6-7 6z', Aceite: 'M12 3c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11z', Fantasma: 'M5 20V11a7 7 0 0114 0v9l-3-2-2 2-2-2-2 2-2-2zM10 11v.5M14 11v.5', Rayo: 'M13 2L5 14h6l-1 8 8-12h-6z', Imán: 'M5 4h4v8a3 3 0 006 0V4h4v8a7 7 0 01-14 0zM5 8h4M15 8h4' }

export const montar: Montar = async e => {
  const s0 = e.sala(), E = crearEscena(e.el, { fov: 62, brillo: [.18, .5, 1.1], lejos: 900, trazo: { umbral: .13, lejos: 130, grosor: 1.8 } }), { s, cam } = E
  const capa = h('div', { class: 'ca-capa' }); e.el.append(capa); let vivo = true, C: Awaited<ReturnType<typeof crearCircuito>>, v: any = null, ini = 0, finJuego = false
  const autos: Auto[] = [], por = new Map<string, Auto>(), yo = () => por.get(e.yo), ahora = () => performance.now() - ini
  const host = () => e.sala().jug.find(j => !j.bot && j.ok)?.pid === e.yo
  const ev = (a: Auto, t: string, p: number[] = [], al?: string) => { e.envia({ k: 'ev', t, p, a: al, de: a.pid === e.yo ? undefined : a.pid }) }

  // --- Interfaz
  const posT = h('b', { class: 'ca-pos' }), vueT = h('span', { class: 'ca-vue' }), tieT = h('span', { class: 'ca-tie' }), lista = h('ol', { class: 'ca-lis' }), vel = h('b', {}, '0'), centro = h('div', { class: 'ca-cen', hidden: true }), rev = h('div', { class: 'ca-rev', hidden: true }, 'Vas en sentido contrario'), mapa = h('canvas', { class: 'ca-map', width: 360, height: 300 }), avisos = h('div', { class: 'ca-avi' })
  const pil0 = PILOTOS.find(x => x.id === s0.jug.find(j => j.pid === e.yo)?.eq.piloto) ?? PILOTOS[0], aro = h('i'), bPod = h('button', { class: 'ca-pod', 'aria-label': `Poder: ${pil0.poder}`, style: `--k:${pil0.color}` }, aro, h('span', { class: 'ico', html: `<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="${ICO[pil0.poder]}"/></svg>` })), podN = h('small', { class: 'ca-pn' }, pil0.poder), deriva = h('i')
  const tac = matchMedia('(pointer: coarse)').matches, tecla = new Set<string>(), bt = (cl: string, k: string, ...c: any[]) => { const b = h('button', { class: 'ca-t ' + cl, 'aria-label': k }, ...c); const on = (x: Event) => { x.preventDefault(); tecla.add(k); b.classList.add('on') }, off = () => { tecla.delete(k); b.classList.remove('on') }; b.addEventListener('pointerdown', x => { b.setPointerCapture(x.pointerId); on(x) }); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('contextmenu', x => x.preventDefault()); return b }
  const juego = e.juega()
  capa.append(h('div', { class: 'ca-izq' }, posT, vueT, tieT), lista, mapa, centro, rev, avisos, h('div', { class: 'ca-vel', hidden: !juego }, vel, h('small', {}, 'km/h'), h('span', { class: 'ca-der' }, deriva)), ...(juego ? [h('div', { class: 'ca-podc' }, bPod, podN)] : []))
  if (juego && tac) capa.append(h('div', { class: 'ca-tac' }, bt('iz', 'izq', ico('volver', 34)), bt('de', 'der', ico('volver', 34))), bt('dr', 'drift', 'Derrape'), bt('fr', 'freno', 'Freno'))
  const ayuda = juego ? h('div', { class: 'ca-ayu' }, tac ? 'El kart acelera solo. Mantén Derrape en las curvas y suéltalo para ganar turbo.' : 'Flechas o WASD para manejar. Espacio en las curvas para derrapar: suéltalo cuando salgan chispas y tendrás turbo. E o Enter usa tu poder.') : null; if (ayuda) capa.append(ayuda)
  let tCen = 0; const grita = (t: string, sub = '', ms = 900, cl = '') => { centro.className = 'ca-cen ' + cl; centro.replaceChildren(h('b', {}, t), sub ? h('span', {}, sub) : ''); centro.hidden = false; clearTimeout(tCen); if (ms) tCen = window.setTimeout(() => centro.hidden = true, ms) }
  const nota = (t: string) => { const x = h('div', {}, t); avisos.append(x); if (avisos.childElementCount > 3) avisos.firstChild!.remove(); setTimeout(() => x.remove(), 2600) }
  const TK: Record<string, string> = { ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'freno', KeyS: 'freno', ArrowLeft: 'izq', KeyA: 'izq', ArrowRight: 'der', KeyD: 'der', Space: 'drift', ShiftLeft: 'drift', KeyE: 'poder', Enter: 'poder', KeyX: 'poder' }
  const kd = (x: KeyboardEvent) => { const k = TK[x.code]; if (!k || /INPUT|TEXTAREA/.test((x.target as HTMLElement).tagName)) return; x.preventDefault(); if (x.repeat) return; if (k === 'poder') poder(yo()); else tecla.add(k); if (k === 'gas' && gasEn < 0) gasEn = ahora() }, ku = (x: KeyboardEvent) => { const k = TK[x.code]; if (k) { tecla.delete(k); if (k === 'gas' && ahora() < 0) gasEn = -1e9 } }, ciega = () => tecla.clear()
  let gasEn = -1e9; addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', ciega); bPod.addEventListener('pointerdown', x => { x.preventDefault(); poder(yo()) })

  // --- Poderes: quien los usa avisa; cada quien aplica los golpes a sus propios karts
  const manchas: { m: T.Mesh, x: number, z: number, vence: number, de: string }[] = [], rayos: { m: T.Mesh, v: number }[] = [], ondas: { m: T.Mesh, t: number }[] = [], imanes = new Map<string, { a: string, t: number }>()
  const orden = () => [...autos].sort((a, b) => (a.meta && b.meta ? a.meta - b.meta : a.meta ? -1 : b.meta ? 1 : b.prog - a.prog))
  const mios = (a?: Auto): a is Auto & { k: Kart } => !!a?.k
  function poder(a?: Auto) {
    if (!mios(a) || a.k.poder < 1 || ahora() < 0 || a.meta || a.k.trompo > 0) return; const k = a.k, t = C.t, p = a.pil.poder
    if (p === 'Rayo') { const l = orden().find(x => x !== a && !x.meta && !x.fuera); if (!l) return; ev(a, 'rayo', [], l.pid) }
    else if (p === 'Imán') { const o = orden(), l = o[o.indexOf(a) - 1]; if (!l || l.meta || l.prog - k.prog > 90) { if (a.pid === e.yo) nota('No hay nadie delante a tiro'); return } ev(a, 'iman', [], l.pid) }
    else if (p === 'Portal') { const d = t.en(k.s + 40), x0 = k.x, z0 = k.z; k.x = d.x - d.tz * k.lat * .5; k.z = d.z + d.tx * k.lat * .5; k.a = Math.atan2(d.tx, d.tz); k.s = (k.s + 40) % t.L; k.lat *= .5; k.prog += 40; k.v = Math.max(k.v, 20); k.der = 0; a.sem++; ev(a, 'portal', [x0, z0, k.x, k.z]) }
    else if (p === 'Turbo doble') { k.turbo = 1.3; setTimeout(() => { if (vivo && k.trompo <= 0) k.turbo = Math.max(k.turbo, 1.4) }, 1900); ev(a, 'turbo') }
    else if (p === 'Escudo') { k.escudo = 5; ev(a, 'escudo') } else if (p === 'Fantasma') { k.fant = 6; ev(a, 'fantasma') } else if (p === 'Terremoto') ev(a, 'terremoto', [k.x, k.z]); else if (p === 'Aceite') ev(a, 'aceite', [k.s, k.lat])
    k.poder = 0; if (a.pid === e.yo) e.envia({ k: 'pod' })
  }
  const alturaEn = (x: number, z: number, sg: number) => { const q = C.t.proy(x, z, sg, 30); return C.t.en(q.s).y }
  const evento = (m: any) => {
    const a = por.get(m.de), b = m.a ? por.get(m.a) : undefined; if (!a || !C) return; const p = m.p ?? [], soy = m.de === e.yo, meto = (x: Auto, modo: 'trompo' | 'lento', t: number) => { if (mios(x) && golpea(x.k, modo, t)) { if (x.pid === e.yo) { tiembla = .7; sfx.choque() } } }
    if (m.t === 'rayo' && b) { const g = new T.Mesh(new T.CylinderGeometry(.5, .12, 60, 6, 9), new T.MeshBasicMaterial({ color: new T.Color(2, 3.4, 3.6), transparent: true })); const q = g.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const y = q.getY(i); if (Math.abs(y) < 29) { const w = Math.sin(y * 1.7) * 1.6 + Math.sin(y * 4.1); q.setX(i, q.getX(i) + w) } } g.position.set(b.x, b.y + 30, b.z); s.add(g); rayos.push({ m: g, v: .45 }); C.brillo.emit({ x: b.x, y: b.y + 1, z: b.z }, { spread: 9, color: 0x7ff6ff, size: .4, life: .8, n: 50, g: 6 }); sfx.boom(); meto(b, 'trompo', 1.5); nota(b.pid === e.yo ? `¡${a.nombre} te lanzó un rayo!` : `Rayo de ${a.nombre} sobre ${b.nombre}`) }
    else if (m.t === 'iman' && b) { imanes.set(a.pid, { a: b.pid, t: 2.6 }); if (mios(a)) a.k.turbo = 2.2; if (b.pid === e.yo) nota(`¡${a.nombre} te enganchó!`); sfx.magia() }
    else if (m.t === 'terremoto') { const g = new T.Mesh(new T.RingGeometry(.8, 1, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: new T.Color(2.2, 1, .3), transparent: true, side: T.DoubleSide, depthWrite: false })); g.position.set(a.x, a.y + .4, a.z); s.add(g); ondas.push({ m: g, t: 0 }); C.humo.emit({ x: a.x, y: a.y + .3, z: a.z }, { v: [0, 4, 0], spread: 9, color: 0x8a7050, a: .5, size: 2, grow: 3, life: 1.2, n: 30 }); sfx.boom(); for (const x of autos) if (x !== a && Math.hypot(x.x - p[0], x.z - p[1]) < 24) { if (mios(x)) x.k.salto = .22; meto(x, 'lento', 2); if (x.pid === e.yo) nota(`¡Terremoto de ${a.nombre}!`) } }
    else if (m.t === 'aceite') for (let i = 0; i < 3; i++) { const q = C.t.en(p[0] - 5 - i * 4.5), l = Math.max(-5, Math.min(5, p[1] + [0, 1.9, -1.9][i])), g = new T.Mesh(new T.CircleGeometry(1.5, 22).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x0b0a12, roughness: .05, metalness: .8, transparent: true, opacity: .92 })); const x = q.x - q.tz * l, z = q.z + q.tx * l; g.position.set(x, q.y + .09, z); g.scale.x = 1.3; s.add(g); manchas.push({ m: g, x, z, vence: ahora() + 22e3, de: a.pid }) }
    else if (m.t === 'portal') { for (const [x, z] of [[p[0], p[1]], [p[2], p[3]]]) C.brillo.emit({ x, y: a.y + 1, z }, { spread: 6, color: 0xb06cff, size: .5, life: .8, n: 45 }); a.sem++; sfx.magia() } else if (m.t === 'turbo') { if (soy) sfx.turbo() } else sfx.magia()
    if (soy && ['escudo', 'fantasma', 'turbo'].includes(m.t)) nota(`${a.pil.poder} activado`)
  }

  // --- Carga
  let ruido: ReturnType<typeof motor> | null = null, tiembla = 0, mira = e.yo, orb = 0
  const carga = async () => {
    C = await crearCircuito(E, v.pista); const L: string[] = v.orden
    await Promise.all(L.map(async (pid, i) => { const j = e.sala().jug.find(x => x.pid === pid) ?? s0.jug.find(x => x.pid === pid); if (!j) return; const pil = PILOTOS.find(p => p.id === j.eq.piloto) ?? PILOTOS[0], vis = await crearKart(pil, KARTS.find(k => k.id === j.eq.kart)?.valor ?? '#e0322b', j.eq.aspecto); if (!vivo) return
      const k = nuevoKart(C.t, i, pil), eti = h('div', { class: 'ca-eti', style: `--k:${pil.color}` }, j.nombre); if (pid !== e.yo) capa.prepend(eti)
      const a: Auto = { pid, nombre: j.nombre, bot: j.bot, vis, k: null, red: [], x: k.x, z: k.z, y: C.t.en(k.s).y, a: k.a, v: 0, prog: k.prog, slip: 0, giro: 0, fl: 0, trompo: 0, meta: v.metas?.[pid] ?? 0, fuera: false, eti, pil, sem: 0, usa: 4 + Math.random() * 6 }; const g = v.autos?.[pid]; if (g?.length) { a.red.push({ t: performance.now(), e: g }); Object.assign(a, { x: g[0], z: g[1], a: g[2], v: g[3], prog: g[6] }) }
      if (pid === e.yo) { a.k = k; if (g?.length) retoma(a) } autos.push(a); por.set(pid, a); s.add(vis.grupo) }))
    autos.sort((a, b) => L.indexOf(a.pid) - L.indexOf(b.pid)); if (!vivo) return
    await E.r.compileAsync(s, cam).catch(() => {}); if (juego) { ruido = motor() } else mira = L[0]
  }
  const retoma = (a: Auto) => { const k = nuevoKart(C.t, 0, a.pil); Object.assign(k, { x: a.x, z: a.z, a: a.a, v: a.v, prog: a.prog }); k.s = ((a.prog % C.t.L) + C.t.L) % C.t.L; const q = C.t.proy(k.x, k.z, k.s, 40); k.s = q.s; k.lat = q.lat; a.k = k }

  // --- Física a paso fijo
  const llego = new Set<string>(); let env = 0, semf = 9, acu = 0
  const simula = (dt: number) => {
    const now = ahora(), motorBots = host(); const T0 = C.t
    for (const a of autos) {
      if (a.bot && motorBots && !a.k) retoma(a); if (!mios(a)) continue; const k = a.k; let m: Mando
      const f = a.pid === e.yo && !a.meta ? null : a
      if (!f) { const g = tecla.has('gas') || (tac && !tecla.has('freno')); m = { gas: g, freno: tecla.has('freno'), giro: (tecla.has('izq') ? 1 : 0) - (tecla.has('der') ? 1 : 0), drift: tecla.has('drift') } }
      else {
        const niv = a.bot || 2; m = conduce(k, T0, niv, autos.indexOf(a), now / 1000, manchas.filter(x => x.de !== a.pid).map(x => { const q = T0.proy(x.x, x.z, k.s, 20); return q }).concat(autos.filter(x => x !== a).map(x => ({ s: ((x.prog % T0.L) + T0.L) % T0.L, lat: 9, i: 0 }))))
        if (a.meta) m = { gas: k.v < 15, freno: k.v > 17, giro: m.giro, drift: false }
        else { const y = [...e.sala().jug.filter(j => !j.bot).map(j => por.get(j.pid)?.prog ?? 0)].reduce((p, c) => Math.max(p, c), -1e9), dif = k.prog - y; k.f = [0, .86, .94, 1][niv] * (1 - Math.max(-.07, Math.min(.07, dif / 700))); if (k.poder >= 1 && now > 3000) { a.usa -= dt; const cerca = autos.some(x => x !== a && Math.hypot(x.x - k.x, x.z - k.z) < 18), recto = Math.abs(T0.en(k.s + 25).k) < .015, pw = a.pil.poder; if (a.usa < 0 && (pw === 'Terremoto' || pw === 'Escudo' ? cerca : pw === 'Aceite' ? autos.some(x => x.prog < k.prog && k.prog - x.prog < 25) : pw === 'Rayo' || pw === 'Imán' ? orden()[0] !== a : recto)) { poder(a); a.usa = 1 + Math.random() * (7 - niv * 2) } } }
      }
      if (now < 0) { k.v = 0; continue }
      if (k.poder < 1 && !a.meta) { const p = k.poder; k.poder = Math.min(1, p + dt / a.pil.recarga); if (k.poder >= 1 && a.pid === e.yo) sfx.pop() }
      const im = imanes.get(a.pid); if (im) { im.t -= dt; const b = por.get(im.a); if (b && Math.hypot(b.x - k.x, b.z - k.z) < 3.2) { ev(a, 'golpe', [], b.pid); imanes.delete(a.pid) } else if (im.t <= 0) imanes.delete(a.pid) }
      const vuelta = Math.floor(k.prog / T0.L), r = paso(k, m, T0, dt), soy = a.pid === e.yo
      if (r.sale && soy) { sfx.turbo(); if (now >= 0) e.envia({ k: 'der' }) } if (r.choque > 6 && k.golpe > .28) { C.brillo.emit({ x: k.x, y: a.y + .6, z: k.z }, { v: [0, 2, 0], spread: 5, color: 0xffc060, size: .12, life: .5, g: 9, n: 16 }); if (soy) { sfx.choque(); tiembla = Math.min(.6, r.choque / 40) } }
      for (const p of C.turbos) { let d = Math.abs(p.s - k.s); d = Math.min(d, T0.L - d); if (d < 2.8 && Math.abs(p.lat - k.lat) < 2.2 && k.turbo < .9) { k.turbo = 1.05; if (soy) sfx.turbo() } }
      for (const c of C.cristales) if (!c.fuera && Math.hypot(c.x - k.x, c.z - k.z) < 1.9) { c.fuera = 7; k.poder = Math.min(1, k.poder + .2); C.brillo.emit({ x: c.x, y: c.y, z: c.z }, { spread: 5, color: 0x45e6ff, size: .2, life: .5, n: 14 }); if (soy) sfx.moneda() }
      if (k.fant <= 0) for (const w of manchas) if (w.de !== a.pid && Math.hypot(w.x - k.x, w.z - k.z) < 1.9 && k.trompo <= 0) { if (golpea(k, 'trompo', 1.2) && soy) { sfx.choque(); nota('¡Pisaste aceite!') } w.vence = 0 }
      for (const o of autos) if (o !== a) { const q = o.k ?? o; const ro = roce(k, { x: q.x, z: q.z, v: q.v, a: q.a, peso: o.pil.peso, escudo: o.k ? o.k.escudo > 0 : !!(o.fl & 2), fant: o.k ? o.k.fant > 0 : !!(o.fl & 4) }); if (ro > 4 && soy) { sfx.choque(); tiembla = .25 } }
      if (Math.floor(k.prog / T0.L) > vuelta && soy) { const n = Math.floor(k.prog / T0.L) + 1; if (n > 1 && n <= v.vueltas) { grita(n === v.vueltas ? '¡Última vuelta!' : `Vuelta ${n}`, '', 1400); sfx.bien() } }
      if (!a.meta && k.prog >= T0.L * v.vueltas) { a.meta = now; e.envia({ k: 'meta', de: soy ? undefined : a.pid }); if (soy) { sfx.gana(); setTimeout(() => { if (a.meta && vivo) { const n = orden().indexOf(a) + 1; grita(`${n}.º lugar`, crono(a.meta), 0, n === 1 ? 'oro' : ''); if (n === 1) confeti() } }, 200) } }
    }
    env += dt; if (env > .066 && now > -500) { env = 0; const l: [string, number[]][] = []; for (const a of autos) if (mios(a)) { const k = a.k, r = (x: number, d = 100) => Math.round(x * d) / d; l.push([a.pid, [r(k.x), r(k.z), r(k.a, 1000), r(k.v), r(k.slip), (k.turbo > 0 ? 1 : 0) | (k.escudo > 0 ? 2 : 0) | (k.fant > 0 ? 4 : 0) | (k.trompo > 0 ? 8 : 0) | (k.der ? 16 : 0) | (k.carga > 1.75 ? 32 : k.carga > .8 ? 64 : 0), r(k.prog), r(k.giro), a.sem]]); if (a.meta && !llego.has(a.pid) && now - a.meta > (a.pide ?? 0) + 900) { a.pide = now - a.meta; e.envia({ k: 'meta', de: a.pid === e.yo ? undefined : a.pid }) } } if (l.length) e.envia({ k: 'e', l }) }
  }

  const ca = new T.Vector3(), lk = new T.Vector3(), tg = new T.Vector3(), dir = new T.Vector3(); let camOk = false, tLis = 0, gmap: ImageData | null = null
  const dibujaMapa = () => {
    const g = mapa.getContext('2d')!, P = C.t.P; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of P) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z) } const e1 = Math.min(320 / (x1 - x0), 260 / (z1 - z0)), X = (x: number) => 180 - (x - (x0 + x1) / 2) * e1, Y = (z: number) => 150 - (z - (z0 + z1) / 2) * e1
    if (!gmap) { g.lineJoin = 'round'; g.beginPath(); P.forEach(p => g.lineTo(X(p.x), Y(p.z))); g.closePath(); g.strokeStyle = '#081619'; g.lineWidth = 20; g.stroke(); g.strokeStyle = '#fff3d6'; g.lineWidth = 11; g.stroke(); g.fillStyle = '#ff5d3b'; g.fillRect(X(P[0].x) - 4, Y(P[0].z) - 12, 8, 24); gmap = g.getImageData(0, 0, 360, 300) } g.putImageData(gmap, 0, 0)
    for (const a of [...autos].reverse()) { const soy = a.pid === mira; g.beginPath(); g.arc(X(a.x), Y(a.z), soy ? 14 : 10, 0, 7); g.fillStyle = a.pil.color; g.fill(); g.lineWidth = soy ? 5 : 3; g.strokeStyle = soy ? '#fff' : '#081619'; g.stroke() }
  }
  const cuadro = (dt: number, t: number) => {
    if (!v || !C || !autos.length) return; const now = ahora()
    const sg = Math.ceil(-now / 1000); if (now < 0 && sg <= 3 && sg !== semf) { semf = sg; grita(String(sg), '', 850); sfx.semaforo() }
    if (now >= 0 && semf > 0) { const tarde = now < 1500; semf = 0; if (tarde) { grita('¡YA!', '', 900, 'oro'); sfx.semaforo(true); const k = yo()?.k; if (k && gasEn > -900 && gasEn < 0) { k.turbo = 1.1; nota('¡Salida perfecta!') } if (k && tac) k.turbo = .4; ayuda?.remove() } }
    acu += dt; while (acu > 1 / 60) { acu -= 1 / 60; simula(1 / 60) }
    for (const a of autos) {
      if (mios(a)) { const k = a.k, u = Math.min(1, dt * 60); a.x += (k.x - a.x) * u; a.z += (k.z - a.z) * u; a.a = k.a; a.v = k.v; a.prog = k.prog; a.slip = k.slip; a.giro = k.giro; a.fl = (k.turbo > 0 ? 1 : 0) | (k.escudo > 0 ? 2 : 0) | (k.fant > 0 ? 4 : 0) | (k.trompo > 0 ? 8 : 0) | (k.der ? 16 : 0) | (k.carga > 1.75 ? 32 : k.carga > .8 ? 64 : 0); a.trompo = k.trompo }
      else if (a.red.length) { const T1 = performance.now() - 130; while (a.red.length > 2 && a.red[1].t < T1) a.red.shift(); const p = a.red[0], q = a.red[1] ?? p, salto = q.e[8] !== p.e[8]; let u = q === p ? 0 : (T1 - p.t) / (q.t - p.t); u = Math.max(0, Math.min(1.8, u)); if (salto) u = u < 1 ? 0 : 1; const li = (i: number) => p.e[i] + (q.e[i] - p.e[i]) * u, da = Math.atan2(Math.sin(q.e[2] - p.e[2]), Math.cos(q.e[2] - p.e[2])); a.x = li(0); a.z = li(1); a.a = p.e[2] + da * u; a.v = li(3); a.slip = li(4); a.prog = li(6); a.giro = li(7); a.fl = q.e[5]; a.trompo = a.fl & 8 ? (a.trompo || 1.2) - dt : 0 }
      const w = C.t.en(a.prog), sin = Math.sin(a.a), cos = Math.cos(a.a), av = sin * w.tx + cos * w.tz; a.y += (w.y - a.y) * Math.min(1, dt * 18); a.vis.grupo.position.set(a.x, a.y + .06, a.z); a.vis.grupo.rotation.y = a.a
      a.vis.pinta({ v: a.v, giro: a.giro, slip: a.slip, y: a.y, pitch: Math.atan(w.py) * av, dt, turbo: !!(a.fl & 1), escudo: !!(a.fl & 2), fant: !!(a.fl & 4), trompo: a.trompo, salto: a.k?.salto ?? 0 })
      if (Math.hypot(a.x - cam.position.x, a.z - cam.position.z) < 90) { const at = (l: number, b: number, y = .12) => ({ x: a.x - sin * b - cos * l, y: a.y + y, z: a.z - cos * b + sin * l }); if (a.fl & 16) for (const l of [-1, 1]) { C.humo.emit(at(l, 1), { v: [0, .8, 0], spread: .7, color: v.pista === 1 ? 0x9a7bff : 0xdedede, a: .22, size: .7, grow: 1.8, life: .7 }); const col = a.fl & 32 ? 0xff7a1a : a.fl & 64 ? 0x3aa8ff : 0; if (col) C.brillo.emit(at(l, 1.1), { v: [-sin * 4, 3, -cos * 4], spread: 2.6, color: col, size: .17, life: .35, n: 3, g: 8 }) } if (a.fl & 1) C.brillo.emit(at(0, 2.1, .6), { v: [-sin * 6, .5, -cos * 6], spread: 1.4, color: 0xff8a2a, size: .5, grow: -.8, life: .35, n: 2 }); if (a.v > 8 && a.k && Math.abs(a.k.lat) > ANCHO / 2 + .4) C.humo.emit(at(0, 1.2), { v: [0, 1.4, 0], spread: 1, color: C.A.suelo2, a: .4, size: .6, grow: 1.6, life: .7 }) }
    }
    for (let i = manchas.length; i--;) if (manchas[i].vence < now) { s.remove(manchas[i].m); manchas.splice(i, 1) } for (let i = rayos.length; i--;) { const r = rayos[i]; r.v -= dt; r.m.visible = Math.random() > .25; if (r.v < 0) { s.remove(r.m); rayos.splice(i, 1) } } for (let i = ondas.length; i--;) { const o = ondas[i]; o.t += dt; o.m.scale.setScalar(1 + o.t * 40); (o.m.material as T.MeshBasicMaterial).opacity = 1 - o.t / .6; if (o.t > .6) { s.remove(o.m); ondas.splice(i, 1) } }
    // Cámara
    const f = por.get(mira) ?? autos[0], rap = Math.min(1, Math.abs(f.v) / 34); dir.set(Math.sin(f.a), 0, Math.cos(f.a)); const intro = !juego || now > -3200 ? 0 : 1, vert = cam.aspect < 1
    if (f.meta || intro) { orb += dt * .5; const an = f.a + (intro ? Math.PI * (.35 + orb * .5) : 2.4 + orb); tg.set(f.x + Math.sin(an) * 6.5, f.y + 2.4, f.z + Math.cos(an) * 6.5); lk.set(f.x, f.y + 1, f.z) } else { const d = (vert ? 7.6 : 6.3) + rap * 1.2; tg.set(f.x - dir.x * d + dir.z * f.slip * -1.6, f.y + (vert ? 3.6 : 2.75), f.z - dir.z * d + dir.x * f.slip * 1.6); lk.set(f.x + dir.x * 6, f.y + 1.1, f.z + dir.z * 6) }
    if (!camOk || ca.distanceTo(tg) > 26) { ca.copy(tg); camOk = true } else { ca.lerp(tg, 1 - Math.exp(-dt * (f.meta || intro ? 3 : 9))) } cam.position.copy(ca); const pg = C.t.proy(ca.x, ca.z, ((f.prog % C.t.L) + C.t.L) % C.t.L, 12); cam.position.y = Math.max(cam.position.y, C.t.en(pg.s).y + 1.1); if (tiembla > 0) { tiembla -= dt; cam.position.x += (Math.random() - .5) * tiembla * .8; cam.position.y += (Math.random() - .5) * tiembla * .8 } cam.lookAt(lk); const fv = (vert ? 74 : 60) + rap * 11 + (f.fl & 1 ? 13 : 0); cam.fov += (fv - cam.fov) * Math.min(1, dt * 5); cam.updateProjectionMatrix(); cam.updateMatrixWorld()
    C.update(dt, t, lk)
    for (const a of autos) { if (a.pid === e.yo) continue; tg.set(a.x, a.y + 2.5, a.z); const d = tg.distanceTo(cam.position); tg.project(cam); const ve = tg.z < 1 && d < 70 && Math.abs(tg.x) < 1.1; a.eti.style.display = ve ? '' : 'none'; if (ve) a.eti.style.transform = `translate(-50%,-100%) translate(${(tg.x + 1) / 2 * e.el.clientWidth}px,${(1 - tg.y) / 2 * e.el.clientHeight}px) scale(${Math.max(.65, Math.min(1, 20 / d))})` }
    const y = yo()?.k; if (y) { ruido?.pon(Math.abs(y.v), tecla.has('gas') || tac); vel.textContent = String(Math.round(Math.abs(y.v) * 4.3)); aro.style.setProperty('--p', String(y.poder * 100)); bPod.classList.toggle('listo', y.poder >= 1); deriva.style.width = `${Math.min(1, y.carga / 1.75) * 100}%`; deriva.style.background = y.carga > 1.75 ? '#ff7a1a' : y.carga > .8 ? '#3aa8ff' : '#fff'; const w = C.t.en(y.s); rev.hidden = !(y.v > 4 && Math.sin(y.a) * w.tx + Math.cos(y.a) * w.tz < -.45) }
    if ((tLis += dt) > .16) { tLis = 0; const o = orden(), n = o.indexOf(f) + 1; if (!juego && !finJuego && f !== o[0] && mira === ultLider) mira = o[0].pid; ultLider = o[0].pid; posT.replaceChildren(String(n), h('sup', {}, 'º'), h('small', {}, `/${o.length}`)); vueT.textContent = `Vuelta ${Math.max(1, Math.min(v.vueltas, Math.floor(f.prog / C.t.L) + 1))} de ${v.vueltas}`; tieT.textContent = crono(Math.max(0, f.meta || now)); lista.replaceChildren(...o.map((a, i) => h('li', { class: (a.pid === mira ? 'yo' : '') + (Math.abs(i - n + 1) < 2 ? ' cerca' : ''), style: `--k:${a.pil.color}`, onclick: () => { if (!e.juega() || yo()?.meta) mira = a.pid } }, h('b', {}, i + 1), avatar(e.sala().jug.find(j => j.pid === a.pid)?.avatar ?? '', 'm_liso', 26), h('span', {}, a.nombre), a.meta ? h('small', {}, crono(a.meta)) : a === f || now < 0 ? '' : h('small', { class: a.prog > f.prog ? 'del' : 'tras' }, `${Math.min(99, Math.abs(a.prog - f.prog) / Math.max(18, (Math.abs(a.v) + Math.abs(f.v)) / 2)).toFixed(1)} s`)))); dibujaMapa() }
  }
  let ultLider = '', espera: any[] = []
  if (import.meta.env.DEV) (window as any).__ca = { E, autos, tecla, cuadro, get C() { return C }, ahora, poder: () => poder(yo()), set ini(x: number) { ini = x }, get ini() { return ini } }
  return {
    sync(n, nuevo) {
      ini = performance.now() + n.falta; if (v && !nuevo) { v.metas = n.metas; for (const a of autos) a.meta ||= n.metas[a.pid] ?? 0; return } v = n
      carga().then(() => { if (!vivo) return; for (const m of espera.splice(0)) evento(m); E.bucle(cuadro) }).catch(x => { console.error(x); grita('No cargó la pista', 'Sal y vuelve a entrar', 0) })
    },
    msg(m) {
      if (m.k === 'e') { const t = performance.now(); for (const [pid, x] of Object.entries(m.a as Record<string, number[]>)) { const a = por.get(pid); if (!a || (a.k && (pid === e.yo || host()))) continue; if (a.k) a.k = null; a.red.push({ t, e: x }); if (a.red.length > 12) a.red.shift() } }
      else if (m.k === 'ev') { if (m.t === 'golpe') { const b = por.get(m.a); if (mios(b)) { if (golpea(b.k, 'trompo', .9) && b.pid === e.yo) { tiembla = .5; sfx.choque() } } if (b && C) C.brillo.emit({ x: b.x, y: b.y + 1, z: b.z }, { spread: 7, color: 0xff4a5a, size: .3, life: .6, n: 26 }) } else if (C && autos.length) evento(m); else espera.push(m) }
      else if (m.k === 'meta') { const a = por.get(m.pid); if (a) { llego.add(m.pid); a.meta = m.t; if (a.pid !== e.yo) nota(`${a.nombre} cruzó la meta en ${m.pos}.º`); a.vis.pose('cheer') } } else if (m.k === 'fuera') { const a = por.get(m.pid); if (a) { a.fuera = true; a.vis.grupo.visible = false; nota(`${a.nombre} abandonó`) } }
    },
    sala(x) { finJuego = x.estado === 'fin' },
    destruye() { vivo = false; ruido?.fin(); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', ciega); clearTimeout(tCen); E.destruye(); capa.remove() },
  }
}
