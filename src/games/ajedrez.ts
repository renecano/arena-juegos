import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { Chess, type Square } from 'chess.js'
import { crearEscena } from '../three/escena'
import { crearBatalla, CASA, pos } from '../three/batalla'
import { crearGuerrero, type Guerrero, type Tipo } from '../three/warriors'
import { encima } from '../three/dibujo'
import { canvasTex } from '../three/kit'
import { EJERCITOS, type Ejercito } from '../../shared/catalog'
import { h, ico, avatar, aviso, num, reloj } from '../ui'
import { sfx } from '../sfx'
import type { Montar } from '../juego'
import './ajedrez.css'

const NOM: Record<string, string> = { p: 'Infante', r: 'Coloso', n: 'Jinete', b: 'Obispo', q: 'Reina', k: 'Rey' }, FICHA: Record<string, string> = { p: 'peón', r: 'torre', n: 'caballo', b: 'alfil', q: 'dama', k: 'rey' }, GL: Record<string, string> = { p: '♟', r: '♜', n: '♞', b: '♝', q: '♛', k: '♚' }, VALOR: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 }
const REPOSO: Record<string, string> = { p: 'shieldIdle', r: 'swordIdle', n: 'idle', b: 'idle', q: 'idle', k: 'idle' }, GOLPE: Record<string, [string, number]> = { p: ['slashA', .42], r: ['heavy', .5], n: ['slashA', .45], b: ['cast', .45], q: ['cast', .45], k: ['slashB', .45] }
const FIN: Record<string, string> = { mate: 'Jaque mate', rendición: 'Rendición', tiempo: 'Se acabó el tiempo', abandono: 'Abandono', ahogado: 'Rey ahogado', repetición: 'Tablas por repetición', acuerdo: 'Tablas de común acuerdo' }
interface Pieza { g: Guerrero, fig: T.Group, c: 0 | 1, t: Tipo, sq: string, mano: T.Sprite, viva: boolean }

