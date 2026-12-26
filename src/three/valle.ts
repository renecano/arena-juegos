import * as T from 'three'
import * as BGU from 'three/addons/utils/BufferGeometryUtils.js'
import { canvasTex, loadEnv, loadGlb, makeNoise, Particles, rng } from './kit'
import { cieloPintado } from './cielo'
import { U, vesti } from './isla'
import { PARAJES, altura, borde, crearValle, parajeEn, type Recurso, type Suelo } from '../../shared/brasa'
import type { Escena } from './escena'

type G = T.BufferGeometry
const suave = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const ruido = makeNoise(73), COL: Record<Suelo, [number, number]> = { prado: [0xb8a566, 0x9a9458], pinar: [0x7c8455, 0x65744f], hielo: [0xcdeef5, 0x9fd3e6], ruina: [0xb59a78, 0x97825f], terma: [0xd9b48a, 0xc08a68], cantera: [0x9a9ba4, 0x7f808c], pantano: [0x6f7a58, 0x586650] }
const PAL = Object.fromEntries(Object.entries(COL).map(([k, v]) => [k, v.map(x => new T.Color(x))])) as Record<Suelo, T.Color[]>, NIEVE = new T.Color(0xf3f7ff), C1 = new T.Color()
/** Pozas de agua caliente: solo se ven, no estorban. */
export const POZAS = [[-3.4, 2.2, 2.5], [3.6, 3, 2], [2.2, -2.6, 1.6]].map(([x, z, r]) => ({ x: PARAJES[0].x + x, z: PARAJES[0].z + z, r }))
const nieveEn = (x: number, z: number) => { const m = ruido(x / 60 + 3, z / 60 + 3, 8, 3), n = ruido(x / 34 + 1, z / 34 + 5, 8, 3); return Math.max(suave(.48, .62, n) * suave(9, 16, Math.hypot(x - PARAJES[0].x, z - PARAJES[0].z)), suave(-10, 0, Math.hypot(x, z) - borde(x, z) + (m - .5) * 9)) }
export const colorValle = (x: number, z: number, out = new T.Color(), nieve = true) => {
  const m = ruido(x / 60 + 3, z / 60 + 3, 8, 3), wx = x + (ruido(x / 40 + 9, z / 40, 8, 2) - .5) * 8, wz = z + (ruido(x / 40, z / 40 + 7, 8, 2) - .5) * 8; out.copy(PAL.prado[0]).lerp(PAL.prado[1], suave(.42, .6, m))
  for (const p of PARAJES) { const k = 1 - suave(p.r * .85, p.r * 1.2, Math.hypot(wx - p.x, wz - p.z)); if (k > 0) out.lerp(C1.copy(PAL[p.b][0]).lerp(PAL[p.b][1], suave(.4, .62, m)), k) }
  return nieve ? out.lerp(NIEVE, suave(.42, .58, nieveEn(x, z)) * .95) : out
}
export const pintaValle = (z: number) => {
  const c = document.createElement('canvas'); c.width = c.height = z; const g = c.getContext('2d')!, n = 200, im = g.createImageData(n, n), k = new T.Color(), e = 144 / n
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + .5) * e - 72, y = (j + .5) * e - 72; colorValle(x, y, k); if (Math.hypot(x, y) > borde(x, y)) k.multiplyScalar(.55); k.convertLinearToSRGB(); im.data.set([k.r * 255, k.g * 255, k.b * 255, 255], (j * n + i) * 4) }
  const t = document.createElement('canvas'); t.width = t.height = n; t.getContext('2d')!.putImageData(im, 0, 0); g.drawImage(t, 0, 0, z, z); const S = z / 144, X = (v: number) => (v + 72) * S
  for (const p of POZAS) { g.fillStyle = '#2fc4c0'; g.beginPath(); g.arc(X(p.x), X(p.z), p.r * S, 0, 7); g.fill() }
  for (const o of crearValle().cosas) { const a = /tree/.test(o.t); g.fillStyle = a ? /dead/.test(o.t) ? '#4d4038' : /pine/.test(o.t) ? '#b0602a' : '#3d7a48' : /building/.test(o.t) ? '#a34a36' : '#6d6e78'; g.beginPath(); g.arc(X(o.x), X(o.z), (a ? 1.4 : /building|mountain/.test(o.t) ? 2.8 : 1.1) * S, 0, 7); g.fill() }
  return c
}

