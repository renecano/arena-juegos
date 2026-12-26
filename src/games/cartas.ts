import * as T from 'three'
import { crearEscena } from '../three/escena'
import { casilla, crearClaro, junta, mat, real, tinte } from '../three/claro'
import { crearMuneco, type Muneco } from '../three/muneco'
import { modeloDe } from '../three/aspectos'
import { canvasTex, loadGlb } from '../three/kit'
import { PILOTOS } from '../../shared/catalog'
import { BARAJAS, PROPIA, CARTA, TURNOS, VIDA, dura, type Carta, type Efecto, type Ev, type Fig, type Golpes, type Jugada } from '../../shared/cartas'
import { AL, AN, corazonPath, espadaPath, nombreDe, pintaCarta, pintaDorso } from './cartas-arte'
import { avatar, confeti, h, ico, reloj } from '../ui'
import { ruido, sfx, tono } from '../sfx'
import type { Montar } from '../juego'
import './cartas.css'

type V3 = T.Vector3
interface Pieza {
  p: number, l: number, f: Fig, c: Carta, base: V3, tarjeta: T.Group, frente: T.MeshPhysicalMaterial, cuerpo: T.Group, m: Muneco, mats: T.MeshStandardMaterial[]
  /** 0 = impreso en la tarjeta, 1 = de pie sobre ella. */ de: number
  pos: V3, a: number, ta: number, giro: number, inc: number, esc: V3, vel: V3, burbuja: T.Mesh, hielo: T.Mesh, tag: HTMLElement, rojo: number, viva: boolean
}
const ESC = .98, PIE = 1.18
const EF: Record<Efecto, [string, string]> = { congela: ['¡Congelado!', '#9fe6ff'], espinas: ['¡Espinas!', '#8be86a'], revive: ['¡Se arma otra vez!', '#fff'], regenera: ['Se recupera', '#8bffb0'], corazon: ['Corazón +3', '#ff9ab0'], primero: ['Pega primero', '#ffd23f'], doble: ['Doble golpe', '#ffd23f'], vuela: ['¡Directo al corazón!', '#ffd23f'], energia: ['+1 de energía', '#6fe6ff'], debilita: ['¡Debilitado!', '#6fe0a0'], roba: ['Carta extra', '#ffd9a0'], canon: ['¡Cañonazo!', '#ff9a5a'], maldice: ['¡Maldición!', '#ffd23f'], arrolla: ['¡Arrolla!', '#a8f06a'], rebota: ['¡Portal!', '#d49aff'], escudo: ['Escudo', '#a8d0ff'], terremoto: ['¡Terremoto!', '#ffb070'], relampago: ['¡Rayo!', '#8ffff0'], drena: ['Roba vida', '#ff9ab0'], anima: ['¡Ánimo!', '#ffb84a'], crece: ['Más fuerte', '#ffb84a'], armadura: ['Armadura', '#ffd9a0'], escudos: ['Escudos para todos', '#ffe08a'], resucita: ['¡Vuelve alguien!', '#ffb050'], fuego: ['¡Fuego!', '#ff8a3a'] }