export const montar: Montar = async e => {
  const s0 = e.sala(), ejer = s0.jug.map(j => EJERCITOS.find(x => x.id === j.eq.ejercito) ?? EJERCITOS[0]) as [Ejercito, Ejercito]
  ejer[1] ??= EJERCITOS[1]; if (ejer[0].id === ejer[1].id) ejer[1] = EJERCITOS[ejer[0].id === 'sombra' ? 0 : 1]
  const mio = s0.jug.findIndex(j => j.pid === e.yo), E = crearEscena(e.el, { fov: 38, calma: true, brillo: [.12, .5, 1.1], trazo: { radio: .8, lejos: 420 } }), { s, cam } = E
  const semilla = (window as any).__amb ?? [...s0.cod].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) >>> 0
  let B: Awaited<ReturnType<typeof crearBatalla>>
  try { B = await crearBatalla(E, semilla, ejer) } catch (x) { E.destruye(); throw x }
  let lado = mio === 1 ? 1 : 0, vivo = true, tactica = false, simbolos = localStorage.getItem('simbolos2') === '1', duelos = localStorage.getItem('duelos') !== '0'
  const ctl = new OrbitControls(cam, E.r.domElement); ctl.enablePan = false; ctl.minDistance = 9; ctl.maxDistance = 78; ctl.maxPolarAngle = 1.36; ctl.minPolarAngle = .02; ctl.enableDamping = true; ctl.rotateSpeed = .6
  const foco1 = new T.DirectionalLight(0xfff1dc, 0); foco1.position.set(1.5, 10, 0); s.add(foco1)
  const base = () => { const a = cam.aspect, d = a < 1 ? Math.min(70, 9 + 23 / a) : a < 1.5 ? 29 : 22; return d }
  const dens = (s.fog as T.FogExp2).density, encuadra = () => {
    ctl.enabled = !tactica; capa.classList.toggle('cenit', tactica); cam.fov = tactica ? 12 : 38; cam.near = tactica ? 20 : .1; foco1.intensity = tactica ? 2.1 : 0; cam.updateProjectionMatrix(); if (tactica) return cenital()
    const sg = lado ? -1 : 1, d = base(); (s.fog as T.FogExp2).density = dens * Math.min(1, 24 / d); const p = cam.aspect < 1 ? .5 : 1.08; ctl.target.set(0, .4, sg * 1.5); cam.position.set(0, Math.cos(p) * d, sg * Math.sin(p) * d); ctl.update()
  }
  // Desde arriba: lente larga (casi sin perspectiva) y el tablero entero en el hueco que dejan los marcadores
  const cenital = () => {
    const W = e.el.clientWidth, H = e.el.clientHeight, sg = lado ? -1 : 1, caja = (q: string) => capa.querySelector(q)!.getBoundingClientRect(), y0 = e.el.getBoundingClientRect().top
    const lados = matchMedia('(min-width:1081px) and (min-aspect-ratio:3/2)').matches, a = lados ? 6 : caja('.aj-top').bottom - y0 + 6, b = lados ? H - 6 : caja('.aj-m').top - y0 - 6, an = lados ? W - 500 : W - 8
    const ppu = Math.max(8, Math.min(an, b - a) / (CASA * 8 + 1.3)), d = H / ppu / 2 / Math.tan(cam.fov * Math.PI / 360), z = -sg * ((a + b) / 2 - H / 2) / ppu
    ;(s.fog as T.FogExp2).density = dens * 24 / d; ctl.target.set(0, 0, z); cam.position.set(0, d, z + sg * d * .002); cam.lookAt(ctl.target)
  }
  const capa = h('div', { class: 'aj-capa' })
  let tocado = false; ctl.addEventListener('start', () => { tocado = true })
  let asp = cam.aspect; const ajusta = () => { if (Math.abs(cam.aspect - asp) > .15) { asp = cam.aspect; encuadra() } }

  // --- Piezas
  const COL = ['#fff3d6', '#ff5a44'], signo = new Map<string, T.SpriteMaterial>()
  const matSigno = (t: string, c: number) => { const k = t + c; if (!signo.has(k)) signo.set(k, encima(new T.SpriteMaterial({ depthTest: false, transparent: true, map: canvasTex(128, g => { g.beginPath(); g.arc(64, 64, 54, 0, 7); g.fillStyle = c ? '#8f1a12f0' : '#f7ecd2f0'; g.fill(); g.lineWidth = 7; g.strokeStyle = c ? '#ff9a85' : '#5b3d12'; g.stroke(); g.fillStyle = c ? '#fff' : '#2a1b08'; g.font = '84px "Segoe UI Symbol","Noto Sans Symbols2","DejaVu Sans",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(GL[t] + '\uFE0E', 64, 68) }) }))); return signo.get(k)! }
  const aroG = new T.RingGeometry(.78, .84, 40).rotateX(-Math.PI / 2), aroM = COL.map(c => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .55, depthWrite: false, fog: false }))
  const piezas = new Set<Pieza>(), en = (sq: string) => [...piezas].find(p => p.sq === sq && p.viva), giroDe = (c: number) => c ? 0 : Math.PI
  const pon = async (t: Tipo, c: 0 | 1, sq: string) => {
    const g = await crearGuerrero(t, ejer[c]), aro = new T.Mesh(aroG, aroM[c]), mano = new T.Sprite(matSigno(t, c)); mano.renderOrder = 6; aro.position.y = .035; g.grupo.position.copy(pos(sq)); g.grupo.rotation.y = giroDe(c); const fig = new T.Group(); fig.add(...g.grupo.children); g.grupo.add(fig, aro, mano)
    g.play(REPOSO[t], { fade: 0 }); g.update(.01); const p: Pieza = { g, fig, c, t, sq, mano, viva: true }; if (!vivo) { g.libera(); return p } piezas.add(p); s.add(g.grupo); return p
  }
  const quita = (p: Pieza) => { p.viva = false; piezas.delete(p); s.remove(p.g.grupo); p.g.libera() }
  const arma = async (fen: string) => { const c = new Chess(fen); [...piezas].forEach(quita); await Promise.all(c.board().flat().filter(x => !!x).map(x => pon(x.type as Tipo, x.color === 'w' ? 0 : 1, x.square))) }

  // --- Marcas sobre el tablero
  const tx = (f: (g: CanvasRenderingContext2D) => void) => new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, map: canvasTex(128, f), toneMapped: false })
  const MK: Record<string, T.MeshBasicMaterial> = {
    sel: tx(g => { g.fillStyle = '#ffd23f66'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#ffe07a'; g.lineWidth = 12; g.strokeRect(6, 6, 116, 116) }), ult: tx(g => { g.fillStyle = '#ffb52e55'; g.fillRect(0, 0, 128, 128) }),
    ir: tx(g => { g.fillStyle = '#5cf2b0'; g.shadowColor = '#042'; g.shadowBlur = 8; g.beginPath(); g.arc(64, 64, 21, 0, 7); g.fill() }), cap: tx(g => { g.fillStyle = '#ff2f1a55'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#ff5a3c'; g.lineWidth = 14; g.beginPath(); g.arc(64, 64, 52, 0, 7); g.stroke() }),
    jaq: tx(g => { const r = g.createRadialGradient(64, 64, 8, 64, 64, 64); r.addColorStop(0, '#ff2010ff'); r.addColorStop(1, '#ff201000'); g.fillStyle = r; g.fillRect(0, 0, 128, 128) }), foco: tx(g => { g.strokeStyle = '#ffffffcc'; g.lineWidth = 8; g.strokeRect(5, 5, 118, 118) }),
  }
  const cu = new T.PlaneGeometry(CASA - .06, CASA - .06).rotateX(-Math.PI / 2), marcas = new T.Group(), foco = new T.Mesh(cu, MK.foco); foco.visible = false; foco.position.y = .05; s.add(marcas, foco)
  const marca = (sq: string, k: string, y = .03) => { const m = new T.Mesh(cu, MK[k]); m.position.copy(pos(sq)); m.position.y = y; m.renderOrder = 1; marcas.add(m) }

  // --- Marcador
  const jug = (i: number) => e.sala().jug[i] ?? s0.jug[i]
  const panel = (i: number) => { const j = jug(i), pts = h('b', { class: 'aj-pts' }, '0'), rel = h('span', { class: 'aj-rel' }), ca = h('span', { class: 'aj-ca' }); const el = h('div', { class: 'aj-p', style: `--e:#${ejer[i].tela.toString(16).padStart(6, '0')};--o:#${ejer[i].oro.toString(16).padStart(6, '0')}` }, avatar(j.avatar, j.marco, 40), h('span', { class: 'crece' }, h('b', {}, j.nombre), h('small', {}, `${i ? 'Negras' : 'Blancas'}, ${ejer[i].nombre}`), ca), h('span', { class: 'aj-n' }, pts, rel)); return { el, pts, rel, ca } }
  const paneles = [panel(0), panel(1)], jugadas = h('ol', { class: 'aj-jug' }), turnoT = h('div', { class: 'aj-turno' }), cartel = h('div', { class: 'aj-cartel', hidden: true }), oferta = h('div', { class: 'aj-oferta', hidden: true })
  const boton = (i: string, t: string, f: (b: HTMLElement) => void, on = false) => { const b = h('button', { class: 'aj-b' + (on ? ' activo' : ''), title: t, 'aria-label': t, onclick: () => { sfx.clic(); f(b) } }, ico(i), h('span', {}, t)); return b }
  const mandos = h('div', { class: 'aj-m' },
    boton('plano', 'Desde arriba', b => { tactica = !tactica; b.classList.toggle('activo', tactica); encuadra(); tocado = false }),
    boton('persona', 'Símbolos', b => { simbolos = !simbolos; localStorage.setItem('simbolos2', simbolos ? '1' : '0'); b.classList.toggle('activo', simbolos) }, simbolos),
    boton('camara', 'Cámara de duelo', b => { duelos = !duelos; localStorage.setItem('duelos', duelos ? '1' : '0'); b.classList.toggle('activo', duelos) }, duelos),
    boton('giro', 'Girar', () => { lado = 1 - lado; capa.classList.toggle('vuelta', lado === 1); encuadra(); tocado = false }),
    mio >= 0 ? boton('mano', 'Tablas', () => { e.envia({ k: 'tablas' }); aviso('Ofreciste tablas') }) : null,
    mio >= 0 ? boton('bandera', 'Rendirse', b => { if (b.dataset.ya) return e.envia({ k: 'rinde' }); b.dataset.ya = '1'; b.querySelector('span:last-child')!.textContent = '¿Seguro?'; b.classList.add('peligro'); setTimeout(() => { delete b.dataset.ya; b.querySelector('span:last-child')!.textContent = 'Rendirse'; b.classList.remove('peligro') }, 3000) }) : null)
  capa.append(h('div', { class: 'aj-top' }, paneles[0].el, turnoT, paneles[1].el), jugadas, mandos, cartel, oferta); capa.classList.toggle('vuelta', lado === 1); e.el.append(capa); encuadra()
  const flota = (p: T.Vector3, t: string, cl = '') => { const v = p.clone().project(cam); if (v.z > 1) return; const x = h('div', { class: 'aj-fl ' + cl, style: `left:${(v.x + 1) * 50}%;top:${(1 - v.y) * 50}%` }, t); capa.append(x); setTimeout(() => x.remove(), 1500) }
  let tc = 0; const anuncia = (t: string, sub = '', ms = 1500, cl = '') => { cartel.className = 'aj-cartel ' + cl; cartel.replaceChildren(h('b', {}, t), sub ? h('span', {}, sub) : ''); cartel.hidden = false; clearTimeout(tc); if (ms) tc = window.setTimeout(() => cartel.hidden = true, ms) }

  // --- Estado
  let v: any, reglas = new Chess(), desfase = 0, sel = '', legales: { to: string, cap: boolean, pr: boolean }[] = [], mostradas = 0, cola: any[] = [], ocupada = false, espero = false
  const miTurno = () => mio >= 0 && !v.fin && v.turno === mio && !espero && !ocupada && !cola.length && Date.now() + desfase > v.desde - 3500
  const pinta = () => {
    marcas.clear(); if (v.ult) { marca(v.ult.de, 'ult', .02); marca(v.ult.a, 'ult', .02) }
    if (reglas.isCheck()) { const k = [...piezas].find(p => p.t === 'k' && p.c === v.turno); if (k) marca(k.sq, 'jaq', .025) }
    if (sel) { marca(sel, 'sel'); legales.forEach(l => marca(l.to, l.cap ? 'cap' : 'ir', .04)) }
    paneles.forEach((p, i) => { p.pts.textContent = num(v.pts[i]); p.el.classList.toggle('turno', v.turno === i && !v.fin); const mat = v.caidos[i].reduce((a: number, x: string) => a + VALOR[x], 0) - v.caidos[1 - i].reduce((a: number, x: string) => a + VALOR[x], 0); p.ca.replaceChildren(...[...v.caidos[i]].sort((a: string, b: string) => VALOR[b] - VALOR[a]).map((x: string) => h('i', {}, GL[x] + '\uFE0E')), mat > 0 ? h('em', {}, `+${mat}`) : '') })
    turnoT.textContent = v.fin ? 'Fin' : v.turno === mio ? 'Tu turno' : mio >= 0 ? 'Turno rival' : v.turno ? 'Negras' : 'Blancas'; turnoT.classList.toggle('mio', v.turno === mio && !v.fin)
    const L: HTMLElement[] = []; for (let i = 0; i < v.pgn.length; i += 2) L.push(h('li', {}, h('span', {}, `${i / 2 + 1}.`), h('b', {}, v.pgn[i]), h('b', {}, v.pgn[i + 1] ?? ''))); jugadas.replaceChildren(...L); jugadas.scrollTop = 1e6
    oferta.hidden = !(mio >= 0 && v.tablas && v.tablas !== e.yo && !v.fin); if (!oferta.hidden) oferta.replaceChildren(h('span', {}, 'Tu rival ofrece tablas'), h('button', { class: 'btn chico', onclick: () => e.envia({ k: 'tablas' }) }, 'Aceptar'), h('button', { class: 'btn chico claro', onclick: () => e.envia({ k: 'no' }) }, 'Seguir'))
  }
  const elige = (sq: string) => { sel = sq; legales = []; if (sq) { const m = new Map<string, any>(); for (const x of reglas.moves({ square: sq as Square, verbose: true })) m.set(x.to, { to: x.to, cap: !!x.captured, pr: !!x.promotion }); legales = [...m.values()]; sfx.clic(); const p = en(sq); p?.g.play('yes', { una: true }); setTimeout(() => p?.viva && !ocupada && p.g.play(REPOSO[p.t]), 900) } pinta() }
  const mueve = (de: string, a: string, pr?: string) => { espero = true; elige(''); e.envia({ k: 'mov', de, a, pr }); setTimeout(() => { espero = false }, 1500) }
  const corona = (de: string, a: string) => { const d = h('div', { class: 'aj-corona' }, h('b', {}, 'Tu infante llegó. ¿En qué se convierte?'), h('div', {}, ['q', 'r', 'b', 'n'].map(t => h('button', { onclick: () => { d.remove(); mueve(de, a, t) } }, h('span', {}, GL[t] + '\uFE0E'), h('small', {}, `${NOM[t]} (${FICHA[t]})`)))))
    capa.append(d) }

  // --- Clic en el campo
  const rayo = new T.Raycaster(), piso = new T.Plane(new T.Vector3(0, 1, 0), 0), pt = new T.Vector3(), nd = new T.Vector2(), cil = new T.Sphere()
  const casaDe = (ev: PointerEvent) => {
    const b = E.r.domElement.getBoundingClientRect(); cam.updateMatrixWorld(); nd.set((ev.clientX - b.left) / b.width * 2 - 1, 1 - (ev.clientY - b.top) / b.height * 2); rayo.setFromCamera(nd, cam)
    let suelo = '', cuerpo = ''; if (rayo.ray.intersectPlane(piso, pt)) { const f = Math.floor(pt.x / CASA + 4), r = Math.floor(4 - pt.z / CASA); if (f >= 0 && f < 8 && r >= 0 && r < 8) suelo = 'abcdefgh'[f] + (r + 1) }
    if (tactica) return { suelo, cuerpo: '' }
    let m = 1e9; for (const p of piezas) for (const y of [.5, 1.1, 1.6]) { cil.set(pt.copy(p.g.grupo.position).setY(y), .36); if (rayo.ray.intersectSphere(cil, pt)) { const d = pt.distanceTo(cam.position); if (d < m) { m = d; cuerpo = p.sq } } }
    return { suelo, cuerpo }
  }
  const decide = ({ suelo, cuerpo }: { suelo: string, cuerpo: string }) => { const leg = (x: string) => sel && legales.some(l => l.to === x), mia = (x: string) => x && en(x)?.c === mio; return leg(suelo) ? suelo : leg(cuerpo) ? cuerpo : mia(cuerpo) ? cuerpo : mia(suelo) ? suelo : '' }
  let bx = 0, by = 0, senal = '', senalT = 0 // la pieza que se señala enseña su símbolo
  const baja = (ev: PointerEvent) => { bx = ev.clientX; by = ev.clientY }, sube = (ev: PointerEvent) => { if (Math.hypot(ev.clientX - bx, ev.clientY - by) > 9) return; const c = casaDe(ev); senal = en(c.cuerpo || c.suelo)?.sq ?? ''; senalT = performance.now() + 2200; if (!miTurno()) return; const q = decide(c); if (!q || q === sel) return elige(''); const l = legales.find(x => x.to === q); if (l) { if (l.pr) corona(sel, q); else mueve(sel, q) } else elige(q) }
  const pasa = (ev: PointerEvent) => { if (ev.pointerType === 'touch') return; const c = casaDe(ev), q = miTurno() ? decide(c) : ''; foco.visible = !!q; if (q) { const p = pos(q); foco.position.set(p.x, .05, p.z) } E.r.domElement.style.cursor = q ? 'pointer' : 'grab'; const x = en(c.cuerpo || c.suelo); senal = x?.sq ?? ''; senalT = Infinity; E.r.domElement.title = x ? `${NOM[x.t]} (${FICHA[x.t]})` : '' }
  const cv = E.r.domElement; cv.addEventListener('pointerdown', baja); cv.addEventListener('pointerup', sube); cv.addEventListener('pointermove', pasa)

  // --- Animaciones de combate
  const tw = new Set<(dt: number) => boolean>(), lapso = (ms: number, f: (k: number) => void) => new Promise<void>(ok => { if (document.hidden || !vivo) { f(1); return ok() } let t = 0; tw.add(dt => { t += dt * 1000; f(Math.min(1, t / ms)); if (t >= ms) { ok(); return true } return false }) })
  const espera = (ms: number) => lapso(ms, () => {}), suave = (k: number) => k * k * (3 - 2 * k)
  const girar = (p: Pieza, a: number, ms = 200) => { const r = p.g.grupo.rotation, d = Math.atan2(Math.sin(a - r.y), Math.cos(a - r.y)), i = r.y; return lapso(ms, k => r.y = i + d * suave(k)) }
  const anda = async (p: Pieza, fin: T.Vector3, rapido = false) => {
    const g = p.g.grupo, ini = g.position.clone(), d = ini.distanceTo(fin); if (d < .05) return; await girar(p, Math.atan2(fin.x - ini.x, fin.z - ini.z), 160)
    const cor = p.t === 'n' || d > 4.8 || rapido, vel = p.t === 'n' ? 9 : cor ? 7 : 3.7, ms = Math.min(1500, d / vel * 1000 + 120); p.g.play(cor ? 'jog' : 'walk', { vel: d / (ms / 1000) / (cor ? 5.2 : 2.2) }); let u = 0
    await lapso(ms, k => { const e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2; g.position.lerpVectors(ini, fin, k * .55 + e * .45); if (k - u > (cor ? 230 : 330) / ms) { u = k; p.t === 'n' ? sfx.galope() : sfx.paso(); B.humo.emit(g.position, { v: [0, .35, 0], spread: .35, color: 0x9b8468, a: .16, size: .5, grow: .8, life: .8, n: p.t === 'n' ? 3 : 1 }) } })
  }
  let duelo: { p: T.Vector3, k: number } | null = null
  const cae = async (p: Pieza, brillo: number) => { p.viva = false; p.sq = ''; p.mano.visible = false; p.g.play('death', { una: true, fade: .1 }); await espera(1500); const y = p.g.grupo.position; for (let i = 0; i < 5; i++) { B.fuego.emit({ x: y.x, y: .3, z: y.z }, { v: [0, 1.3, 0], spread: .7, jitter: .5, color: brillo, size: .12, life: 1.6, n: 9 }); await espera(90) } await lapso(900, k => y.y = -k * 1.1); quita(p) }
  const juegaMov = async (m: any, veloz: boolean) => {
    const p = en(m.de); if (!p || veloz) return arma(m.fen)
    const fin = pos(m.a), alp = m.fl.includes('e') ? m.a[0] + m.de[1] : m.a, x = m.cap ? en(alp) : undefined
    if (x) {
      const o = x.g.grupo.position.clone(), d = p.g.grupo.position.clone().sub(o); d.y = 0; const lej = d.length(); d.normalize(); const magia = p.t === 'b' || p.t === 'q', dist = magia ? Math.min(lej, 3.6) : p.t === 'n' ? 2 : 1.55
      if (duelos && !tactica) duelo = { p: o.clone().addScaledVector(d, dist / 2), k: 0 }
      void girar(x, Math.atan2(d.x, d.z), 420); x.g.play(x.t === 'p' ? 'shieldIdle' : 'swordIdle'); await anda(p, o.clone().addScaledVector(d, dist), true); await girar(p, Math.atan2(-d.x, -d.z), 130)
      const [an, cu] = GOLPE[p.t], dur = p.g.play(an, { una: true, fade: .1, vel: 1.15 }) * 1000; if (magia) sfx.magia(); await espera(dur * cu)
      const pecho = o.clone().setY(1.2)
      if (magia) { const a = p.g.grupo.position.clone().setY(1.7), q = new T.Vector3(); await lapso(260, k => { q.lerpVectors(a, pecho, k); B.fuego.emit(q, { spread: .5, color: ejer[p.c].brillo, size: .55, grow: -.7, life: .45, n: 5, jitter: .08 }) }); sfx.boom() } else sfx.espada()
      sfx.golpe(); B.chispa.emit(pecho, { v: [-d.x * 2, 2.4, -d.z * 2], spread: 3.4, color: magia ? ejer[p.c].brillo : 0xffc66a, size: .09, life: .7, g: 9, n: 50 }); B.humo.emit(pecho, { spread: .8, color: 0x8d7a66, a: .28, size: .9, grow: 1.6, life: .9, n: 7 })
      flota(pecho, `+${m.gano}`, p.c === mio || mio < 0 ? 'bien' : 'mal'); const ini = x.g.grupo.position.clone(); void lapso(220, k => x.g.grupo.position.copy(ini).addScaledVector(d, -.28 * suave(k))); void cae(x, ejer[x.c].brillo); await espera(Math.min(650, dur * (1 - cu)))
      p.sq = m.a; await anda(p, fin)
    } else {
      p.sq = m.a
      if (m.fl.includes('k') || m.fl.includes('q')) { const f = m.fl.includes('k') ? ['h', 'f'] : ['a', 'd'], t = en(f[0] + m.de[1])!; t.sq = f[1] + m.de[1]; await Promise.all([anda(p, fin), (async () => { await espera(150); await anda(t, pos(t.sq)); t.g.play(REPOSO.r); await girar(t, giroDe(t.c)) })()]) } else await anda(p, fin)
    }
    if (m.pr) { const y = p.g.grupo.position; sfx.magia(); for (let i = 0; i < 6; i++) { B.fuego.emit(y, { v: [0, 3.4, 0], spread: .8, jitter: .45, color: ejer[p.c].brillo, size: .3, life: 1, n: 14 }); await espera(60) } quita(p); const n = await pon(m.pr, p.c, m.a); n.g.play('yes', { una: true }); flota(pos(m.a).setY(2), 'Corona', 'bien') }
    else { p.g.play(REPOSO[p.t]); await girar(p, giroDe(p.c), 240) }
    duelo = null
  }
  const corre = async () => {
    if (ocupada) return; ocupada = true
    while (cola.length && vivo) {
      const m = cola.shift(); marcas.clear(); foco.visible = false
      try { await juegaMov(m, document.hidden || cola.length > 1) } catch (x) { console.error(x); await arma(m.fen) }
      if (!vivo) return; mostradas = m.n; reglas = new Chess(m.fen); pinta(); if (m.jaque && !v.fin && !cola.length) { anuncia('¡Jaque!', '', 1200, 'rojo'); sfx.cuerno() }
    }
    ocupada = false; if (v.fin) termina(); else pinta(); piensaBot()
  }
  let acabado = false
  const termina = () => {
    if (acabado) return; acabado = true; const f = v.fin; if (f.gana >= 0) { const k = [...piezas].find(p => p.t === 'k' && p.c !== f.gana); if (k) { k.g.play('death', { una: true }); duelo = { p: k.g.grupo.position.clone(), k: 0 } } [...piezas].filter(p => p.c === f.gana).forEach((p, i) => setTimeout(() => p.viva && p.g.play('yes'), 300 + i * 60)); sfx.cuerno() }
    anuncia(FIN[f.por] ?? `Tablas: ${f.por}`, f.gana < 0 ? '' : `Ganan las ${f.gana ? 'negras' : 'blancas'}`, 3800, f.gana === mio ? 'oro' : '')
  }

  // --- Rival de la máquina
  let mente: Worker | null = null, pedido = 0
  const piensaBot = () => {
    if (!vivo || !v || v.fin || mio < 0 || ocupada || cola.length) return; const b = e.sala().jug[v.turno]?.bot; if (!b) return
    mente ??= new Worker(new URL('./motor.worker.ts', import.meta.url), { type: 'module' }); const id = v.pgn.length; if (pedido === id + 1) return; pedido = id + 1; const t0 = performance.now(), espIni = Math.max(0, id ? 0 : v.desde - (Date.now() + desfase))
    mente.onmessage = x => { const m = x.data.m; if (!m || x.data.id !== v.pgn.length) return; setTimeout(() => { if (vivo && !v.fin && v.pgn.length === x.data.id) e.envia({ k: 'mov', ...m, nodos: undefined, bot: true }) }, espIni + Math.max(0, 500 + Math.random() * 500 - (performance.now() - t0))) }
    mente.postMessage({ id, fen: v.fen, nivel: b, previas: [] }); setTimeout(() => { if (vivo && !v.fin && v.pgn.length === id && pedido === id + 1) { pedido = 0; piensaBot() } }, 9000)
  }

  // En la vista de arriba cada figura se recuesta de cara a quien mira: se ve entera, no solo el casco
  const EJE_X = new T.Vector3(1, 0, 0), EJE_Y = new T.Vector3(0, 1, 0), qa = new T.Quaternion(), qb = new T.Quaternion(), RECTO = new T.Quaternion(), lug = new T.Vector3()
  const TALLA: Record<string, number> = { p: 1.12, r: .98, n: .88, b: 1, q: 1.04, k: 1 }, PERFIL: Record<string, number> = { n: 1.05, r: .25, b: -.2 }
  const acomoda = (p: Pieza, dt: number) => {
    const sg = lado ? -1 : 1, y = p.g.grupo.rotation.y, k = 1 - Math.exp(-dt * 12), f = p.fig
    if (tactica) { qa.setFromAxisAngle(EJE_Y, -y).multiply(qb.setFromAxisAngle(EJE_X, -1.12 * sg)).multiply(qb.setFromAxisAngle(EJE_Y, (lado ? Math.PI : 0) + (PERFIL[p.t] ?? 0))); lug.set(0, .35, sg * CASA * .47).applyAxisAngle(EJE_Y, -y) } else { qa.copy(RECTO); lug.set(0, 0, 0) }
    f.quaternion.slerp(qa, k); f.position.lerp(lug, k); f.scale.setScalar(f.scale.x + ((tactica ? TALLA[p.t] : 1) - f.scale.x) * k)
    const m = p.mano; m.visible = p.viva && (simbolos || p.sq === sel && !!sel || p.sq === senal && performance.now() < senalT)
    if (tactica) { m.position.set(CASA * .33 * sg, 2.4, CASA * .33 * sg).applyAxisAngle(EJE_Y, -y); m.scale.setScalar(.72) } else { m.position.set(0, p.g.altura + .5, 0); m.scale.setScalar(.56) }
  }
  let tic = 0, ultS = -1
  E.bucle((dt, t) => {
    if (!v) return; ajusta(); for (const f of tw) if (f(dt)) tw.delete(f)
    B.update(dt, t); for (const p of piezas) { p.g.update(dt); acomoda(p, dt) }
    if (tactica) cenital(); else {
      const obj = duelo ? duelo.p : null, sg = lado ? -1 : 1, d = base(); if (obj) { ctl.target.lerp(pt.copy(obj).setY(.9), 1 - Math.exp(-dt * 3.6)); const dir = cam.position.clone().sub(ctl.target), l = dir.length(); dir.multiplyScalar(1 + (Math.max(8.5, d * .48) - l) / l * (1 - Math.exp(-dt * 2.6))); cam.position.copy(ctl.target).add(dir) } else if (ctl.target.distanceTo(pt.set(0, .4, sg * 1.5)) > .02) { const k = 1 - Math.exp(-dt * 3); ctl.target.lerp(pt, k); if (!tocado) { const p = cam.aspect < 1 ? .5 : 1.08; cam.position.lerp(new T.Vector3(0, Math.cos(p) * d, sg * Math.sin(p) * d), k) } else { const dir = cam.position.clone().sub(ctl.target), l = dir.length(); if (l < d * .9) cam.position.copy(ctl.target).add(dir.multiplyScalar(1 + (d - l) / l * k)) } }
      ctl.update()
    }
    if (t - tic > .1) { tic = t; paneles.forEach((p, i) => { if (!v.limite) { p.rel.textContent = ''; return } const r = v.reloj[i] - (!v.fin && v.turno === i ? Math.max(0, Date.now() + desfase - v.desde) : 0); p.rel.textContent = reloj(r); p.rel.classList.toggle('poco', r < 20e3); const sg = Math.ceil(r / 1000); if (i === mio && v.turno === mio && r < 10e3 && sg !== ultS && !v.fin) { ultS = sg; sfx.tic() } }) }
  })
  if (import.meta.env.DEV) (window as any).__aj = { E, ctl, piezas, casa: (sq: string) => { cam.updateMatrixWorld(); const q = pos(sq).setY(en(sq) ? 1.3 : 0).project(cam), b = cv.getBoundingClientRect(); return [b.left + (q.x + 1) / 2 * b.width, b.top + (1 - q.y) / 2 * b.height] }, get v() { return v }, get libre() { return miTurno() } }
  return {
    sync(n) {
      const pri = !v; v = n; desfase = n.now - Date.now(); reglas = new Chess(n.fen)
      if (pri || mostradas !== n.pgn.length) { cola = []; mostradas = n.pgn.length; ocupada = true; void arma(n.fen).then(() => { ocupada = false; if (!vivo) return; pinta(); if (v.fin) termina(); else { if (!n.pgn.length) { anuncia('¡A la batalla!', mio >= 0 ? `Mandas a las ${mio ? 'negras' : 'blancas'}` : 'Estás viendo la partida', 2200, 'oro'); sfx.cuerno(); if (pri && !tocado) { const sg = lado ? -1 : 1, fin = cam.position.clone(), ini = new T.Vector3(sg * 13, 2.2, sg * 15); void lapso(3000, k => { if (!tocado && !tactica) cam.position.lerpVectors(ini, fin, 1 - (1 - k) ** 3) }) } } piensaBot(); void corre() } }) } else pinta()
    },
    msg(m) {
      if (!v) return
      if (m.k === 'mov') { espero = false; Object.assign(v, { fen: m.fen, reloj: m.reloj, desde: m.desde, pts: m.pts, caidos: m.caidos, turno: 1 - m.i, tablas: '', ult: m }); v.pgn.push(m.san); desfase = m.now - Date.now(); cola.push(m); if (sel) elige(''); void corre() }
      else if (m.k === 'fin') { v.fin = m.fin; v.pts = m.pts; if (!ocupada && !cola.length) { pinta(); termina() } }
      else if (m.k === 'ofrece') { v.tablas = m.pid; pinta() } else if (m.k === 'aviso') aviso(m.t)
    },
    destruye() { vivo = false; mente?.terminate(); clearTimeout(tc); [...piezas].forEach(quita); ctl.dispose(); E.destruye(); capa.remove() },
  }
}