const tinta = (g: G, c: number) => { const x = g.index ? g.toNonIndexed() : g, k = new T.Color(c), n = x.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); x.setAttribute('color', new T.BufferAttribute(a, 3)); for (const q of Object.keys(x.attributes)) if (!['position', 'normal', 'color'].includes(q)) x.deleteAttribute(q); return x }
const une = (l: G[]) => BGU.mergeGeometries(l)!
const palo = (r: number, l: number, c: number, r2 = r) => tinta(new T.CylinderGeometry(r2, r, l, 8), c), tronco = (x: number, y: number, z: number, a: number, l = 1.3) => une([palo(.15, l, 0x7a4a2a), tinta(new T.CylinderGeometry(.13, .13, l + .02, 8), 0xe7bd84)]).rotateZ(Math.PI / 2).rotateY(a).translate(x, y, z)
const piedra = (x: number, y: number, z: number, r: number, c: number) => tinta(new T.DodecahedronGeometry(r).scale(1, .75, .9).rotateY(x * 5), c).translate(x, y, z)
const NODO: Record<Recurso, () => G> = {
  lena: () => une([tronco(0, .15, -.2, .1), tronco(.05, .15, .16, -.12), tronco(0, .41, 0, .5, 1.1)]),
  piedra: () => une([piedra(0, .28, 0, .46, 0x8d94a6), piedra(.5, .17, .2, .28, 0xa7aebd), piedra(-.36, .15, .34, .25, 0x737a8c)]),
  fibra: () => une(Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, h = .9 + i % 4 * .2; return une([tinta(new T.ConeGeometry(.055, h, 4).translate(0, h / 2, 0), i % 2 ? 0x9fc65a : 0x7fae4a), ...(i % 3 ? [] : [tinta(new T.CapsuleGeometry(.075, .2, 2, 6).translate(0, h, 0), 0x8a5230)])]).rotateZ((i % 3 - 1) * .16).translate(Math.cos(a) * .3, 0, Math.sin(a) * .3) })),
  comida: () => une([[0, .36, 0, .46], [.32, .28, .16, .33], [-.3, .27, .18, .33]].map(([x, y, z, r]) => tinta(new T.IcosahedronGeometry(r, 1), 0x2f7a4a).translate(x, y, z)).concat(Array.from({ length: 13 }, (_, i) => { const a = i * 2.4; return tinta(new T.SphereGeometry(.095, 7, 5), i % 4 ? 0xff3d5a : 0xffa03a).translate(Math.cos(a) * (.3 + i % 3 * .11), .42 + i % 4 * .12, Math.sin(a) * (.3 + i % 3 * .1)) }))),
}
/** Lo que se lleva en la mano: vara, lanza, hacha y arco. */
const UTIL: (() => G)[] = [
  () => une([palo(.05, 1.35, 0x8a5a34, .035).translate(0, .45, 0), palo(.03, .3, 0x8a5a34).rotateZ(.8).translate(.1, .85, 0)]),
  () => une([palo(.045, 2.2, 0xa06a3c).translate(0, .5, 0), tinta(new T.ConeGeometry(.13, .46, 4).scale(1, 1, .5), 0xb9c2d2).translate(0, 1.8, 0), palo(.07, .16, 0xe2503a).translate(0, 1.52, 0)]),
  () => une([palo(.055, 1.3, 0x7a4a2a).translate(0, .4, 0), tinta(new T.CylinderGeometry(.36, .2, .09, 5, 1, false, 0, 2.6).rotateX(Math.PI / 2), 0xc4ccd8).translate(.1, .92, 0), palo(.085, .14, 0xf0b23a).translate(0, .74, 0)]),
  () => une([tinta(new T.TorusGeometry(.72, .045, 6, 20, 2.5).rotateZ(-1.25), 0x9a5c30).translate(-.3, 0, 0), palo(.009, 1.36, 0xfff3d6).translate(-.07, 0, 0), palo(.07, .22, 0xe2503a).translate(.42, 0, 0)]).rotateY(-Math.PI / 2),
]
let mv: T.MeshStandardMaterial | null = null; const cacheG = new Map<string, G>()
export const olvidaValle = () => { mv = null; cacheG.clear() }
const mat = () => mv ??= vesti(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }), { hueco: false, borde: .35 })
const pieza = (k: string, f: () => G) => { let g = cacheG.get(k); if (!g) { g = f(); cacheG.set(k, g) } const m = new T.Mesh(g, mat()); m.castShadow = m.receiveShadow = true; return m }
export const crearUtil = (w: number) => pieza('u' + w, UTIL[w])
export const crearNodo = (t: Recurso) => pieza('n' + t, NODO[t])
export const crearTrineo = () => pieza('trineo', () => une([[-.42, 0], [.42, 0]].map(([x]) => tinta(new T.BoxGeometry(.1, .12, 2), 0xb5402f).translate(x, .1, 0)).concat([tinta(new T.BoxGeometry(1.05, .1, 1.6), 0x9a6236).translate(0, .3, 0), tinta(new T.IcosahedronGeometry(.46, 1).scale(1, .85, 1), 0xe6c48c).translate(-.05, .68, .2), tinta(new T.BoxGeometry(.6, .46, .5), 0x4f7fae).translate(.05, .58, -.48), tinta(new T.TorusGeometry(.2, .05, 5, 12).rotateX(Math.PI / 2), 0xb5402f).translate(-.05, 1.04, .2)])))
export const crearMonton = () => pieza('monton', () => une([tinta(new T.IcosahedronGeometry(.42, 1).scale(1, .8, 1), 0xc98f54).translate(0, .32, 0), tinta(new T.TorusGeometry(.17, .05, 5, 12).rotateX(Math.PI / 2), 0x5a3420).translate(0, .62, 0), tinta(new T.ConeGeometry(.16, .22, 7).rotateX(Math.PI), 0xc98f54).translate(0, .74, 0)]))
export const crearTrampa = () => pieza('trampa', () => une([tinta(new T.TorusGeometry(.55, .05, 5, 18).rotateX(Math.PI / 2), 0xa8c06a).translate(0, .06, 0), ...Array.from({ length: 8 }, (_, i) => tinta(new T.ConeGeometry(.06, .3, 5), 0x8a5a34).translate(Math.cos(i * .785) * .5, .16, Math.sin(i * .785) * .5))]))
export const crearFarol = () => { const g = new T.Group(), m = new T.Mesh(new T.LatheGeometry([[0, 0], [.4, .02], [.62, .4], [.66, .8], [.42, 1.22], [0, 1.26]].map(([a, b]) => new T.Vector2(a, b)), 12), new T.MeshBasicMaterial({ color: new T.Color(1.9, 1.05, .42) })), b = pieza('aros', () => une([tinta(new T.TorusGeometry(.42, .05, 5, 16).rotateX(Math.PI / 2), 0xc23a5a), tinta(new T.TorusGeometry(.44, .05, 5, 16).rotateX(Math.PI / 2), 0xc23a5a).translate(0, 1.2, 0), tinta(new T.BoxGeometry(.5, .4, .5), 0x8b5cc8).translate(0, -.4, 0)])); g.add(m, b); return g }
/** Tiznado: una bola de hollín con ojos de brasa y patitas. */
export const crearTiznado = () => { const g = new T.Group(), c = pieza('tiz', () => { const q = new T.IcosahedronGeometry(.72, 3), p = q.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + .17 * Math.sin(v.x * 11 + v.y * 5) * Math.cos(v.z * 10 - v.y * 7) + Math.max(0, v.y) * .35; p.setXYZ(i, v.x * k, v.y * k + .82, v.z * k) } q.computeVertexNormals(); return une([tinta(q, 0x2a2433), ...[-.3, .3].flatMap(x => [tinta(new T.SphereGeometry(.17, 8, 6).scale(1, .6, 1.4), 0x17131d).translate(x, .1, .1), tinta(new T.ConeGeometry(.13, .5, 5).rotateZ(-x), 0x2a2433).translate(x * 1.25, 1.65, 0)])]) }), o = new T.Mesh(une([-.23, .23].map(x => new T.SphereGeometry(.15, 10, 8).scale(1, 1.25, .5).translate(x, 1.02, .66))), new T.MeshBasicMaterial({ color: new T.Color(2.4, .9, .15) })); g.add(c, o); return g }
const llamaM = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uT: U.t }, vertexShader: 'varying vec2 u;void main(){u=uv;vec4 c=modelViewMatrix*vec4(0.,position.y,0.,1.);c.x+=position.x*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*c;}', fragmentShader: `varying vec2 u;uniform float uT;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){float y=u.y;float x=(u.x-.5)*2.+(n(vec2(u.x*3.,y*3.-uT*3.))-.5)*y*1.3;float w=(1.-y)*(.35+y*1.5);float k=smoothstep(w,w*.35,abs(x))*smoothstep(0.,.08,y);float q=smoothstep(w*.75,0.,abs(x))*(1.-y);vec3 c=mix(vec3(1.5,.28,.04),vec3(2.2,1.35,.35),q);gl_FragColor=vec4(c,k*.95);
  #include <colorspace_fragment>
  }` })
