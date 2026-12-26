import * as T from 'three'
import { crearEscena } from '../three/escena'
import { crearAmbiente, crearMundo, TEMAS, type Ambiente, type Mundo } from '../three/juguete'
import { crearMuneco, type Muneco } from '../three/muneco'
import { canvasTex } from '../three/kit'
import { HOYOS, hacia } from '../../shared/hoyos'
import { BOLA, COPA, FUERZA, nuevaBola, pasoBola, type Bola, type Hoyo, type V3 } from '../../shared/fisica'
import { PILOTOS, KARTS } from '../../shared/catalog'
import { h, ico, avatar, reloj, confeti } from '../ui'
import { sfx, tono, ruido } from '../sfx'
import type { Montar } from '../juego'
import './golf.css'

interface Jug { pid: string, nombre: string, av: string, color: string, i: number, m: Muneco | null, bola: T.Mesh, eti: HTMLElement, p: V3, b: Bola | null, t0: number, res: any, n: number, est: number, dentro: boolean, fin: boolean, fuera: boolean, mx: number, my: number, mz: number, ma: number, mv: number, cae: number, a: number, prev: number, vuelve: number }
const ESC = .5

export const montar: Montar = async e => {
  const E = crearEscena(e.el, { fov: 46, brillo: [.14, .5, 1], lejos: 800, trazo: { umbral: .06, lejos: 70, grosor: 1.6 } }), { s, cam } = E, juego = e.juega()
  let vivo = true, v: any = null, ini = 0, hasta = 0, fase = '', H: Hoyo = HOYOS[0], M: Mundo | null = null, A: Ambiente | null = null, extra = new T.Group(), listo = false, turno = 0, mira = e.yo
  const js: Jug[] = [], por = new Map<string, Jug>(), yo = () => por.get(e.yo), ahora = () => (performance.now() - ini) / 1000, tac = matchMedia('(pointer: coarse)').matches
  s.add(extra)
  // --- Interfaz
  const nom = h('b', {}), sub = h('span', {}), lista = h('ol', { class: 'go-lis' }), tie = h('div', { class: 'go-tie' }), golpes = h('div', { class: 'go-gol' }), centro = h('div', { class: 'go-cen', hidden: true }), avisos = h('div', { class: 'go-avi' }), barra = h('i'), fz = h('div', { class: 'go-fz', hidden: true }, barra), tabla = h('div', { class: 'go-tabla', hidden: true }), ayuda = h('div', { class: 'go-ayu' }, tac ? 'Arrastra hacia atrás desde la bola y suelta para pegarle. Arrastra en otro lado para girar la vista.' : 'Arrastra hacia atrás desde la bola y suelta. Arrastra en otro lado para girar, rueda para acercar. También: A y D apuntan, mantén Espacio para la fuerza.'), espec = h('div', { class: 'go-ayu', hidden: true })
  const capa = h('div', { class: 'go-capa' }, h('div', { class: 'go-hoyo' }, sub, nom, golpes), tie, lista, avisos, centro, fz, juego ? ayuda : null, espec, tabla); e.el.append(capa)
  let tCen = 0; const grita = (t: string, x = '', ms = 1200, cl = '') => { centro.className = 'go-cen ' + cl; centro.replaceChildren(h('b', {}, t), x ? h('span', {}, x) : ''); centro.hidden = false; clearTimeout(tCen); if (ms) tCen = window.setTimeout(() => centro.hidden = true, ms) }
  const nota = (t: string) => { const x = h('div', {}, t); avisos.append(x); if (avisos.childElementCount > 3) avisos.firstChild!.remove(); setTimeout(() => x.remove(), 2800) }

  // --- Apuntar
  let gy = 0, gp = .62, gd = 8.5, apunta = false, an = 0, f = 0, id = -1, x0 = 0, y0 = 0, ux = 0, uy = 0, giraC = false, carga = -1; const tecla = new Set<string>(), V = new T.Vector3()
  const puedo = () => { const y = yo(); return juego && !!y && listo && fase === 'juega' && ahora() > 0 && !y.fin && !y.b && !y.vuelve }
  const enPantalla = (p: V3) => { V.set(...p).project(cam); return [(V.x + 1) / 2 * e.el.clientWidth, (1 - V.y) / 2 * e.el.clientHeight] }
  const tira = () => { const y = yo(); if (!y || !puedo() || f < .5) { apunta = false; f = 0; return } const t = ahora(); e.envia({ k: 'tiro', a: an, f, t, h: v.h }); lanza(y, y.p, hacia(an, f), t); y.n++; apunta = false; f = 0; ayuda.remove() }
  const pd = (x: PointerEvent) => { if (id >= 0) return; id = x.pointerId; lz.setPointerCapture(id); x0 = ux = x.clientX; y0 = uy = x.clientY; giraC = true; if (puedo() && mira === e.yo) { const [bx, by] = enPantalla(yo()!.p); if (Math.hypot(bx - x.clientX, by - x.clientY) < (tac ? 105 : 80)) { giraC = false; apunta = true; f = 0; x0 = bx; y0 = by } } }
  const pm = (x: PointerEvent) => { if (x.pointerId !== id) return; if (giraC) { gy += (x.clientX - ux) * .0065; gp = Math.max(.22, Math.min(1.35, gp + (x.clientY - uy) * .004)); ux = x.clientX; uy = x.clientY; return } const dx = x.clientX - x0, dy = x.clientY - y0, d = Math.hypot(dx, dy), k = Math.max(0, Math.min(1, (d - 14) / (Math.min(e.el.clientHeight, e.el.clientWidth) * .36))); f = k * k * .45 * FUERZA + k * .55 * FUERZA; if (d > 8) an = gy + Math.atan2(dx, dy) * 1 }
  const pu = (x: PointerEvent) => { if (x.pointerId !== id) return; id = -1; if (apunta) { if (x.type === 'pointercancel') { apunta = false; f = 0 } else tira() } else if (Math.hypot(x.clientX - x0, x.clientY - y0) < 5 && !puedo()) sigue(1) }
  const ru = (x: WheelEvent) => { x.preventDefault(); gd = Math.max(4.5, Math.min(17, gd * (1 + Math.sign(x.deltaY) * .09))) }
  const kd = (x: KeyboardEvent) => { if (/INPUT|TEXTAREA/.test((x.target as HTMLElement).tagName)) return; if (/^(ArrowLeft|KeyA)$/.test(x.code)) tecla.add('a'); if (/^(ArrowRight|KeyD)$/.test(x.code)) tecla.add('d'); if (x.code === 'Space') { x.preventDefault(); if (!x.repeat && puedo()) { carga = 0; apunta = true; an = gy } } if (x.code === 'Escape' && apunta) { apunta = false; carga = -1; f = 0 } }
  const ku = (x: KeyboardEvent) => { if (/^(ArrowLeft|KeyA)$/.test(x.code)) tecla.delete('a'); if (/^(ArrowRight|KeyD)$/.test(x.code)) tecla.delete('d'); if (x.code === 'Space' && carga >= 0) { carga = -1; tira() } }
  const lz = E.r.domElement; lz.style.touchAction = 'none'; lz.addEventListener('pointerdown', pd); lz.addEventListener('pointermove', pm); lz.addEventListener('pointerup', pu); lz.addEventListener('pointercancel', pu); lz.addEventListener('wheel', ru, { passive: false }); addEventListener('keydown', kd); addEventListener('keyup', ku)
  const sigue = (d: number) => { const l = js.filter(j => !j.fuera && !j.fin), q = l.length ? l : js.filter(j => !j.fuera); if (!q.length) return; mira = q[(q.findIndex(j => j.pid === mira) + d + q.length) % q.length].pid }

  // Puntos de la trayectoria
  const NP = 26, puntos = new T.InstancedMesh(new T.SphereGeometry(.055, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .95, depthTest: false }), NP); puntos.frustumCulled = false; puntos.renderOrder = 5; puntos.visible = false; for (let i = 0; i < NP; i++) puntos.setColorAt(i, new T.Color(1, 1, 1)); s.add(puntos)
  const aroY = new T.Mesh(new T.RingGeometry(.27, .34, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .9, depthWrite: false })); aroY.visible = false; s.add(aroY)
  const m4 = new T.Matrix4(), CO = new T.Color(), VE = new T.Color(0x9bff6a), RO = new T.Color(0xff3b30)
  const guia = () => { const y = yo(); if (!y || !M || !apunta || f < .5) { puntos.visible = false; return } puntos.visible = true; const b = nuevaBola(y.p, hacia(an, f), ahora(), 7); let n = 0; for (let k = 0; k < 130 && n < NP; k++) { const z = pasoBola(b, H, M.piezas, b.t - 1); if (k % 5 === 4) { const e1 = 1 - n / NP * .6; m4.makeScale(e1, e1, e1).setPosition(b.x, b.y, b.z); puntos.setMatrixAt(n, m4); puntos.setColorAt(n, CO.copy(VE).lerp(RO, Math.min(1, f / FUERZA))); n++ } if (z) break } puntos.count = n; puntos.instanceMatrix.needsUpdate = true; puntos.instanceColor!.needsUpdate = true }

  // --- Tiros: el servidor y todos los clientes simulan lo mismo desde el mismo instante
  const lanza = (j: Jug, de: V3, vel: V3, t: number) => { j.b = nuevaBola(de, vel, t, j.est); j.t0 = t; j.a = Math.atan2(vel[0], vel[2]); j.prev = j.est; j.m?.gesto('sarten', 1.7); const d = Math.hypot(cam.position.x - de[0], cam.position.z - de[2]), k = j.pid === e.yo ? 1 : d < 16 ? .35 : .12; tono(1250, .22, { t: 'triangle', v: .32 * k, f2: 900 }); tono(2480, .3, { v: .12 * k }); ruido(.05, { f: 2400, v: .4 * k }) }
  const acaba = (j: Jug) => {
    const r = j.res, b = j.b!; if (!r) return; j.b = null; j.res = null; j.n = r.n; j.est = r.est; j.fin = r.fin; const soy = j.pid === e.yo
    if (r.agua) { A!.humo.emit({ x: b.x, y: H.fondo + .4, z: b.z }, { v: [0, 5, 0], spread: 2.4, color: 0xc9f6ff, a: .9, size: .35, life: .7, n: 24, g: 11 }); if (soy) { sfx.hondo(); grita('¡Al agua!', 'Un golpe más', 1300) } j.vuelve = .7 }
    else if (r.dentro) { j.dentro = true; j.p = [H.copa[0], H.copa[1] - .6, H.copa[2]]; A!.brillo.emit({ x: H.copa[0], y: H.copa[1] + .3, z: H.copa[2] }, { v: [0, 5, 0], spread: 3.4, color: 0xffd23f, size: .16, life: 1, n: 60, g: 7 }); if (soy) { sfx.gana(); const d = r.n - H.par; grita(r.n === 1 ? '¡Hoyo en uno!' : d < -1 ? '¡Águila!' : d === -1 ? '¡Birdie!' : d === 0 ? 'Par' : '¡Adentro!', `${r.n} ${r.n === 1 ? 'golpe' : 'golpes'}`, 2200, d < 0 ? 'oro' : ''); if (d < 0) confeti(r.n === 1 ? 220 : 90) } else nota(`${j.nombre} la metió en ${r.n}`) }
    else j.p = r.p
    if (j.fin && !j.dentro && soy) grita('Tope de golpes', 'Este hoyo no suma', 1800); if (j.fin && soy) setTimeout(() => { if (vivo && fase === 'juega' && yo()?.fin) sigue(1) }, 2300)
    pinta()
  }
  const pinta = () => {
    if (!v) return; const y = yo(); golpes.replaceChildren(...(y && juego ? [h('b', {}, y.n), h('small', {}, y.n === 1 ? 'golpe' : 'golpes'), h('span', {}, ...H.est.map((_, i) => h('i', { class: y.est & 1 << i ? 'si' : '', html: '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M12 2l3 7 7 .6-5.400 4.700L18.300 21 12 17.200 5.700 21l1.700-6.700L2 9.600 9 9z"/></svg>' })))] : []))
    lista.replaceChildren(...[...js].filter(j => !j.fuera).sort((a, b) => v.pts[b.pid] - v.pts[a.pid]).map((j, i) => h('li', { class: j.pid === mira ? 'yo' : '', style: `--k:${j.color}`, onclick: () => { mira = j.pid; pinta() } }, h('b', {}, i + 1), avatar(j.av, 'm_liso', 26), h('span', {}, j.nombre), h('em', {}, j.dentro ? ico('palomita', 16) : null, `${j.n}`), h('strong', {}, v.pts[j.pid]))))
  }
  const pintaTabla = (m: any) => {
    v.pts = m.pts; fase = 'tabla'; apunta = false; centro.hidden = true; espec.hidden = true; tabla.hidden = false; const tot = [...js].sort((a, b) => m.pts[b.pid] - m.pts[a.pid])
    tabla.replaceChildren(h('h2', {}, m.ultima ? 'Tarjeta final' : `Hoyo ${v.h + 1}: ${H.n}`), h('div', { class: 'go-car' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, ''), v.pares.map((p: number, i: number) => h('th', {}, i + 1, h('small', {}, `par ${p}`))), h('th', {}, 'Hoyo'), h('th', {}, 'Puntos'))), h('tbody', {}, tot.map(j => { const g = m.tabla.find((x: any) => x.pid === j.pid), t = m.tarjeta[j.pid]; return h('tr', { class: j.pid === e.yo ? 'yo' : '' }, h('td', {}, avatar(j.av, 'm_liso', 28), h('span', {}, j.nombre)), v.pares.map((p: number, i: number) => h('td', { class: t[i] === undefined ? '' : t[i] === 0 ? 'x' : t[i] < p ? 'bien' : t[i] > p ? 'mal' : '' }, t[i] === undefined ? '' : t[i] || 'X')), h('td', {}, `+${g?.g ?? 0}`, g?.est ? h('small', {}, `${g.est} ${g.est === 1 ? 'estrella' : 'estrellas'}`) : null), h('td', {}, h('b', {}, m.pts[j.pid]))) })))))
    pinta()
  }

  // --- Hoyo nuevo
  const arma = async (n: any) => {
    const mio = ++turno; v = n; fase = n.fase; listo = false; tabla.hidden = true; espec.hidden = true; apunta = false; H = HOYOS[n.id]; v.pares = n.pares ?? (v.pares ?? []); M?.quita(); A?.quita(); extra.clear(); M = A = null
    const amb = await crearAmbiente(E, TEMAS[4], { caja: H.caja, y: H.fondo + .35, semilla: n.id * 13 + 5 }); if (mio !== turno || !vivo) { amb.quita(); return } A = amb; M = crearMundo(H.sol, H.est, TEMAS[4], H.copa); s.add(M.grupo); for (const g of M.est) g.scale.setScalar(.55)
    // Copa, bandera y marcas del piso
    const [cx, cy, cz] = H.copa, blanco = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .4 }), aro = new T.Mesh(new T.TorusGeometry(COPA, .035, 8, 32).rotateX(Math.PI / 2), blanco), hondo = new T.Mesh(new T.CylinderGeometry(COPA, COPA, 1, 28, 1, true).translate(0, -.5, 0), new T.MeshBasicMaterial({ color: 0x14361a, side: T.BackSide })), fon = new T.Mesh(new T.CircleGeometry(COPA, 28).rotateX(-Math.PI / 2).translate(0, -.95, 0), new T.MeshBasicMaterial({ color: 0x0a1f0e })), palo = new T.Mesh(new T.CylinderGeometry(.035, .035, 2.7, 8).translate(0, .65, 0), blanco), tela = new T.Mesh(new T.PlaneGeometry(1, .62, 10, 1).translate(.5, 1.66, 0), new T.MeshStandardMaterial({ side: T.DoubleSide, map: canvasTex(128, (g, z) => { g.fillStyle = '#ff3d4f'; g.fillRect(0, 0, z, z); g.fillStyle = '#fff'; g.font = `400 ${z * .66}px 'Dela Gothic One'`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n.h + 1), z / 2, z * .54) }) })); aro.position.set(cx, cy + .012, cz); for (const x of [hondo, fon, palo, tela]) x.position.set(cx, cy, cz); palo.castShadow = tela.castShadow = true; tela.name = 'tela'; extra.add(aro, hondo, fon, palo, tela)
    const te = new T.Mesh(new T.RingGeometry(.3, .38, 28).rotateX(-Math.PI / 2), blanco); te.position.set(H.tee[0], H.tee[1] - BOLA + .015, H.tee[2]); extra.add(te)
    for (const z of H.zonas) if (z.t === 'turbo') { const t = canvasTex(128, (g, q) => { g.fillStyle = '#1b2a6b'; g.fillRect(0, 0, q, q); g.strokeStyle = '#4ff0ff'; g.lineWidth = q * .11; for (let i = -1; i < 3; i++) { g.beginPath(); g.moveTo(q * .18, i * q / 2 + q * .1); g.lineTo(q * .5, i * q / 2 + q * .36); g.lineTo(q * .82, i * q / 2 + q * .1); g.stroke() } }), k = new T.Mesh(new T.PlaneGeometry(z.m[0] * 2, z.m[2] * 2).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: .5 })); k.position.set(z.p[0], .016, z.p[2]); k.rotation.y = Math.atan2(z.d[0], z.d[2]) + Math.PI; k.name = 'turbo'; extra.add(k) }
    await Promise.all((e.sala().jug).map(async (j, i) => { const u = n.b[j.pid]; if (!u) return; let k = por.get(j.pid)
      if (!k) { const pil = PILOTOS.find(p => p.id === j.eq.piloto) ?? PILOTOS[0], col = KARTS.find(q => q.id === j.eq.kart)?.valor ?? '#ffffff', bola = new T.Mesh(new T.SphereGeometry(BOLA, 26, 18), new T.MeshPhysicalMaterial({ map: canvasTex(128, (g, z) => { g.fillStyle = '#fff'; g.fillRect(0, 0, z, z); g.fillStyle = col; g.fillRect(0, z * .33, z, z * .34) }), roughness: .3, clearcoat: 1 })); bola.castShadow = true; s.add(bola)
        k = { pid: j.pid, nombre: j.nombre, av: j.avatar, color: pil.color, i, m: null, bola, eti: h('div', { class: 'go-eti' + (j.pid === e.yo ? ' yo' : ''), style: `--k:${pil.color}` }, j.nombre), p: u.p, b: null, t0: 0, res: null, n: 0, est: 0, dentro: false, fin: false, fuera: false, mx: 0, my: 0, mz: 0, ma: 0, mv: 0, cae: 0, a: 0, prev: 0, vuelve: 0 }; por.set(j.pid, k); js.push(k); capa.prepend(k.eti); const m = await crearMuneco(pil, () => undefined, false, j.eq.aspecto); if (!vivo) return; m.g.scale.setScalar(ESC); k.m = m; s.add(m.g) }
      const a0 = k.i / Math.max(1, e.sala().jug.length) * 6.283 + .8; Object.assign(k, { p: u.p, b: null, res: null, n: u.n, est: u.est, dentro: u.dentro, fin: u.fin, fuera: u.fuera, mx: u.p[0] + Math.sin(a0) * 1.1, mz: u.p[2] + Math.cos(a0) * .6 - .2, my: u.p[1] - BOLA, a: Math.atan2(H.guia[1][0] - H.guia[0][0], H.guia[1][2] - H.guia[0][2]), prev: u.est, vuelve: 0 }); k.ma = k.a; if (u.tiro) { lanza(k, u.tiro.de, u.tiro.v, u.tiro.t); k.res = { ...u, agua: false } } }))
    if (mio !== turno || !vivo) return; gy = Math.atan2(H.guia[1][0] - H.guia[0][0], H.guia[1][2] - H.guia[0][2]); gp = .62; gd = cam.aspect < 1 ? 10.5 : 8.5; an = gy; mira = juego && !yo()?.fuera ? e.yo : js.find(j => !j.fin)?.pid ?? js[0]?.pid; sub.textContent = `Hoyo ${n.h + 1} de ${n.n}, par ${H.par}`; nom.textContent = H.n; pinta()
    await E.r.compileAsync(s, cam).catch(() => {}); if (mio !== turno || !vivo) return; listo = true; camOk = false; if (n.fase === 'tabla') pintaTabla(n); else grita(H.n, `Par ${H.par}`, Math.max(900, -ahora() * 1000 - 1300), 'nom')
  }

  const ca = new T.Vector3(), lk = new T.Vector3(), tg = new T.Vector3(), q4 = new T.Quaternion(), eje = new T.Vector3(); let camOk = false, tLis = 0, sono = true
  const cuadro = (dt: number, t: number) => {
    if (!listo || !M || !A) return; const now = ahora(), y = yo()
    if (now < 0) sono = false; else if (!sono) { sono = true; if (puedo()) { sfx.bien(); nota('¡Te toca pegarle!') } }
    if (tecla.size && id < 0) { gy += ((tecla.has('a') ? 1 : 0) - (tecla.has('d') ? 1 : 0)) * dt * (carga >= 0 ? .7 : 1.8); if (carga >= 0) an = gy } if (carga >= 0) { carga += dt; f = (1 - Math.cos(carga * 2.1)) / 2 * (FUERZA - .6) + .6 }
    if (apunta && !puedo()) { apunta = false; carga = -1; f = 0 } guia(); fz.hidden = !apunta; barra.style.height = `${f / FUERZA * 100}%`
    M.posa(now); M.est.forEach((g, i) => { const mio = por.get(mira); g.visible = !(mio && mio.est & 1 << i); g.rotation.y = t * 2; g.position.y = H.est[i][1] - .12 + Math.sin(t * 2.5 + i) * .07 })
    for (const o of extra.children) if (o.name === 'tela') { o.rotation.y = gy + Math.PI; const p = (o as T.Mesh<T.PlaneGeometry>).geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 5 - t * 6) * .09 * p.getX(i)); p.needsUpdate = true } else if (o.name === 'turbo') ((o as T.Mesh).material as T.MeshStandardMaterial).map!.offset.y = -t * 1.4 % 1
    for (const j of js) {
      const soy = j === y; let bx = j.p[0], by = j.p[1], bz = j.p[2], bola = !j.fuera && !(j.fin && !j.b)
      if (j.b) {
        const b = j.b, ox = b.x, oz = b.z; let fin = false; const cerca = Math.hypot(b.x - cam.position.x, b.z - cam.position.z) < 18; let N = 0
        while (b.t < now && N++ < 400) { const tu = b.tubo; if (pasoBola(b, H, M.piezas, j.t0)) { fin = true; break } if (b.choque > 1 && cerca) { ruido(.05, { f: 1500, v: Math.min(.4, b.choque * .04) * (soy ? 1 : .35) }); tono(420, .07, { t: 'triangle', v: Math.min(.25, b.choque * .025) * (soy ? 1 : .35) }) } if (b.tubo > tu) { if (cerca) tono(240, .35, { v: .3, f2: 900 }); A.brillo.emit(b, { spread: 2, color: 0x5fffa0, size: .15, life: .5, n: 16 }) } }
        if (b.est !== j.prev) { H.est.forEach((g, i) => { if (b.est & 1 << i && !(j.prev & 1 << i)) { A!.brillo.emit({ x: g[0], y: g[1], z: g[2] }, { spread: 3, color: 0xffd23f, size: .16, life: .6, n: 22 }); if (soy) { sfx.moneda(); nota('Estrella: +15 puntos') } } }); j.prev = j.est = b.est; if (soy) pinta() }
        bx = b.x; by = b.y; bz = b.z; const dx = bx - ox, dz = bz - oz, d = Math.hypot(dx, dz); if (d > .001 && d < 1) { eje.set(dz / d, 0, -dx / d); j.bola.quaternion.premultiply(q4.setFromAxisAngle(eje, d / BOLA)); if (d > .05 && cerca) A.brillo.emit({ x: bx, y: by, z: bz }, { spread: .2, color: j.color, size: .16, life: .35, a: .6 }) }
        if (fin) { if (j.res) acaba(j); else if (now - b.t > 2.5) { j.b = null; j.p = [b.x, b.y, b.z] } }
      }
      if (j.vuelve > 0) { j.vuelve = Math.max(0, j.vuelve - dt); by += j.vuelve * 3; bola = j.vuelve < .5; if (!j.vuelve) sfx.pop() }
      j.bola.visible = bola; j.bola.position.set(bx, by, bz)
      // El personaje se para junto a su bola y corre a alcanzarla
      if (j.m) {
        const m = j.m; const enc = j.pid !== mira && !j.b && !j.n && !por.get(mira)?.n; m.g.visible = !j.fuera && !enc; j.eti.style.visibility = enc ? 'hidden' : ''; if (soy && !j.b) j.a = apunta ? an : gy; const quieto = !j.b, fiesta = j.dentro && !j.b, a = j.a, lado = fiesta ? 1.1 : .52, ang = fiesta ? j.i * .8 : a + Math.PI / 2 + (soy ? 0 : j.i * .35); let tx = j.mx, tz = j.mz, ty = j.my
        if (quieto || Math.hypot(bx - j.mx, bz - j.mz) > 2.4) { tx = (fiesta ? H.copa[0] : bx) + Math.sin(ang) * lado; tz = (fiesta ? H.copa[2] : bz) + Math.cos(ang) * lado; ty = fiesta ? H.copa[1] : j.p[1] - BOLA } const dx = tx - j.mx, dz = tz - j.mz, d = Math.hypot(dx, dz), vel = Math.min(d / Math.max(dt, .001), d > 5 ? 11 : 5.5), an2 = d > .12 && vel > 1 ? Math.atan2(dx, dz) : fiesta ? gy + Math.PI : a - Math.PI / 2 + (soy ? 0 : j.i * .35)
        if (d > .001) { j.mx += dx / d * vel * dt; j.mz += dz / d * vel * dt } j.my += (ty - j.my) * Math.min(1, dt * 7); j.ma += Math.atan2(Math.sin(an2 - j.ma), Math.cos(an2 - j.ma)) * Math.min(1, dt * 12); const mv = d > .12 ? vel : 0
        if (fiesta && mv < 1 && j.cae !== 1) { m.todo('cheer', { fija: true }); j.cae = 1 } else if (!fiesta && j.cae === 1) { m.suelta(); j.cae = 0 }
        m.g.position.set(j.mx, j.my, j.mz); m.pinta({ dt, vx: Math.sin(j.ma) * mv * 1.6, vz: Math.cos(j.ma) * mv * 1.6, a: j.ma, f: 0, lejos: false })
      }
    }
    aroY.visible = puedo() && mira === e.yo; if (aroY.visible) { aroY.position.set(y!.p[0], y!.p[1] - BOLA + .02, y!.p[2]); aroY.scale.setScalar(1.2 + Math.sin(t * 5) * .18) }
    // Cámara
    const fo = por.get(mira) ?? js[0]; if (!fo) return; const bp = fo.bola.position, intro = now < -1.2
    if (intro) { const u = Math.max(0, Math.min(1, (now + 4.2) / 3)), k = u * u * (3 - 2 * u), px = H.copa[0] + (H.tee[0] - H.copa[0]) * k, pz = H.copa[2] + (H.tee[2] - H.copa[2]) * k; tg.set(px - Math.sin(gy + 1.1 * (1 - k)) * 9, H.copa[1] + 7.5, pz - Math.cos(gy + 1.1 * (1 - k)) * 9); lk.set(px, H.copa[1] * (1 - k), pz); if (!camOk) ca.copy(tg) }
    else { const cx = fo.dentro && !fo.b ? H.copa[0] : bp.x, cy = fo.dentro && !fo.b ? H.copa[1] : Math.max(bp.y, H.fondo + .6), cz = fo.dentro && !fo.b ? H.copa[2] : bp.z, r = Math.cos(gp) * gd; if (fo.dentro && !fo.b) gy += dt * .35; tg.set(cx - Math.sin(gy) * r, cy + Math.sin(gp) * gd, cz - Math.cos(gy) * r); eje.set(cx + Math.sin(gy) * 1.6, cy + .3, cz + Math.cos(gy) * 1.6); lk.lerp(eje, camOk ? 1 - Math.exp(-dt * 9) : 1) }
    if (!camOk) { ca.copy(tg); camOk = true } else ca.lerp(tg, 1 - Math.exp(-dt * (giraC && id >= 0 ? 22 : 7))); cam.position.copy(ca); cam.lookAt(lk); cam.fov = cam.aspect < 1 ? 58 : 46; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); A.update(dt, t, lk)
    for (const j of js) { const vis = !j.fuera && !(j.fin && !j.b) && !intro && !(j === y && !j.b); if (vis) { tg.set(j.bola.position.x, j.bola.position.y + .42, j.bola.position.z); tg.project(cam) } const ok = vis && tg.z < 1; j.eti.style.display = ok ? '' : 'none'; if (ok) j.eti.style.transform = `translate(-50%,-100%) translate(${(tg.x + 1) / 2 * e.el.clientWidth}px,${(1 - tg.y) / 2 * e.el.clientHeight}px)` }
    if ((tLis += dt) > .2) { tLis = 0; const r = hasta - performance.now(); tie.textContent = reloj(Math.max(0, r)); tie.classList.toggle('poco', r < 15e3); const ve = fase === 'juega' && now > 0 && mira !== e.yo; espec.hidden = !ve; if (ve) espec.textContent = `Viendo a ${fo.nombre}. ${tac ? 'Toca' : 'Haz clic'} para cambiar` }
  }

  let espera: any[] = [], cadena = Promise.resolve(), arranco = false
  const inicia = (n: any) => { ini = performance.now() + n.falta; hasta = performance.now() + n.resta; cadena = cadena.then(() => arma(n)).then(() => { if (!vivo) return; for (const m of espera.splice(0)) llega(m); if (!arranco) { arranco = true; E.bucle(cuadro) } }).catch(x => { console.error(x); grita('No cargó el hoyo', 'Sal y vuelve a entrar', 0) }) }
  const llega = (m: any) => {
    const j = por.get(m.pid)
    if (m.k === 'tiro' && j) { if (j.pid !== e.yo || !j.b) { if (j.b) { j.b = null; j.p = m.de } j.n = m.n - (m.agua ? 1 : 0); lanza(j, m.de, m.v, m.t) } j.res = m; pinta() }
    else if (m.k === 'resta') hasta = performance.now() + m.ms
    else if (m.k === 'fuera' && j) { j.fuera = j.fin = true; nota(`${j.nombre} se fue`); if (mira === j.pid) sigue(1); pinta() }
    else if (m.k === 'tabla') { hasta = performance.now() + m.resta; for (const q of js) if (q.b && q.res) acaba(q); pintaTabla(m) }
  }
  if (import.meta.env.DEV) (window as any).__go = { E, js, get H() { return H }, get M() { return M }, get A() { return A }, ahora, puedo, get listo() { return listo }, get fase() { return fase }, get v() { return v }, tiro: (a: number, x: number) => { an = a; f = x; tira() }, vista: (a: number, b: number, c: number) => { gy = a; gp = b; gd = c }, apunta: (a: number, x: number) => { apunta = true; an = a; f = x }, enPantalla, yo }
  return {
    sync(n, nuevo) { if (v && !nuevo && n.h === v.h && n.fase === fase) { ini = performance.now() + n.falta; hasta = performance.now() + n.resta; for (const j of js) { const u = n.b[j.pid]; if (u && !j.b) Object.assign(j, { p: u.p, n: u.n, est: u.est, prev: u.est, fin: u.fin, dentro: u.dentro, fuera: u.fuera }) } pinta(); return } inicia(n) },
    msg(m) { if (m.k === 'hoyo') return inicia(m); if (listo) llega(m); else espera.push(m) },
    destruye() { vivo = false; removeEventListener('keydown', kd); removeEventListener('keyup', ku); clearTimeout(tCen); E.destruye(); capa.remove() },
  }
}