export const montar: Montar = async e => {
  const E = crearEscena(e.el, { fov: 38, brillo: [.16, .5, 1], lejos: 220, trazo: { fuerza: 0, vivo: 1.08 } }), { s, cam } = E, calma = matchMedia('(prefers-reduced-motion: reduce)').matches, tac = matchMedia('(pointer: coarse)').matches
  const pils = [...new Set([...BARAJAS.flatMap(b => b.cartas)].map(i => { const q = CARTA.get(i)!.quien, p = PILOTOS.find(x => x.id === q); return modeloDe(p ?? PILOTOS[0], p ? undefined : q) }))]
  const [C] = await Promise.all([crearClaro(E), ...pils.map(loadGlb), loadGlb('ro_anim')])
  let vivo = true, v: any = null, yo = 0, juego = false, plan: Jugada[] = [], sel = 0, listo = false, hasta = 0, animando = false, vel = 1, ultT = -1
  const piezas = new Map<string, Pieza>(), K = (p: number, l: number) => p + '' + l, en = (p: number, l: number) => piezas.get(K(p, l)), lado = (p: number) => p === yo ? 1 : -1, corDe = (p: number) => C.cor[p === yo ? 0 : 1]
  const espacio = (p: number, l: number) => casilla(l, p === yo), vida = [VIDA, VIDA]

  // --- Reloj de animación: todo va por aquí para poder apurarse si el servidor ya va adelante
  let reloj0 = 0; const tws: { t0: number, d: number, f: (k: number) => void, ok: () => void }[] = []
  const tw = (d: number, f: (k: number) => void = () => {}, en0 = 0) => new Promise<void>(ok => { tws.push({ t0: reloj0 + en0, d: Math.max(1, d), f, ok }) })
  const sal = (k: number) => 1 - (1 - k) ** 3, ent = (k: number) => k * k * k, sua = (k: number) => k * k * (3 - 2 * k), reb = (k: number) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2

  // --- Interfaz
  const turnoB = h('b', {}), turnoS = h('span', {}), arriba = h('div', { class: 'cv-tur' }, turnoB, turnoS), mano = h('div', { class: 'cv-mano' }), gemas = h('div', { class: 'cv-gem' }), va = h('button', { class: 'btn cv-va', onclick: () => confirma() }, 'Pelear'), centro = h('div', { class: 'cv-cen', hidden: true }), aviso = h('div', { class: 'cv-avi', hidden: true }), lupa = h('div', { class: 'cv-lupa', hidden: true }), elige = h('div', { class: 'cv-eli', hidden: true }), rival = h('div', { class: 'cv-riv' }), tags = h('div', { class: 'cv-tags' })
  const vidas = [0, 1].map(() => { const b = h('b', {}), n = h('span', {}); return { el: h('div', { class: 'cv-vida' }, h('i', { html: `<svg viewBox="0 0 24 24"><path d="${corazonPath}"/></svg>` }), b, n), b, n } })
  const pie = h('div', { class: 'cv-pie' }, gemas, mano, va), capa = h('div', { class: 'cv-capa' }, tags, vidas[0].el, vidas[1].el, arriba, rival, centro, aviso, pie, lupa, elige); e.el.append(capa)
  let tCen = 0, tAvi = 0; const grita = (t: string, x = '', ms = 1300) => { centro.replaceChildren(h('b', {}, t), x ? h('span', {}, x) : ''); centro.hidden = false; centro.style.animation = 'none'; void centro.offsetWidth; centro.style.animation = ''; clearTimeout(tCen); tCen = window.setTimeout(() => centro.hidden = true, ms) }
  const di = (t: string, ms = 2600) => { aviso.textContent = t; aviso.hidden = false; clearTimeout(tAvi); tAvi = window.setTimeout(() => aviso.hidden = true, ms) }
  const PV = new T.Vector3(), pantalla = (p: V3) => { PV.copy(p).project(cam); return [(PV.x + 1) / 2 * e.el.clientWidth, (1 - PV.y) / 2 * e.el.clientHeight, PV.z] as const }
  const flota = (p: V3, t: string, cl = '', color = '') => { const [x0, y0] = pantalla(p), W = e.el.clientWidth, m = Math.min(W / 2, cl.includes('pod') || cl.includes('txt') ? t.length * (W < 820 ? 8 : 10.5) + 12 : 44), x = Math.max(m, Math.min(W - m, x0)), y = Math.max(110, y0), q = h('div', { class: 'cv-num ' + cl, style: `left:${x}px;top:${y}px;${color ? `--k:${color}` : ''}` }, t); capa.append(q); setTimeout(() => q.remove(), 1300) }

  // --- Tarjetas
  const rr = (w: number, a: number, r: number) => { const c = new T.Shape(); c.moveTo(-w / 2 + r, -a / 2); c.lineTo(w / 2 - r, -a / 2); c.absarc(w / 2 - r, -a / 2 + r, r, -Math.PI / 2, 0); c.lineTo(w / 2, a / 2 - r); c.absarc(w / 2 - r, a / 2 - r, r, 0, Math.PI / 2); c.lineTo(-w / 2 + r, a / 2); c.absarc(-w / 2 + r, a / 2 - r, r, Math.PI / 2, Math.PI); c.lineTo(-w / 2, -a / 2 + r); c.absarc(-w / 2 + r, -a / 2 + r, r, Math.PI, Math.PI * 1.5); return c }
  const CW = 2.14, CH = CW * AL / AN, forma = rr(CW, CH, .19), gCara = new T.ShapeGeometry(forma, 8), gCanto = new T.ExtrudeGeometry(forma, { depth: .05, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -.025); { const u = gCara.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) / CW + .5, u.getY(i) / CH + .5) }
  const tex = (c: HTMLCanvasElement) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t }, impresas = new Map<string, Promise<[T.Texture, T.Texture]>>(), dibujos = new Map<string, Promise<HTMLCanvasElement>>()
  const dibujo = (id: string) => { let q = dibujos.get(id); if (!q) { q = pintaCarta(id); dibujos.set(id, q) } return q }
  const impresa = (id: string) => { let q = impresas.get(id); if (!q) { q = Promise.all([dibujo(id), pintaCarta(id, true)]).then(([a, b]) => [tex(a), tex(b)]); impresas.set(id, q) } return q }
  const canto = mat(0xf2b63a, { metalness: .5, roughness: .3 }), dorsoM = mat(0xffffff, { map: tex(pintaDorso()), roughness: .35, clearcoat: 1, clearcoatRoughness: .15 })
  const tarjeta = (t: T.Texture | null) => { const g = new T.Group(), f = mat(0xffffff, { map: t, roughness: .5, clearcoat: .45, clearcoatRoughness: .3, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .1 }), a = new T.Mesh(gCara, f), b = new T.Mesh(gCara, dorsoM), c = new T.Mesh(gCanto, canto); a.position.z = .027; b.position.z = -.027; b.rotation.y = Math.PI; for (const x of [a, b, c]) { x.castShadow = x.receiveShadow = true; g.add(x) } g.rotation.x = -Math.PI / 2; return { g, f } }

  // --- Lo que algunos llevan en la mano
  const tub = (a: number, b: number, l: number, y: number, c: number, x = 0) => tinte(new T.CylinderGeometry(a, b, l, 14).translate(x, y, 0), c), cub = (w: number, a: number, l: number, x: number, y: number, c: number) => tinte(new T.BoxGeometry(w, a, l, 2, 2, 2).translate(x, y, 0), c)
  const hoja = (curva: number, c: number, an = .16) => { const f = new T.Shape(); f.moveTo(-an / 2, .28); f.quadraticCurveTo(-an / 2 + curva, .9, curva * 1.7, 1.5); f.quadraticCurveTo(an / 2 + curva, .9, an / 2, .28); return tinte(new T.ExtrudeGeometry(f, { depth: .03, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }).translate(0, 0, -.015), c) }
  const espada = (cu: number, gu: number) => [hoja(cu, 0xe6eef6), tub(.045, .05, .34, .08, 0x5a2a1a), cub(.42, .08, .13, 0, .27, gu), tinte(new T.SphereGeometry(.075, 12, 10).translate(0, -.12, 0), gu)], baston = (c: number, o: number) => [tub(.045, .055, 1.7, .4, c), tinte(new T.IcosahedronGeometry(.17, 3).translate(0, 1.36, 0), o), tinte(new T.TorusGeometry(.2, .035, 8, 24).translate(0, 1.36, 0), 0xf0b13e)]
  const LLEVA: Record<string, () => T.BufferGeometry[]> = { caballero: () => espada(0, 0xf0b13e), samurai: () => espada(.12, 0x1d1226), pirata: () => espada(.2, 0xf0b13e), ninja: () => espada(.03, 0xe0334c), picaro: () => espada(.05, 0x8a5a30), barbaro: () => [tub(.05, .06, 1.2, .35, 0x6b3d20), tinte(new T.CapsuleGeometry(.27, .5, 8, 20).rotateZ(Math.PI / 2).translate(0, 1.0, 0), 0x8d97a5), ...[-.3, .3].map(x => tinte(new T.TorusGeometry(.275, .04, 8, 24).rotateY(Math.PI / 2).translate(x, 1.0, 0), 0xf0b13e))], vikingo: () => [tub(.045, .055, 1.3, .4, 0x6b3d20), ...[-1, 1].map(k => { const f = new T.Shape(); f.moveTo(0, .72); f.quadraticCurveTo(k * .3, .74, k * .5, .52); f.quadraticCurveTo(k * .62, .9, k * .5, 1.26); f.quadraticCurveTo(k * .3, 1.04, 0, 1.06); return tinte(new T.ExtrudeGeometry(f, { depth: .05, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }).translate(0, 0, -.025), 0xd5dde6) })], maga: () => baston(0x5a2a7a, 0xb06cff), nigromante: () => baston(0x2a2f3a, 0x48f0dc), faraon: () => baston(0xf0b13e, 0x2f6bff), pastora: () => baston(0x9a6236, 0xff7a9a), robot: () => [tub(.07, .08, .8, .3, 0xb9c4cf), tinte(new T.TorusGeometry(.2, .08, 10, 20, 4.6).rotateZ(-.7).translate(0, .85, 0), 0xb9c4cf)], fogon: () => [tub(.045, .05, 1.0, .25, 0x6b3d20), cub(.3, .4, .06, 0, .9, 0x59616f)] }
  const objetos = new Map<string, T.BufferGeometry>(), matO = mat(0xffffff, { vertexColors: true, roughness: .3, metalness: .25, clearcoat: .6 })

  // --- Personajes
  const hieloG = junta(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283, y = .35 + (i * 7 % 5) * .16; return tinte(new T.ConeGeometry(.24, y * 2.6, 5).rotateZ(.16 * Math.sin(a * 3)).translate(Math.sin(a) * .52, y, Math.cos(a) * .52), 0xc9f4ff) })), hieloM = mat(0xbfefff, { roughness: .08, transparent: true, opacity: .72, clearcoat: 1, emissive: 0x4ab8ff, emissiveIntensity: .25 })
  const burM = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 0 } }, vertexShader: 'varying vec3 n,w,o;void main(){o=position;n=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);w=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: 'uniform float t,k;varying vec3 n,w,o;void main(){float f=pow(1.-abs(dot(n,w)),2.2);vec3 q=abs(fract(o*3.+vec3(0,t*.1,0))-.5);float r=smoothstep(.44,.5,max(q.x,max(q.y,q.z)));gl_FragColor=vec4(vec3(.35,.7,1.)*(f*1.5+r*.16+.05)*k,1.);}' })
  const ovalo = new T.SphereGeometry(1.12, 40, 28).scale(1, 1.32, 1)
  const crea = async (p: number, l: number, f: Fig): Promise<Pieza> => {
    const c = CARTA.get(f.id)!, pil = PILOTOS.find(x => x.id === c.quien), [m, t] = await Promise.all([crearMuneco(pil ?? PILOTOS[0], () => undefined, false, pil ? undefined : c.quien), impresa(f.id)]), ta = tarjeta(t[0]), cuerpo = new T.Group(), vistos = new Set<T.Material>(), mats: T.MeshStandardMaterial[] = []; if (m.arma) m.arma.visible = false
    m.g.traverse(o => { const k = (o as T.Mesh).material as T.MeshStandardMaterial; if (k?.isMeshStandardMaterial && !vistos.has(k)) { vistos.add(k); real(k); k.needsUpdate = true; mats.push(k) } })
    if (LLEVA[f.id] && m.mano) { let g = objetos.get(f.id); if (!g) objetos.set(f.id, g = junta(LLEVA[f.id]())); const o = new T.Mesh(g, matO); o.castShadow = true; m.mano.add(o) }
    cuerpo.add(m.g); m.g.scale.setScalar(ESC); const base = espacio(p, l), bu = new T.Mesh(ovalo, burM()), hi = new T.Mesh(hieloG, hieloM); bu.position.y = 1.2; bu.visible = hi.visible = false; hi.castShadow = true; cuerpo.add(bu, hi); ta.g.position.copy(base)
    const tag = h('div', { class: 'cv-tag' + (p === yo ? ' mia' : '') })
    return { p, l, f: { ...f }, c, base, tarjeta: ta.g, frente: ta.f, cuerpo, m, mats, de: 1, pos: new T.Vector3(0, 0, .12), a: 0, ta: 0, giro: 0, inc: 0, esc: new T.Vector3(1, 1, 1), vel: new T.Vector3(), burbuja: bu, hielo: hi, tag, rojo: 0, viva: true }
  }
  const mira = (z: Pieza) => z.p === yo ? (z.l === 2 ? -1 : 1) * 1.12 : (z.l - 1) * -.42 || .3
  const mete = (z: Pieza) => { const k = K(z.p, z.l), a = piezas.get(k); if (a) saca(a); piezas.set(k, z); s.add(z.tarjeta, z.cuerpo); tags.append(z.tag); numeros(z) }
  const saca = (z: Pieza) => { z.viva = false; s.remove(z.tarjeta, z.cuerpo); z.tag.remove(); z.frente.dispose(); z.burbuja.geometry !== ovalo && z.burbuja.geometry.dispose(); if (piezas.get(K(z.p, z.l)) === z) piezas.delete(K(z.p, z.l)) }
  const svg = (d: string) => h('i', { html: `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>` })
  const numeros = (z: Pieza, late = '') => { const f = z.f, a = h('span', { class: 'at' + (f.a > z.c.a ? ' mas' : f.a < z.c.a ? ' menos' : '') + (late === 'a' ? ' late' : '') }, svg(espadaPath), h('b', {}, f.a)), b = h('span', { class: 've' + (f.v < f.m ? ' menos' : '') + (late === 'v' ? ' late' : '') }, svg(corazonPath), h('b', {}, Math.max(0, f.v))); z.tag.replaceChildren(a, b) }
  const pone = async (z: Pieza) => { z.frente.map = z.frente.emissiveMap = (await impresa(z.f.id))[1]; z.frente.needsUpdate = true }

  // --- Efectos
  const col = (c: string) => new T.Color(c).getHex(); let temblor = 0
  const sacude = (k: number) => { if (!calma) temblor = Math.max(temblor, k) }
  const chispas = (p: V3, c: T.ColorRepresentation, n = 30, f = 3.4, t = .15) => { C.brillo.emit(p, { v: [0, 2, 0], spread: f, color: c, size: t, life: .7, n, g: 6 }) }
  const polvo = (p: V3, n = 14, c = 0xe8d2a8) => C.humo.emit(p, { v: [0, .7, 0], spread: 1.7, color: c, a: .55, size: .55, grow: 1.1, life: .8, n })
  const vaMesh = (m: T.Mesh | T.Group, d: number, f: (k: number) => void) => { s.add(m); return tw(d, f).then(() => { s.remove(m) }) }
  const luzM = (c: T.ColorRepresentation, o = 1) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })
  const onda = (p: V3, c: T.ColorRepresentation, r = 3, d = 520) => { const m = new T.Mesh(new T.RingGeometry(.82, 1, 56).rotateX(-Math.PI / 2), luzM(c, .9)); m.position.copy(p).setY(p.y + .07); return vaMesh(m, d, k => { m.scale.setScalar(.2 + sal(k) * r); m.material.opacity = .9 * (1 - k) }) }
  const tajo = (p: V3, c: T.ColorRepresentation, a: number) => { const m = new T.Mesh(new T.RingGeometry(.72, 1.25, 40, 1, 0, 2.5), luzM(new T.Color(c).lerp(new T.Color(0xffffff), .5))); m.position.copy(p); m.quaternion.copy(cam.quaternion); m.rotateZ(a); return vaMesh(m, 260, k => { m.scale.setScalar(.7 + k * .8); m.rotateZ(-.09); m.material.opacity = 1 - k * k }) }
  const estrella = canvasTex(128, (g, z) => { g.translate(z / 2, z / 2); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 20; i++) { const r = i % 2 ? z * .19 : z * (.42 + (i % 4) * .035), a = i / 20 * 6.283; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r) } g.closePath(); g.fill() })
  const pum = (p: V3, c: T.ColorRepresentation, t = 1.7) => { for (const [q, e1] of [[c, 1], [0xffffff, .62]] as const) { const m = new T.Sprite(new T.SpriteMaterial({ map: estrella, color: q, transparent: true, depthTest: false })); m.position.copy(p); m.material.rotation = Math.random() * 6; s.add(m); tw(240, k => { m.scale.setScalar(t * e1 * (.5 + sal(k) * .8)); m.material.opacity = 1 - ent(k) }).then(() => { s.remove(m); m.material.dispose() }) } }
  const rayo = (a: V3, b: V3, c: T.ColorRepresentation, d = 420, gr = .07) => { const G = new T.Group(), arma = () => { G.clear(); const l: V3[] = []; for (let i = 0; i <= 9; i++) { const k = i / 9, q = a.clone().lerp(b, k); if (i && i < 9) q.add(new T.Vector3((Math.random() - .5) * .55, (Math.random() - .5) * .45, (Math.random() - .5) * .45)); l.push(q) } const cu = new T.CatmullRomCurve3(l, false, 'catmullrom', .1); G.add(new T.Mesh(new T.TubeGeometry(cu, 30, gr, 6), luzM(0xffffff)), new T.Mesh(new T.TubeGeometry(cu, 30, gr * 3, 6), luzM(c, .5))) }; let n = -1; return vaMesh(G, d, k => { const i = Math.floor(k * 7); if (i !== n) { n = i; arma() } }) }
  const vuelo = (o: T.Object3D, a: V3, b: V3, alto: number, d: number, gira = 9, cada?: (p: V3) => void) => { s.add(o); return tw(d, k => { o.position.lerpVectors(a, b, k); o.position.y += Math.sin(k * Math.PI) * alto; o.rotation.x = k * gira; o.rotation.z = k * gira * .6; cada?.(o.position) }).then(() => { s.remove(o) }) }
  const PROY: Record<string, () => T.Object3D> = {}, esf = (r: number, c: number, o: T.MeshPhysicalMaterialParameters = {}) => new T.Mesh(new T.SphereGeometry(r, 20, 16), mat(c, o)); Object.assign(PROY, {
    copito: () => esf(.26, 0xffffff, { roughness: .95 }), nopal: () => new T.Mesh(junta([...Array.from({ length: 16 }, (_, i) => { const y = 1 - (i + .5) / 8, a = i * 2.4, r = Math.sqrt(1 - y * y), n = new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); return tinte(new T.ConeGeometry(.035, .22, 6).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), n)).translate(n.x * .25, n.y * .25, n.z * .25), 0xfff3c8) }), tinte(new T.SphereGeometry(.2, 18, 14), 0x4cb84a)]), matO),
    huesos: () => new T.Mesh(junta([tub(.055, .055, .5, 0, 0xfff6e0), ...[[-.07, .27], [.07, .27], [-.07, -.27], [.07, -.27]].map(([x, y]) => tinte(new T.SphereGeometry(.09, 12, 10).translate(x, y, 0), 0xfff6e0))]), matO), elote: () => new T.Mesh(junta(Array.from({ length: 9 }, (_, i) => tinte(new T.SphereGeometry(.1, 12, 10).translate((i % 3 - 1) * .2, ((i / 3 | 0) - 1) * .2, (i * 7 % 3 - 1) * .18), i % 2 ? 0xffd035 : 0xfff0a0))), matO),
    ajolote: () => esf(.3, 0x9fe8ff, { transparent: true, opacity: .55, roughness: .05, clearcoat: 1 }), encapuchada: () => new T.Mesh(junta([tinte(new T.SphereGeometry(.19, 18, 14), 0x2fe08a), tub(.07, .07, .2, .22, 0xe8fff0), tub(.06, .08, .1, .35, 0x8a5a30)]), matO) })
  const brinca = (z: Pieza, d: number, alto: number, hasta0: V3) => { const de = z.pos.clone(); return tw(d, k => { z.pos.lerpVectors(de, hasta0, k); z.pos.y = de.y + (hasta0.y - de.y) * k + Math.sin(k * Math.PI) * alto; const q = Math.sin(k * Math.PI); z.esc.set(1 - q * .07, 1 + q * .13, 1 - q * .07) }).then(() => { z.esc.set(1, 1, 1) }) }
  const aplasta = (z: Pieza, k0 = .28, d = 320) => tw(d, k => { const q = Math.sin(k * Math.PI * 2.5) * (1 - k) * k0; z.esc.set(1 + q, 1 - q, 1 + q) }).then(() => { z.esc.set(1, 1, 1) })
  const pecho = (z: Pieza) => z.base.clone().add(z.pos).add(new T.Vector3(0, 1.15, 0)), corP = (p: number) => corDe(p).g.position.clone().add(new T.Vector3(0, .3, 0))

  /** Aplica números, sacudidas y letreros de un suceso. */
  const golpea = (g: Golpes, de?: Carta) => {
    let duro = 0
    for (const i of g.imp ?? []) { const z = en(i.p, i.l); if (!z) continue; const q = pecho(z); z.f.v = i.v; duro = Math.max(duro, i.n)
      if (i.esc) { z.f.esc = false; chispas(q, 0x8fd0ff, 46, 4); flota(q, 'Escudo', 'txt', '#a8d0ff'); tono(1500, .4, { t: 'triangle', v: .2, f2: 2600 }); aplasta(z, .1) }
      else { z.rojo = 1; pum(q, de?.color ?? '#ffd23f', 1.4 + i.n * .16); chispas(q, de?.color ?? 0xffd23f, 22 + i.n * 6); flota(q, i.n ? `-${i.n}` : '0'); z.m.gesto('dano', 1.2); const em = z.p === yo ? 1 : -1, p0 = z.pos.z; tw(260, k => { z.pos.z = p0 + Math.sin(k * Math.PI) * .32 * em }); numeros(z, 'v') } }
    for (const c of g.cor ?? []) { const q = corP(c.p); vida[c.p] = c.v; if (c.n > 0) { duro = Math.max(duro, c.n); corDe(c.p).golpe = 1; pum(q, 0xffd23f, 2 + c.n * .12); chispas(q, c.p === yo ? 0xff4a5a : 0xa070ff, 40, 4.5); flota(q, `-${c.n}`, 'gran'); sfx.golpe(); C.anima(.8) } else { flota(q, `+${-c.n}`, 'gran bien'); chispas(q, 0x7dffa0, 34, 2.6); sfx.bien() } pintaVidas(c.p) }
    if (g.imp?.some(i => !i.esc) || g.cor?.some(c => c.n > 0)) { ruido(.14, { f: 420 + duro * 40, v: .4 + duro * .05, tipo: 'lowpass' }); tono(150, .2, { v: .4, f2: 50 }); sacude(.08 + duro * .035) }
    for (const i of g.cura ?? []) { const z = en(i.p, i.l); if (z) { z.f.v = i.v; numeros(z, 'v'); flota(pecho(z), `+${i.n}`, 'bien'); chispas(pecho(z), 0x7dffa0, 24, 1.8) } }
    for (const i of g.sube ?? []) { const z = en(i.p, i.l); if (z) { z.f.a = i.a; numeros(z, 'a'); flota(pecho(z), `${i.n > 0 ? '+' : ''}${i.n} ataque`, 'txt', i.n > 0 ? '#ffc84a' : '#7fd8a0'); chispas(pecho(z), i.n > 0 ? 0xffb52e : 0x3aa06a, 26, 2); aplasta(z, .16) } }
    for (const [p, l] of g.esc ?? []) { const z = en(p, l); if (z) { z.f.esc = true; tono(900, .5, { t: 'triangle', v: .18, f2: 1700 }) } }
    for (const [p, l] of g.hie ?? []) { const z = en(p, l); if (z) { z.f.hie = true; chispas(pecho(z), 0xbff0ff, 40, 3); tono(2100, .5, { t: 'triangle', v: .15, f2: 3200 }) } }
  }

  // --- Cámara
  const ojo = new T.Vector3(0, 9, 12), foco = new T.Vector3(), camB = new T.Vector3(), lookB = new T.Vector3(), ca = new T.Vector3(0, 7, 17), lk = new T.Vector3(); let plano0 = 0, planoT = 0; const camP = new T.Vector3(), lookP = new T.Vector3(); let rapida = 5
  const encuadra = () => { const a = cam.aspect, alto = a < 1; camB.set(0, alto ? 13.2 / Math.max(.44, a) * .79 : 8.2 + Math.max(0, 1.7 - a) * 4, alto ? 13.2 / Math.max(.44, a) * .66 : 10.9 + Math.max(0, 1.7 - a) * 4.6); lookB.set(0, alto ? -.4 : -.25, alto ? 1.9 : .75) }
  const acerca = (p: V3, q: V3, r = 6) => { if (calma) return; camP.copy(p); lookP.copy(q); planoT = 1; rapida = r }, aleja = () => { planoT = 0; rapida = 4 }

  // --- Salir de la tarjeta
  const sale = async (z: Pieza, d: number, trae: boolean) => {
    const c = z.c, epico = c.c >= 5, b = z.base, t = z.tarjeta, S = lado(z.p), k = d / 1650; z.de = 0; z.a = z.ta = 0; z.cuerpo.visible = false; z.tag.style.opacity = '0'
    const de = trae ? b.clone().add(new T.Vector3(0, 6, 0)) : new T.Vector3(b.x * .4, 3.4, S * 8.5), ya = z.p === yo && !trae && fijas.has(z.l)
    if (ya) quitaFija(z.l); else { ruido(.25, { f: 900, f2: 2600, v: .2 }); await tw(300 * k, q => { const u = sal(q); t.position.lerpVectors(de, b, u); t.position.y += Math.sin(q * Math.PI) * 1.1; t.rotation.set(-Math.PI / 2 + (1 - u) * 1.2, (1 - u) * Math.PI * (z.p === yo ? 2 : 3), (1 - u) * .8, 'YXZ') }) ; t.rotation.set(-Math.PI / 2, 0, 0) }
    t.position.copy(b); polvo(b, 10); sacude(.06); tono(180, .12, { v: .35, f2: 70 })
    const lx = b.x + (b.x > 1 ? -1.7 : 1.7) * (epico ? .8 : .55), ap = cam.aspect < 1 ? 1.5 : 1; acerca(new T.Vector3(lx, epico ? 1.9 : 3.3, b.z + (epico ? 5.6 : 6.6) * ap), new T.Vector3(b.x, 1.15, b.z), 8)
    // La tarjeta brilla y se vacía: el dibujo se levanta
    const halo = new T.Mesh(new T.CylinderGeometry(1.45, 1.05, 3.4, 40, 1, true).translate(0, 1.7, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { c: { value: new T.Color(c.color) }, k: { value: 0 }, t: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform vec3 c;uniform float k,t;varying vec2 u;void main(){float r=.45+.55*sin(u.x*50.+sin(u.x*17.+t*3.)*2.);gl_FragColor=vec4(mix(c,vec3(1.),.25)*pow(1.-u.y,2.)*r*k*.9,1.);}' })); halo.position.copy(b); s.add(halo)
    tw(d * .62, q => { const u = halo.material.uniforms; u.k.value = Math.sin(Math.min(1, q * 1.15) * Math.PI); u.t.value = reloj0 / 1000 }).then(() => { s.remove(halo); halo.geometry.dispose(); halo.material.dispose() })
    tw(200 * k, q => { z.frente.emissiveIntensity = .1 + q * 1.3 }).then(() => tw(420 * k, q => { z.frente.emissiveIntensity = 1.4 - q * 1.25 }))
    sfx.magia(); if (epico) { tono(70, .9, { v: .5, f2: 140 }); C.anima(1) }
    await tw(170 * k); await pone(z); z.cuerpo.visible = true; onda(b, c.color, epico ? 3.6 : 2.3); if (epico) { onda(b, 0xffffff, 5, 700); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; C.brillo.emit({ x: b.x + Math.cos(a) * 1.3, y: .2, z: b.z + Math.sin(a) * 1.3 }, { v: [-Math.sin(a) * 2, 3 + Math.random() * 2, Math.cos(a) * 2], spread: .4, color: c.color, size: .2, life: 1, n: 2 }) } }
    // Se despega como hoja de papel, se infla y brinca a su lugar
    await tw(430 * k, q => { z.de = q < .72 ? sua(q / .72) * .82 : .82 + reb((q - .72) / .28) * .18 }); z.de = 1; C.brillo.emit(pecho(z), { v: [0, 1.5, 0], spread: 2.6, color: c.color, size: .16, life: .9, n: 30 })
    z.m.todo('cheer', { vel: 1.25 }); await brinca(z, 330 * k, epico ? 1.25 : .75, new T.Vector3(0, 0, .12)); polvo(b, 16); sacude(epico ? .24 : .1); tono(120, .16, { v: .4, f2: 50 }); aplasta(z, .3, 380); z.tag.style.opacity = ''; numeros(z)
    if (epico) grita(nombreDe(c), '', 1000); await tw(Math.max(0, 200 * k)); z.ta = mira(z)
  }
  /** Vuelve a ser dibujo: se aplana contra su tarjeta y la tarjeta se va. */
  const cae = async (z: Pieza, d: number) => { z.tag.style.opacity = '0'; z.m.todo('muere', { vel: 2.1, fija: true }); tono(330, .4, { t: 'triangle', v: .2, f2: 90 }); chispas(pecho(z), z.c.color, 40, 3); await tw(d * .42); z.m.suelta(); const a0 = z.a, z0 = z.pos.clone(); await tw(d * .28, k => { z.de = 1 - ent(k); z.a = z.ta = a0 * (1 - k); z.pos.lerpVectors(z0, new T.Vector3(0, 0, .12), k) }); z.cuerpo.visible = false; C.humo.emit(z.base, { v: [0, 1.4, 0], spread: 1.3, color: 0x8a7a9a, a: .5, size: .5, grow: 1, life: .8, n: 14 }); await tw(d * .28, k => { z.tarjeta.scale.setScalar(1 - ent(k)); z.tarjeta.rotation.z = k * 2; z.tarjeta.position.y = z.base.y + k * .8 }); saca(z) }

  // --- Pegar: cada quien con su movimiento
  const pega = async (z: Pieza, a: 'frente' | 'cor', d: number, impacto: () => void) => {
    const S = lado(z.p), r = a === 'frente' ? en(1 - z.p, z.l) : undefined, fin = r ? r.base.clone().add(r.pos) : corDe(1 - z.p).g.position.clone().setY(.35), casa = new T.Vector3(0, 0, .12), rel = fin.clone().sub(z.base), an = Math.atan2(rel.x, rel.z), dis = Math.hypot(rel.x, rel.z), c = z.c, H = d * .46
    let mov = c.mov; const lejos = mov === 'lanza' || mov === 'rayo', dos = !!r && r.c.mov !== 'lanza' && r.c.mov !== 'rayo' && chocan.has(z.l), cerca = rel.clone().multiplyScalar(dos ? .5 - .55 / dis : (dis - 1.1) / dis).setY(a === 'cor' ? .5 : 0); z.ta = an
    const arriba0 = r ? pecho(r) : corP(1 - z.p)
    if (lejos) {
      if (mov === 'lanza') { z.m.todo('lanza', { vel: 1.35 }); await tw(H * .5); const o = (PROY[c.id] ?? PROY.copito)(); ruido(.18, { f: 1400, f2: 700, v: .22 }); await vuelo(o, pecho(z), arriba0, 1.1, H * .5, 11, p => { if (Math.random() < .6) C.brillo.emit(p, { spread: .3, color: c.color, size: .12, life: .35 }) }) }
      else { z.m.todo('hechizo', { vel: 1.2 }); C.brillo.emit(pecho(z), { spread: 1.4, color: c.color, size: .16, life: .4, n: 24 }); tono(320, H / 1000, { t: 'sawtooth', v: .07, f2: 1100 }); await tw(H); const o = pecho(z); o.z -= S * .5; rayo(o, arriba0, c.color, 260); ruido(.25, { f: 3000, f2: 700, v: .3 }) }
      impacto(); await tw(d - H - 60)
    } else if (mov === 'salto') {
      z.m.todo('rueda', { vel: .8 }); tono(300, .3, { v: .15, f2: 700 }); await tw(H * .16); const de = z.pos.clone(), al = cerca.clone(); al.y += .05
      await tw(H * .84, k => { z.pos.lerpVectors(de, al, k); z.pos.y += Math.sin(k * Math.PI) * 2.7; z.inc = k * Math.PI * 2 }); z.inc = 0; onda(z.base.clone().add(z.pos).setY(.06), c.color, 2.6); polvo(z.base.clone().add(z.pos), 12); impacto(); await tw(120); await brinca(z, d - H - 200, 1.1, casa)
    } else if (mov === 'giro') {
      z.m.todo('cheer', { vel: 1.4 }); const de = z.pos.clone(); let n = 0; await tw(H, k => { z.pos.lerpVectors(de, cerca, sua(k)); z.giro = k * k * Math.PI * 6; if (n++ % 2) C.brillo.emit(pecho(z), { v: [Math.sin(z.giro) * 3, 0, Math.cos(z.giro) * 3], spread: .3, color: c.color, size: .15, life: .4, n: 2 }) }); z.giro = 0; tajo(arriba0, c.color, 0); impacto(); await tw(110); await brinca(z, d - H - 190, .6, casa)
    } else if (mov === 'embiste') {
      const de = z.pos.clone(), at = rel.clone().setY(0).multiplyScalar(-.55 / dis); await tw(H * .42, k => { z.pos.copy(de).addScaledVector(at, sal(k)); z.inc = -.22 * k; if (Math.random() < .3) polvo(z.base.clone().add(z.pos), 1) }); const d1 = z.pos.clone(); ruido(.3, { f: 300, f2: 900, v: .3 }); await tw(H * .58, k => { z.pos.lerpVectors(d1, cerca, ent(k)); z.inc = .42; polvo(z.base.clone().add(z.pos), 1) }); z.inc = 0; impacto(); sacude(.2); await tw(120); await brinca(z, d - H - 200, .5, casa)
    } else if (mov === 'corta') {
      const de = z.pos.clone(), al = cerca.clone(); z.m.gesto('sarten', 1.1); await tw(H * .62, k => { z.esc.set(1 + k * .06, 1 - k * .1, 1 + k * .06) }); z.esc.set(1, 1, 1); ruido(.12, { f: 5000, f2: 2200, q: 2, v: .35 }); await tw(H * .38, k => { z.pos.lerpVectors(de, al, sal(k)); C.brillo.emit(pecho(z), { spread: .25, color: c.color, size: .42, life: .28, a: .7, n: 2 }) }); sfx.espada(); tajo(arriba0, c.color, 2.3); tajo(arriba0, 0xffffff, .3); impacto(); await tw(150); await brinca(z, d - H - 230, .7, casa)
    } else {
      const de = z.pos.clone(); await tw(H * .72, k => { z.pos.lerpVectors(de, cerca, k); z.vel.copy(cerca).sub(de).multiplyScalar(1000 / (H * .72)); if (k > .45 && !z.rojo) z.rojo = -.01; }); z.vel.set(0, 0, 0); z.rojo = 0; z.m.gesto('sarten', 1.9); await tw(H * .28); tajo(arriba0, c.color, 1.2); impacto(); await tw(130); await brinca(z, d - H - 210, .55, casa)
    }
    z.pos.copy(casa); z.inc = z.giro = 0; z.ta = mira(z)
  }
  const chocan = new Set<number>()

  // --- Poderes
  const poder = async (ev: Extract<Ev, { k: 'poder' }>, d: number) => {
    const z = en(ev.p, ev.l), q = 1 - ev.p, r = en(q, ev.l), [t, co] = EF[ev.ef], c = z?.c ?? CARTA.get('faraon')!, o = z ? pecho(z) : espacio(ev.p, ev.l).add(new T.Vector3(0, 1, 0)); flota(o.clone().setY(o.y + 1.45), ev.ef === 'corazon' ? `Corazón +${-(ev.cor?.[0].n ?? 0)}` : t, 'pod', co)
    const grande = ['fuego', 'terremoto', 'relampago'].includes(ev.ef); if (grande) acerca(new T.Vector3(o.x * .4, 5.2, 9.8 * (cam.aspect < 1 ? 1.5 : 1)), new T.Vector3(o.x * .3, .8, -.4), 5); else if (['congela', 'debilita', 'canon', 'rebota', 'maldice'].includes(ev.ef)) acerca(new T.Vector3(o.x * .7, 5, 8.6 * (cam.aspect < 1 ? 1.5 : 1)), new T.Vector3(o.x * .8, .8, 0), 5)
    if (z && r && ['congela', 'debilita', 'canon', 'rebota'].includes(ev.ef)) { const x = r.base.clone().sub(z.base); z.ta = Math.atan2(x.x, x.z) }
    const lanza = async (id: string, a: V3, b: V3) => { z?.m.todo('lanza', { vel: 1.4 }); await tw(d * .22); await vuelo((PROY[id] ?? PROY.copito)(), a, b, 1, d * .26, 10) }
    const almas = (b: V3, color: T.ColorRepresentation, a = o) => Promise.all([0, 1, 2, 3, 4].map(i => { const m = esf(.13, new T.Color(color).getHex(), { emissive: color, emissiveIntensity: .9 }); m.visible = false; return tw(i * 45).then(() => { m.visible = true; return vuelo(m, a, b, .8 + i * .3, d * .4, 4, p => C.brillo.emit(p, { spread: .15, color, size: .14, life: .35 })) }) }))
    switch (ev.ef) {
      case 'congela': await lanza('copito', o, r ? pecho(r) : o); golpea(ev, c); break
      case 'debilita': await lanza('encapuchada', o, r ? pecho(r) : o); if (r) C.humo.emit(pecho(r), { v: [0, .6, 0], spread: 1.2, color: 0x4fe08a, a: .6, size: .7, grow: 1, life: 1, n: 18 }); golpea(ev, c); break
      case 'canon': { z?.m.todo('tiro1', { vel: 1 }); await tw(d * .2); sfx.boom(); const b = r ? pecho(r) : corP(q); C.humo.emit(o, { v: [0, .4, -lado(ev.p) * 2], spread: 1, color: 0xf0ece4, a: .7, size: .6, grow: 1.5, life: .7, n: 14 }); await vuelo(esf(.27, 0x22252e, { metalness: .6, roughness: .3 }), o, b, .5, d * .22, 6, p => C.humo.emit(p, { color: 0x777780, a: .4, size: .3, grow: .6, life: .4 })); C.brillo.emit(b, { v: [0, 2, 0], spread: 4, color: 0xff8a2a, size: .5, life: .5, n: 40 }); golpea(ev, c); sacude(.3); break }
      case 'relampago': { z?.m.todo('poder', { vel: 1.1 }); tono(90, .8, { v: .4, f2: 200 }); await tw(d * .42); const i = ev.imp?.[0], w = i && en(i.p, i.l), b = w ? w.base.clone().add(w.pos) : o; rayo(new T.Vector3(b.x + .6, 11, b.z - 1), b, c.color, 520, .11); rayo(o, b, c.color, 300, .04); sfx.boom(); onda(b, c.color, 3.2); golpea(ev, c); sacude(.42); break }
      case 'fuego': { if (z) z.ta = lado(z.p) > 0 ? Math.PI : 0; z?.m.todo('hechizo', { vel: .8 }); await tw(d * .2); ruido(d * .0006, { f: 500, f2: 1600, v: .5, tipo: 'lowpass' }); const S = lado(ev.p); await tw(d * .4, k => { const x = -5.2 + k * 10.4, b = o.clone(); b.y += .55; b.z -= S * .45; const dir = new T.Vector3(x, .7, -S * 2).sub(b); C.brillo.emit(b, { v: [dir.x * 2.3, dir.y * 2.3, dir.z * 2.3], spread: .8, color: k % .1 < .05 ? 0xff5a1c : 0xffb52e, size: .55, grow: 1.1, life: .5, n: 7 }) }); golpea(ev, c); sacude(.3); break }
      case 'terremoto': { if (z) { z.m.todo('poder', { vel: 1.2 }); await brinca(z, d * .42, 2.6, z.pos.clone()); aplasta(z, .4) } sfx.boom(); onda(espacio(ev.p, ev.l), 0xffb070, 9, 700); for (const w of piezas.values()) { polvo(w.base, 8); if (w !== z) brinca(w, 260, .35, w.pos.clone()) } golpea(ev, c); sacude(.5); break }
      case 'rebota': { z?.m.todo('hechizo', { vel: 1.1 }); await tw(d * .16); if (r) { const m = new T.Mesh(new T.RingGeometry(.2, 1.4, 48, 4).rotateX(-Math.PI / 2), luzM(0xb06cff, .95)); m.position.copy(r.base).setY(.12); sfx.magia(); vaMesh(m, d * .72, k => { m.scale.setScalar(Math.sin(k * Math.PI)); m.rotation.y = k * 12; C.brillo.emit({ x: m.position.x + Math.cos(k * 40) * 1.3, y: .3, z: m.position.z + Math.sin(k * 40) * 1.3 }, { v: [0, 2, 0], spread: .3, color: 0xc88aff, size: .2, life: .5 }) }); r.tag.style.opacity = '0'; await tw(d * .5, k => { r.giro = k * k * 16; r.esc.setScalar(1 - ent(k)); r.pos.y = -k * .6; r.tarjeta.scale.setScalar(1 - ent(k)) }); saca(r) } break }
      case 'corazon': case 'drena': if (ev.ef === 'corazon') z?.m.todo('poder', { vel: 1.3 }); await almas(corP(ev.p), 0xff7a9a, ev.ef === 'drena' && r ? pecho(r) : o); golpea(ev, c); break
      case 'energia': z?.m.todo('cheer', { vel: 1.3 }); await almas(new T.Vector3(-3.5, .8, lado(ev.p) * 5.4), 0x4fd8ff); sfx.moneda(); break
      case 'roba': { z?.m.todo('usa', { vel: 1.5 }); const x = tarjeta(null).g; x.scale.setScalar(.6); await vuelo(x, o, new T.Vector3(3, 1.5, lado(ev.p) * 7), 1.6, d * .6, 6); sfx.pop(); break }
      case 'resucita': { z?.m.todo('poder', { vel: 1 }); sfx.magia(); await tw(d * .75, () => { const a = Math.random() * 6.283; C.brillo.emit({ x: o.x + Math.cos(a) * 1.4, y: .2 + Math.random(), z: o.z + Math.sin(a) * 1.4 }, { v: [0, 2.4, 0], spread: .4, color: Math.random() < .5 ? 0xff9a2a : 0xff5ab4, size: .2, life: .8, n: 2 }) }); break }
      case 'anima': case 'escudos': z?.m.todo('cheer', { vel: 1.2 }); if (z) onda(z.base, co, 7, 700); sfx.cuerno(); await tw(d * .34); golpea(ev, c); break
      case 'espinas': case 'maldice': if (ev.ef === 'maldice') { rayo(o, r ? pecho(r) : o, 0xffd23f, 420); C.humo.emit(o, { spread: 1, color: 0x2a2040, a: .6, size: .7, life: .9, n: 16 }); await tw(d * .3) } golpea(ev, c); break
      default: if (z) { aplasta(z, .2, 420); C.brillo.emit(z.base, { v: [0, 3, 0], spread: 1, color: co, size: .16, life: .8, n: 24 }) } await tw(d * .2); golpea(ev, c)
    }
  }

  // --- Cola de sucesos
  const suceso = async (ev: Ev) => {
    const d = dura(ev), t0 = reloj0
    switch (ev.k) {
      case 'sale': { const a = en(ev.p, ev.l); if (a) { a.tag.style.opacity = '0'; await tw(130, k => { a.esc.setScalar(1 - k); a.tarjeta.scale.setScalar(1 - k) }); saca(a) } const z = await lista(ev.p, ev.l, ev.f); if (!vivo) return; mete(z); await sale(z, d - 60, !!ev.trae); break }
      case 'poder': await poder(ev, d - 40); break
      case 'ataque': { chocan.clear(); if (ev.g.length === 2 && ev.g.every(g => g.a === 'frente')) chocan.add(ev.l); const x = espacio(0, ev.l).x, cor = ev.g.some(g => g.a === 'cor'), ap = cam.aspect < 1 ? 1.45 : 1; acerca(new T.Vector3(x * .55 + (x > 1 ? -2.2 : 2.2), cor ? 4.6 : 3.4, (cor ? 9.6 : 7.4) * ap), new T.Vector3(x * (cor ? .6 : .92), .8, 0), 6); let hecho = false; await Promise.all(ev.g.map(g => { const z = en(g.p, ev.l); return z ? pega(z, g.a, d - 40, () => { if (!hecho) { hecho = true; golpea(ev, z.c) } }) : null })); break }
      case 'cae': { const z = en(ev.p, ev.l); if (z) await cae(z, d - 20); break }
      case 'arma': { const z = en(ev.p, ev.l); if (z) { z.m.todo('muere2', { vel: 2.4, fija: true }); flota(pecho(z).setY(2.6), EF.revive[0], 'pod'); await tw(d * .5); z.f.v = ev.v; z.f.rev = false; numeros(z, 'v'); z.m.suelta(); sfx.magia(); chispas(pecho(z), 0xffffff, 40, 2.4); aplasta(z, .4, 360) } break }
    }
    const resta = d - (reloj0 - t0); if (resta > 0) await tw(resta)
  }
  const hechas = new Map<number, Promise<Pieza>>(), lista = (p: number, l: number, f: Fig) => { const q = hechas.get(f.u); hechas.delete(f.u); return q ?? crea(p, l, f) }
  let cola = Promise.resolve(), espera: any = null
  const resuelve = (m: any) => {
    animando = true; listo = true; sel = 0; lupa.hidden = true; hasta = performance.now() + m.ms; pinta(); rival.classList.remove('listo'); capa.classList.add('pelea')
    const evs: Ev[] = m.ev; for (const x of evs) if (x.k === 'sale') { const q = crea(x.p, x.l, x.f); hechas.set(x.f.u, q); q.catch(() => {}) }
    cola = cola.then(async () => { for (const l of [...fijas.keys()]) if (!evs.some(x => x.k === 'sale' && x.p === yo && x.l === l)) quitaFija(l); for (const x of evs) { if (!vivo) return; await suceso(x) } aleja(); await tw(150); await iguala(m.L); animando = false; capa.classList.remove('pelea'); vel = 1; if (espera) { const w = espera; espera = null; aplica(w) } }).catch(x => { console.error(x); animando = false; aleja(); if (espera) { const w = espera; espera = null; aplica(w) } })
  }
  /** Deja la mesa exactamente como dice el servidor. */
  const iguala = async (L: any[]) => {
    for (const p of [0, 1]) { vida[p] = Math.max(0, L[p].cor); pintaVidas(p); for (let l = 0; l < 3; l++) { const f: Fig | null = L[p].mesa[l], z = en(p, l); if (!f) { if (z) saca(z); continue } if (z && z.f.id === f.id) { z.f = { ...f }; numeros(z); continue } if (z) saca(z); const n = await crea(p, l, f); if (!vivo) return; await pone(n); n.a = n.ta = mira(n); mete(n) } }
  }

  // --- Mano y plan
  const fijas = new Map<number, { g: T.Group, u: number, y: number }>()
  const quitaFija = (l: number) => { const x = fijas.get(l); if (x) { s.remove(x.g); fijas.delete(l) } }
  const usada = () => plan.reduce((a, j) => a + CARTA.get(j.id)!.c, 0), queda = () => (v?.en[yo] ?? 0) - usada(), mandaPlan = (k: 'plan' | 'listo') => e.envia({ k, t: v.t, j: plan.map(j => ({ u: j.u, l: j.l })) })
  const puedo = () => juego && v?.fase === 'turno' && !listo && !animando
  const coloca = async (u: number, l: number) => {
    const c = v.mano.find((x: any) => x.u === u); if (!c || !puedo()) return; const K1 = CARTA.get(c.id)!, otra = plan.find(j => j.l === l), libre = queda() + (otra && otra.u !== u ? CARTA.get(otra.id)!.c : 0) + (plan.some(j => j.u === u) ? K1.c : 0)
    if (K1.c > libre) { sfx.mal(); return di(`Te falta energía: ${nombreDe(K1)} cuesta ${K1.c}`) }
    plan = plan.filter(j => j.u !== u && j.l !== l); plan.push({ u, id: c.id, l }); sel = 0; sfx.pop(); if (en(yo, l)) di(`${nombreDe(K1)} va a reemplazar a ${nombreDe(en(yo, l)!.c)}`); mandaPlan('plan'); pinta(); await ponFijas()
  }
  const devuelve = (l: number) => { if (!puedo()) return; plan = plan.filter(j => j.l !== l); sfx.clic(); mandaPlan('plan'); pinta(); ponFijas() }
  const ponFijas = async () => { for (const [l, x] of [...fijas]) if (!plan.some(j => j.l === l && j.u === x.u)) quitaFija(l); for (const j of plan) if (!fijas.has(j.l)) { const x = { g: new T.Group(), u: j.u, y: 0 }; fijas.set(j.l, x); const [t] = await impresa(j.id); if (fijas.get(j.l) !== x) continue; const q = tarjeta(t); x.g.add(q.g); const b = espacio(yo, j.l), encima = en(yo, j.l); x.y = encima ? 2.75 : 0; x.g.position.copy(b); s.add(x.g); tw(260, k => { x.g.position.y = b.y + x.y + (1 - sal(k)) * 2.2; x.g.rotation.y = (1 - sal(k)) * .5 }).then(() => { if (!encima) polvo(b, 6); tono(200, .08, { v: .2, f2: 90 }) }) } }
  const confirma = () => { if (!puedo()) return; listo = true; sel = 0; sfx.bien(); mandaPlan('listo'); pinta() }
  const verCarta = async (id: string, f?: Fig) => { const c = await dibujo(id), q = document.createElement('canvas'); q.width = AN; q.height = AL; q.getContext('2d')!.drawImage(c, 0, 0); lupa.replaceChildren(q, f ? h('p', {}, `Ahora: ${f.a} de ataque y ${f.v} de vida${f.esc ? ', con escudo' : ''}${f.hie ? ', en hielo' : ''}`) : ''); lupa.classList.toggle('mini', !!sel); lupa.hidden = false }
  const carril = (x: number, y: number) => { let m = -1, d = 1e9; for (let l = 0; l < 3; l++) { const [a, b] = pantalla(espacio(yo, l)), q = Math.hypot(a - x, (b - y) * .7); if (q < d) { d = q; m = l } } return d < Math.max(90, e.el.clientWidth * .16) ? m : -1 }
  let arr: { u: number, el: HTMLElement, x: number, y: number, mv: boolean, id: number, l: number } | null = null
  const naipe = (c: { u: number, id: string }, i: number, n: number) => {
    const K1 = CARTA.get(c.id)!, puesta = plan.some(j => j.u === c.u), cara1 = h('canvas', {}), k = i - (n - 1) / 2, el = h('button', { class: 'cv-c' + (sel === c.u ? ' sel' : '') + (puesta ? ' puesta' : '') + (!puesta && K1.c > queda() ? ' cara' : ''), 'aria-label': `${nombreDe(K1)}, cuesta ${K1.c}, ataque ${K1.a}, vida ${K1.v}. ${K1.txt}`, style: `--i:${k};--r:${k * (n > 5 ? 3.6 : 4.5)}deg;--y:${k * k * (n > 5 ? 2.6 : 3.4)}px;z-index:${i + 1}` }, cara1)
    cara1.width = AN / 1.6; cara1.height = AL / 1.6; dibujo(c.id).then(d => { const g = cara1.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.drawImage(d, 0, 0, cara1.width, cara1.height) })
    el.addEventListener('pointerdown', x => { if (!puedo()) { verCarta(c.id); return } arr = { u: c.u, el, x: x.clientX, y: x.clientY, mv: false, id: x.pointerId, l: -1 }; el.setPointerCapture(x.pointerId) })
    el.addEventListener('pointermove', x => { if (!arr || arr.id !== x.pointerId || arr.el !== el) { const b = el.getBoundingClientRect(); if (!tac) { el.style.setProperty('--gx', `${((x.clientY - b.top) / b.height - .5) * -16}deg`); el.style.setProperty('--gy', `${((x.clientX - b.left) / b.width - .5) * 18}deg`) } return } const dx = x.clientX - arr.x, dy = x.clientY - arr.y; if (!arr.mv && Math.hypot(dx, dy) > 9) { arr.mv = true; el.classList.add('mueve'); sel = c.u; lupa.hidden = true; sfx.clic() } if (arr.mv) { el.style.setProperty('--mx', dx + 'px'); el.style.setProperty('--my', dy + 'px'); arr.l = dy < -40 ? carril(x.clientX, x.clientY) : -1 } })
    const suelta = (x: PointerEvent) => { if (!arr || arr.el !== el) return; const a = arr; arr = null; el.classList.remove('mueve'); el.style.removeProperty('--mx'); el.style.removeProperty('--my'); if (a.mv) { sel = 0; if (x.type === 'pointerup' && a.l >= 0) coloca(c.u, a.l); else pinta() } else toca(c) }
    el.addEventListener('pointerup', suelta); el.addEventListener('pointercancel', suelta); el.addEventListener('keydown', x => { if (x.key === 'Enter' || x.key === ' ') { x.preventDefault(); if (puedo()) toca(c) } })
    return el
  }
  const toca = (c: { u: number, id: string }) => { const j = plan.find(x => x.u === c.u); if (j) return devuelve(j.l); sel = sel === c.u ? 0 : c.u; sfx.clic(); if (sel && tac) verCarta(c.id); else lupa.hidden = true; pinta() }
  const enLienzo = (x: PointerEvent) => {
    if (!lupa.hidden && !sel) { lupa.hidden = true; return } const W = e.el.getBoundingClientRect(), px = x.clientX - W.left, py = x.clientY - W.top
    if (sel) { const l = carril(px, py); lupa.hidden = true; if (l >= 0) coloca(sel, l); else { sel = 0; pinta() } return }
    let m: { p: number, l: number } | null = null, d = 95; for (let p = 0; p < 2; p++) for (let l = 0; l < 3; l++) { const [a, b] = pantalla(espacio(p, l).setY(.8)), q = Math.hypot(a - px, b - py); if (q < d) { d = q; m = { p, l } } }
    if (!m) return; if (m.p === yo && fijas.has(m.l) && puedo()) return devuelve(m.l); const z = en(m.p, m.l); if (z) { sfx.clic(); verCarta(z.f.id, z.f) }
  }
  E.r.domElement.addEventListener('pointerdown', enLienzo); lupa.addEventListener('pointerdown', () => { lupa.hidden = true })
  const tecla = (x: KeyboardEvent) => { if (/INPUT|TEXTAREA/.test((x.target as HTMLElement).tagName)) return; if (sel && /^[123]$/.test(x.key)) coloca(sel, +x.key - 1); if (x.key === 'Escape') { sel = 0; lupa.hidden = true; pinta() } }; addEventListener('keydown', tecla)

  // --- Pintar la interfaz
  const nombres = () => { const j = e.sala().jug; return (v?.pid ?? []).map((p: string) => j.find(x => x.pid === p) ?? { nombre: 'Rival', avatar: '', marco: 'm_liso' }) }
  const pintaVidas = (p: number) => { const w = vidas[p === yo ? 0 : 1]; w.b.textContent = String(vida[p]); w.n.textContent = nombres()[p]?.nombre ?? ''; w.el.classList.toggle('poca', vida[p] <= 6); corDe(p).vida = vida[p] / VIDA; w.el.classList.toggle('mia', p === yo && juego) }
  const pinta = () => {
    if (!v) return; const n = v.mano.length, q = queda(), tot = v.en[yo] ?? 0; pie.hidden = !juego || v.fase === 'elige' || v.fase === 'fin'; mano.replaceChildren(...v.mano.map((c: any, i: number) => naipe(c, i, n))); mano.style.setProperty('--n', String(n)); mano.classList.toggle('quieta', !puedo())
    gemas.replaceChildren(h('b', {}, `${Math.max(0, q)}/${tot}`), h('span', {}, ...Array.from({ length: tot }, (_, i) => h('i', { class: i < q ? '' : 'gas' }))), h('small', {}, 'energía')); va.disabled = !puedo(); va.textContent = animando ? 'Peleando' : listo ? 'Esperando' : plan.length ? 'Pelear' : 'Pasar'; va.classList.toggle('brilla', puedo() && plan.length > 0)
    turnoB.textContent = v.t ? `Turno ${v.t} de ${TURNOS}` : 'Baraja Viva'; const r = nombres()[1 - yo]; rival.replaceChildren(avatar(r?.avatar ?? '', r?.marco, 34), h('span', {}, h('b', {}, r?.nombre ?? ''), h('small', {}, `${v.n[1 - yo]} en mano, ${v.mazo[1 - yo]} en mazo`)), h('em', {}, ico('palomita', 18))); rival.classList.toggle('listo', !!v.ok[1 - yo] && v.fase === 'turno'); rival.hidden = v.fase === 'elige'
  }
  const pintaElige = () => {
    if (v.fase !== 'elige') { elige.hidden = true; return } elige.hidden = false; const mia = v.bar[yo]
    if (!juego || mia) { elige.replaceChildren(h('div', { class: 'cv-esp' }, h('h2', {}, mia ? BARAJAS.find(b => b.id === mia)?.nombre ?? 'Tu baraja' : 'Baraja Viva'), h('p', {}, 'Esperando a que elijan baraja'))); return }
    elige.replaceChildren(h('h2', {}, 'Elige tu baraja'), h('p', {}, 'Doce cartas. Pones la tarjeta en la mesa, el personaje sale de ella y pelea por ti. Gana quien deje sin vida al corazón rival.'), h('div', { class: 'cv-bars' + (v.mia ? ' cinco' : '') }, [...(v.mia ? [{ id: PROPIA, nombre: 'Tu baraja', desc: 'La que armaste tú.', color: '#ff7fb0', cartas: v.mia as string[] }] : []), ...BARAJAS].map(b => { const top = [...b.cartas].sort((x, y) => CARTA.get(y)!.c - CARTA.get(x)!.c).slice(0, 3); return h('button', { class: 'cv-bar', style: `--k:${b.color}`, onclick: () => { sfx.bien(); e.envia({ k: 'baraja', b: b.id }) } }, h('span', { class: 'cv-aba' }, top.map((id, i) => { const c = h('canvas', { width: '256', height: '358', style: `--i:${[0, -1, 1][i]};z-index:${3 - i}` }); dibujo(id).then(d => { const g = c.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.drawImage(d, 0, 0, 256, 358) }); return c })), h('b', {}, b.nombre), h('small', {}, b.desc)) })))
  }
  const aplica = (n: any) => {
    const nuevo = n.t !== ultT; v = n; yo = Math.max(0, n.pid.indexOf(e.yo)); juego = n.pid.includes(e.yo); hasta = performance.now() + n.resta; ultT = n.t; listo = !!n.ok[yo] || n.fase !== 'turno'
    if (nuevo || n.fase !== 'turno') plan = []; if (n.plan?.length) plan = n.plan.map((j: any) => ({ ...j })); for (const p of [0, 1]) { vida[p] = Math.max(0, n.L[p].cor); pintaVidas(p) }
    pintaElige(); pinta(); ponFijas(); for (const c of n.mano) impresa(c.id)
    if (nuevo && n.fase === 'turno' && n.t) { grita(n.t === TURNOS ? '¡Último turno!' : `Turno ${n.t}`, juego ? `Tienes ${n.en[yo]} de energía` : '', 1150); tono(660, .2, { t: 'triangle', v: .2 }); if (n.t === 1 && juego) di(tac ? 'Toca una carta y luego una casilla, o arrástrala. Toca a un personaje para ver su carta.' : 'Arrastra una carta a una casilla. Haz clic en un personaje para ver su carta.', 7000) }
  }

  // --- Cuadro
  const tmp = new T.Vector3(); let tS = 0
  const cuadro = (dt0: number, t: number) => {
    const dt = dt0 * vel; reloj0 += dt * 1000; for (let i = 0; i < tws.length; i++) { const w = tws[i]; if (reloj0 < w.t0) continue; const k = Math.min(1, (reloj0 - w.t0) / w.d); w.f(k); if (k >= 1) { tws.splice(i--, 1); w.ok() } }
    for (const z of piezas.values()) {
      const f = z.f; z.a += Math.atan2(Math.sin(z.ta - z.a), Math.cos(z.ta - z.a)) * Math.min(1, dt * 11); const ac = 1 - z.de
      // Acostado sobre la tarjeta con la cabeza hacia arriba del dibujo; al subir `de` se pone de pie y se infla
      z.cuerpo.position.set(z.base.x + z.pos.x, z.base.y + .05 + z.pos.y + Math.sin(z.de * Math.PI) * .12, z.base.z + z.pos.z + ac * (PIE - .12)); z.cuerpo.rotation.set(-Math.PI / 2 * ac + z.inc * Math.cos(z.a), 0, -z.inc * Math.sin(z.a)); const g = .035 + .965 * z.de ** 1.6; z.cuerpo.scale.set(z.esc.x * (.86 + .14 * z.de), z.esc.y * (.86 + .14 * z.de), z.esc.z * g)
      z.m.pinta({ dt: f.hie ? 0 : dt, vx: z.vel.x, vz: z.vel.z, a: z.a + z.giro, f: 0, lejos: false }); if (z.rojo > 0) { z.rojo = Math.max(0, z.rojo - dt * 3.4); for (const m of z.mats) if (m.emissive) m.emissive.setRGB(z.rojo * .8, z.rojo * .14, z.rojo * .1) }
      z.burbuja.visible = f.esc && z.de > .9; if (z.burbuja.visible) { const u = (z.burbuja.material as T.ShaderMaterial).uniforms; u.t.value = t; u.k.value += (1 - u.k.value) * Math.min(1, dt * 5) } z.hielo.visible = f.hie
      const [x, y, q] = pantalla(z.p === yo ? tmp.set(z.base.x, .05, z.base.z + CH / 2 - .1) : tmp.set(z.base.x, 2.62, z.base.z)); z.tag.style.transform = `translate(-50%,-50%) translate(${x}px,${Math.max(z.p === yo ? 26 : 74, y)}px)`; z.tag.style.display = q < 1 ? '' : 'none'
    }
    for (const [l, x] of fijas) { x.g.children[0] && (x.g.children[0].position.y = .02 + Math.sin(t * 2.2 + l) * .035 + .05) }
    C.casillas.forEach((m, l) => { const on = puedo() && (sel || arr?.mv) ? arr?.l === l ? .75 : .22 + Math.sin(t * 5) * .08 : 0, k = m.material as T.MeshBasicMaterial; k.opacity += (on - k.opacity) * Math.min(1, dt0 * 12) })
    // Cámara: mesa completa o plano corto, con un vaivén mínimo
    encuadra(); plano0 += (planoT - plano0) * (1 - Math.exp(-dt * rapida)); ojo.lerpVectors(camB, camP, plano0); foco.lerpVectors(lookB, lookP, plano0); if (!calma) ojo.x += Math.sin(t * .35) * .12; ca.lerp(ojo, 1 - Math.exp(-dt * (planoT ? 7 : 4.5))); lk.lerp(foco, 1 - Math.exp(-dt * 7)); cam.position.copy(ca); temblor = Math.max(0, temblor - dt * .9); if (temblor) { cam.position.x += Math.sin(t * 71) * temblor * .3; cam.position.y += Math.sin(t * 57) * temblor * .3 } cam.fov = 38; cam.updateProjectionMatrix(); cam.lookAt(lk); cam.updateMatrixWorld(); C.update(dt0, t)
    vidas.forEach((w, i) => { const g = C.cor[i].g.position, [x, y, q] = pantalla(cam.aspect < 1 && !planoT ? tmp.set(i ? -3.7 : 3.9, 0, i ? -6.2 : 5.2) : i ? tmp.set(g.x, g.y - .75, g.z + .9) : tmp.set(g.x + .1, g.y + 1.35, g.z)); w.el.style.transform = `translate(-50%,-50%) translate(${Math.max(46, Math.min(e.el.clientWidth - 46, x))}px,${y}px)`; w.el.style.display = q < 1 && v?.fase !== 'elige' ? '' : 'none' })
    if ((tS += dt0) > .2) { tS = 0; const r = hasta - performance.now(), ve = v && ['turno', 'elige'].includes(v.fase) && !animando; turnoS.textContent = ve ? reloj(Math.max(0, r)) : ''; arriba.classList.toggle('poco', !!ve && r < 10e3); if (puedo() && r < 600 && plan.length) confirma() }
  }
  encuadra(); ca.copy(camB).add(new T.Vector3(0, 2, 6)); lk.copy(lookB); let anda = false
  if (import.meta.env.DEV) (window as any).__cv = { E, C, piezas, get v() { return v }, puedo, coloca, confirma, get yo() { return yo }, get animando() { return animando }, get plan() { return plan }, resuelve, crea, mete, pone, sale, cuadro, casa: (l: number) => pantalla(espacio(yo, l)), para: () => { E.r.setAnimationLoop(null) } }
  return {
    sync(n) { v = n; yo = Math.max(0, n.pid.indexOf(e.yo)); ultT = -1; animando = false; if (n.fase === 'turno' || n.fase === 'elige') aplica(n); else { aplica({ ...n }); ultT = n.t } iguala(n.L); if (!anda) { anda = true; E.bucle(cuadro) } },
    msg(m) {
      if (m.k === 'estado') { if (m.de < 0 && m.pid.includes(e.yo)) return; if (animando) { espera = m; vel = 5 } else aplica(m) }
      else if (m.k === 'ok') { if (!v) return; v.ok = m.ok; rival.classList.toggle('listo', !!m.ok[1 - yo] && v.fase === 'turno') }
      else if (m.k === 'resuelve') { v = { ...v, fase: 'anima', L: m.L, n: m.n, mano: v.mano.filter((c: any) => !plan.some(j => j.u === c.u)) }; resuelve(m) }
    },
    destruye() { vivo = false; removeEventListener('keydown', tecla); clearTimeout(tCen); clearTimeout(tAvi); E.destruye(); capa.remove() },
  }
}