export const crearFogata = () => { const g = new T.Group(), f = new T.Mesh(new T.PlaneGeometry(1.7, 2.3).translate(0, 1.2, 0), llamaM()); f.renderOrder = 5; g.add(pieza('fog', () => une([0, 1, 2, 3].map(i => tronco(0, .2, 0, i * .8, 1.2)).concat(Array.from({ length: 9 }, (_, i) => piedra(Math.cos(i * .7) * .82, .13, Math.sin(i * .7) * .82, .22, i % 2 ? 0x8d94a6 : 0x6c7385))))), f); return g }

export const crearVistaValle = async (E: Escena) => {
  const { s, r, q } = E, baja = q === 'baja', alta = q === 'alta', V = crearValle(), R = rng(99), AY = new T.Vector3(0, 1, 0)
  const [mundo, env] = await Promise.all([loadGlb('ro_mundo'), loadEnv('night')]); r.toneMapping = T.NeutralToneMapping; s.environment = env; s.environmentIntensity = .3; const niebla = new T.Fog(0xf0c9a0, 50, 190); s.fog = niebla
  const cielo = cieloPintado([0x4a78c8, 0xffc48a], [40, 20, 30], 1, 380), cu = (cielo.malla.material as T.ShaderMaterial).uniforms; s.add(cielo.malla)
  const sol = new T.DirectionalLight(0xffd9a0, 2.6), hemi = new T.HemisphereLight(0xffe6c8, 0x8a7a6a, 1); sol.castShadow = true; sol.shadow.mapSize.setScalar(alta ? 2048 : 1024); const sc = sol.shadow.camera; sc.left = -28; sc.right = 28; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 110; sol.shadow.normalBias = .05; sol.shadow.bias = -.0004; s.add(sol, sol.target, hemi)
  const luces = Array.from({ length: baja ? 2 : 4 }, () => { const l = new T.PointLight(0xff8a35, 0, 17, 1.4); s.add(l); return l }), propia = new T.PointLight(0xffa050, 0, 11, 1.5); s.add(propia)
  const modelo = (n: string) => mundo.scene.getObjectByName(n)

  // --- Terreno con la helada encima
  const seg = baja ? 120 : 200, tg = new T.PlaneGeometry(190, 190, seg, seg).rotateX(-Math.PI / 2), P = tg.attributes.position, co = new Float32Array(P.count * 3), nv = new Float32Array(P.count), K = new T.Color(); for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, altura(x, z)); colorValle(x, z, K, false); nv[i] = nieveEn(x, z); co.set([K.r, K.g, K.b], i * 3); tg.attributes.uv.setXY(i, x / 8, z / 8) } tg.setAttribute('color', new T.BufferAttribute(co, 3)); tg.setAttribute('aN', new T.BufferAttribute(nv, 1)); tg.computeVertexNormals()
  const trazos = canvasTex(512, (g, z) => { g.fillStyle = '#eee'; g.fillRect(0, 0, z, z); for (let i = 0; i < 420; i++) { const x = R() * z, y = R() * z, l = 6 + R() * 16; g.strokeStyle = R() > .5 ? `rgba(255,255,255,${.12 + R() * .3})` : `rgba(110,90,90,${.05 + R() * .13})`; g.lineWidth = 2 + R() * 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * .3, y - l); g.stroke() } })
  const tm = new T.MeshStandardMaterial({ vertexColors: true, map: trazos, roughness: .95 }); tm.onBeforeCompile = x => { Object.assign(x.uniforms, { uZ: U.zona, uS: U.sig, uT: U.t }); x.vertexShader = x.vertexShader.replace('#include <common>', '#include <common>\nattribute float aN;varying float vN;varying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvN=aN;vW=(modelMatrix*vec4(position,1.)).xyz;'); x.fragmentShader = x.fragmentShader.replace('#include <common>', `#include <common>
    varying float vN;varying vec3 vW;uniform vec3 uZ,uS;uniform float uT;vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}float grieta(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 g=vec2(x,y);float d=length(g+h2(i+g)-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}`).replace('#include <color_fragment>', `#include <color_fragment>
    { float o=sin(vW.x*1.7+sin(vW.z*1.3)*1.2)*.035+sin(vW.z*2.3+vW.x*.8)*.03+sin(vW.x*5.1+vW.z*4.3)*.012; float q=vN+o; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.63,.78),smoothstep(.44,.47,q)*.8); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.96,1.),smoothstep(.49,.52,q)); }`).replace('#include <opaque_fragment>', `
    { float d=length(vW.xz-uZ.xy)-uZ.z; float e=grieta(vW.xz*.55); float k=smoothstep(-.4,1.4,d+(e-.3)*1.6); float l=dot(outgoingLight,vec3(.3,.5,.2)); outgoingLight=mix(outgoingLight,vec3(.42,.68,.95)*(l*.8+.16)+vec3(.5,.8,1.)*(1.-smoothstep(.0,.07,e))*.4,k*.88); outgoingLight+=vec3(.35,.8,1.3)*exp(-abs(d)*2.)*.6;
      if(uS.z>.1){ float g=abs(length(vW.xz-uS.xy)-uS.z); float an=atan(vW.z-uS.y,vW.x-uS.x)*uS.z; outgoingLight=mix(outgoingLight,vec3(1.,.72,.3),(1.-smoothstep(.1,.22,g))*step(.4,fract(an*.3-uT*.25))*.85); } }
    #include <opaque_fragment>`) }
  const suelo = new T.Mesh(tg, tm); suelo.receiveShadow = true; s.add(suelo)
  const L = PARAJES[2], agua = (x: number, z: number, rr: number, m: T.Material, y: number) => { const g = new T.CircleGeometry(rr, 40).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 - .1 * (1 + Math.sin(a * 3 + x)) * .5; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k) } const o = new T.Mesh(g, m); o.position.set(x, y, z); o.receiveShadow = true; s.add(o) }
  agua(L.x, L.z, L.r * .86, new T.MeshStandardMaterial({ color: 0xa8e2f2, roughness: .08, metalness: .1, transparent: true, opacity: .78 }), altura(L.x, L.z) + .08); const mPoza = new T.MeshStandardMaterial({ color: 0x35d0c8, roughness: .1, emissive: 0x0f8f8a, emissiveIntensity: .6 }); for (const p of POZAS) agua(p.x, p.z, p.r, mPoza, altura(p.x, p.z) + .07)

  // --- Decorado
  const mats = new Map<string, T.MeshStandardMaterial>(), aspas: T.Object3D[] = []
  const planta = (n: string, x: number, z: number, a: number, e: number, y: number) => { const src = modelo(n); if (!src) return; const o = src.clone(true), arb = /tree/.test(n); o.position.set(x, y, z); o.quaternion.setFromAxisAngle(AY, a); o.scale.setScalar(e); o.traverse(c => { const m = c as T.Mesh; if (/fan/.test(c.name)) aspas.push(c); if (!m.isMesh) return; const k = (m.material as T.Material).name + arb; let q = mats.get(k); if (!q) { q = vesti((m.material as T.MeshStandardMaterial).clone(), { viento: arb ? .012 : 0 }); mats.set(k, q) } m.material = q; m.castShadow = true; m.receiveShadow = !arb }); s.add(o) }
  for (const c of V.cosas) planta(c.t, c.x, c.z, c.a, c.e, altura(c.x, c.z) - .05)
  for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283 + R() * .12, x0 = Math.cos(a), z0 = Math.sin(a), d = borde(x0, z0) + 5 + R() * 13; planta(i % 5 ? i % 2 ? 'tree_single_A' : 'tree_pine_orange_large' : 'mountain_A', x0 * d, z0 * d, R() * 6, i % 5 ? i % 2 ? 7 + R() * 3 : 1.1 : 5 + R() * 4, altura(x0 * d, z0 * d) - .3) }
  // Pasto seco
  { const hoja = une([0, 1, 2, 3].map(i => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-.07, 0, 0, .07, 0, 0, 0, .5 + i % 2 * .2, .14], 3)); g.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute('color', new T.Float32BufferAttribute([.7, .7, .7, .7, .7, .7, 1.3, 1.25, 1.1], 3)); g.rotateY(i * 1.6).translate(Math.sin(i * 1.6) * .1, 0, Math.cos(i * 1.6) * .1); for (let k = 0; k < 3; k++) g.attributes.normal.setXYZ(k, 0, 1, 0); return g }))
    const l: [number, number][] = [], tot = baja ? 1500 : alta ? 8000 : 4000; for (let i = 0; i < tot; i++) { const x = (R() * 2 - 1) * 62, z = (R() * 2 - 1) * 62, b = parajeEn(x, z)?.b ?? 'prado'; if (Math.hypot(x, z) > borde(x, z) - 4 || ['hielo', 'terma', 'cantera'].includes(b) || ruido(x / 26 + 2, z / 26, 8, 2) < .45) continue; l.push([x, z]) }
    const m = new T.Matrix4(), Q = new T.Quaternion(), v = new T.Vector3(), e = new T.Vector3(), im = new T.InstancedMesh(hoja, vesti(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }), { viento: .13, hueco: false, borde: 0, plana: true }), l.length); l.forEach(([x, z], i) => { im.setMatrixAt(i, m.compose(v.set(x, altura(x, z) - .03, z), Q.setFromAxisAngle(AY, R() * 6), e.setScalar(.7 + R() * .8))); im.setColorAt(i, colorValle(x, z, K).multiplyScalar(1.1)) }); im.receiveShadow = true; s.add(im) }

  // --- Muro de helada
  const mt = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uT: U.t, uR: { value: 66 } }, vertexShader: 'varying vec2 u;varying float a;void main(){u=uv;a=atan(position.z,position.x);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;varying float a;uniform float uT,uR;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){float x=a*uR;float pico=.35+.5*n(vec2(floor(x*.8),3.))+.15*abs(fract(x*.8)-.5);float y=u.y;float k=n(vec2(x*.5-uT*.6,y*6.+uT*.5));float o=smoothstep(pico,pico-.35,y)*.55+k*.22*(1.-y);vec3 c=mix(vec3(.35,.68,1.),vec3(.9,.98,1.),smoothstep(.45,.9,k)+(1.-y)*.3);gl_FragColor=vec4(c,o);
    #include <colorspace_fragment>
    }` }), muro = new T.Mesh(new T.CylinderGeometry(1, 1, 8, 128, 1, true).translate(0, 3.6, 0), mt); muro.frustumCulled = false; muro.renderOrder = 5; s.add(muro)
  // --- Copos
  const NC = baja ? 200 : 700, gc = new T.BufferGeometry(), pc = new Float32Array(NC * 3); for (let i = 0; i < NC; i++) pc.set([(R() - .5) * 60, R() * 26, (R() - .5) * 60], i * 3); gc.setAttribute('position', new T.BufferAttribute(pc, 3)); const mc = new T.PointsMaterial({ color: 0xffffff, size: .16, transparent: true, opacity: 0, depthWrite: false }), copos = new T.Points(gc, mc); copos.frustumCulled = false; s.add(copos)
  const humo = new Particles(alta ? 900 : 450, false), brillo = new Particles(alta ? 1100 : 550); s.add(humo.pts, brillo.pts); humo.pts.renderOrder = 6; brillo.pts.renderOrder = 7
  const A = (d: number, n: number) => [new T.Color(d), new T.Color(n), new T.Color()] as const, cS = A(0xfff0dc, 0x8fb0ff), cH = A(0xe4eeff, 0x4a62b0), cG = A(0x8f8a88, 0x232a4a), cF = A(0xdfe4ee, 0x1b2752), c1 = A(0x5b86cc, 0x0b1030), c2 = A(0xffc48a, 0x2b3a78), mez = (c: readonly [T.Color, T.Color, T.Color], k: number) => c[2].copy(c[0]).lerp(c[1], k), foco = new T.Vector3()
  return {
    humo, brillo, modelo, luces,
    update(dt: number, t: number, f: T.Vector3, osc: number, fuegos: { x: number, z: number, k: number }[], yo: { x: number, z: number, k: number } | null) {
      U.t.value = t; aspas.forEach(a => a.rotateZ(dt * .5)); cielo.t.value = t; cielo.malla.position.copy(E.cam.position); cu.a.value.copy(mez(c1, osc)); cu.b.value.copy(mez(c2, osc)); r.toneMappingExposure = 1.04 + osc * .16
      sol.color.copy(mez(cS, osc)); sol.intensity = 2.5 - osc * 1.75; hemi.color.copy(mez(cH, osc)); hemi.groundColor.copy(mez(cG, osc)); hemi.intensity = 1.05 - osc * .25; niebla.color.copy(mez(cF, osc)); s.environmentIntensity = .34 - osc * .2
      const p = .06; foco.set(Math.round(f.x / p) * p, 0, Math.round(f.z / p) * p); sol.target.position.copy(foco); sol.position.set(foco.x - 24 + osc * 40, 34 + osc * 8, foco.z + 14)
      luces.forEach((l, i) => { const q = fuegos[i]; l.intensity = q ? (14 + osc * 22) * q.k * (.88 + .12 * Math.sin(t * 13 + i * 9) * Math.sin(t * 7.3)) : 0; if (q) l.position.set(q.x, altura(q.x, q.z) + 1.7, q.z) }); propia.intensity = yo ? osc * 9 * yo.k : 0; if (yo) propia.position.set(yo.x, altura(yo.x, yo.z) + 2, yo.z)
      mc.opacity = osc * .8; for (let i = 0; i < NC; i++) { pc[i * 3 + 1] -= dt * (2 + i % 5 * .4); pc[i * 3] += dt * (.8 + Math.sin(t + i) * .5); if (pc[i * 3 + 1] < 0) { pc[i * 3 + 1] = 26; pc[i * 3] = (Math.random() - .5) * 60 } } gc.attributes.position.needsUpdate = true; copos.position.set(f.x, 0, f.z)
      if (Math.random() < dt * 7) { const q = POZAS[Math.floor(Math.random() * 3)]; humo.emit({ x: q.x + (Math.random() - .5) * q.r, y: altura(q.x, q.z) + .3, z: q.z + (Math.random() - .5) * q.r }, { v: [0, 1.1, 0], spread: .3, color: 0xeafcff, a: .3, size: 1.1, grow: .8, life: 1.8 }) }
      const z = U.zona.value; muro.position.set(z.x, -.4, z.y); muro.scale.set(Math.max(.01, z.z), 1, Math.max(.01, z.z)); mt.uniforms.uR.value = Math.max(4, z.z); humo.update(dt); brillo.update(dt)
    },
  }
}
export type VistaValle = Awaited<ReturnType<typeof crearVistaValle>>
