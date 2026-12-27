// El claro del bosque donde se juega Baraja Viva: mesa de tronco, pasto hebra por hebra, río, hongos con cara y árboles de hojas grandes.
import * as T from 'three'
import * as BGU from 'three/addons/utils/BufferGeometryUtils.js'
import { canvasTex, loadEnv, makeNoise, normalTex, Particles, rng } from './kit'
import { enParcelas } from './parcelas'
import type { Escena } from './escena'

type G = T.BufferGeometry
/** Luz natural: quita la sombra de caricatura en dos tonos que usan los demás juegos y deja un borde de luz suave. */
export const real = <M extends T.Material>(m: M): M => {
  const antes = m.onBeforeCompile, k = m.customProgramCacheKey.call(m)
  m.onBeforeCompile = (s, r) => { antes.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', T.ShaderChunk.lights_physical_pars_fragment.replace(/float escalon\(float x\)\{[^}]*\}/, 'float escalon(float x){return x;}')) }
  m.customProgramCacheKey = () => 'real' + k; return m
}
export const mat = (color: T.ColorRepresentation, o: T.MeshPhysicalMaterialParameters = {}) => real(new T.MeshPhysicalMaterial({ color, roughness: .55, ...o }))
export const tinte = (g: G, c: T.ColorRepresentation) => { const x = g.index ? g.toNonIndexed() : g, k = new T.Color(c), n = x.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); for (const q of Object.keys(x.attributes)) if (q !== 'position' && q !== 'normal') x.deleteAttribute(q); x.setAttribute('color', new T.BufferAttribute(a, 3)); return x }
export const junta = (l: G[]) => BGU.mergeGeometries(l)!
const bola = (x: number, y: number, z: number, p: [number, number, number], c: number, r: [number, number, number] = [0, 0, 0]) => tinte(new T.SphereGeometry(1, 20, 14).scale(x, y, z).rotateX(r[0]).rotateY(r[1]).rotateZ(r[2]).translate(...p), c)
/** Cara de caricatura antigua: ojos ovalados con un brillo, chapas y sonrisa. Mira hacia +Z. */
export const cara = (e: number, z: number, y = 0, o: { boca?: 'risa' | 'o' | 'mueca', chapas?: number, sep?: number } = {}) => {
  const s = o.sep ?? .2, l = [-1, 1].flatMap(k => [bola(.085 * e, .17 * e, .05 * e, [k * s * e, y + .1 * e, z], 0x14101a), bola(.03 * e, .05 * e, .02 * e, [k * s * e + .025 * e, y + .18 * e, z + .045 * e], 0xffffff)])
  if (o.chapas) l.push(...[-1, 1].map(k => bola(.085 * e, .055 * e, .025 * e, [k * (s + .15) * e, y - .09 * e, z - .02 * e], o.chapas!)))
  if (o.boca === 'o') l.push(bola(.07 * e, .1 * e, .03 * e, [0, y - .16 * e, z], 0x5a1420), bola(.045 * e, .04 * e, .03 * e, [0, y - .21 * e, z + .012 * e], 0xff6a78))
  else l.push(tinte(new T.TorusGeometry(.13 * e, .02 * e, 8, 18, Math.PI * .8).rotateZ(o.boca === 'mueca' ? Math.PI * .1 : Math.PI * 1.1).translate(0, y + (o.boca === 'mueca' ? -.22 : -.05) * e, z), 0x14101a))
  return l
}

export const MESA = { rx: 6.7, rz: 5.35, suelo: -1.7 }
export const casilla = (l: number, mio: boolean) => new T.Vector3((l - 1) * 3.55, .05, mio ? 1.85 : -1.75)
const rio = (x: number) => -13.5 + Math.sin(x * .16) * 3.2
const suave = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
export interface Claro { grupo: T.Group, brillo: Particles, humo: Particles, casillas: T.Mesh[], cor: [Corazon, Corazon], anima(k: number): void, update(dt: number, t: number): void, sol: T.DirectionalLight }
export interface Corazon { g: T.Group, golpe: number, vida: number }

const corazon = (c: number, oscuro: number): Corazon => {
  const g = new T.SphereGeometry(1, 48, 36), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); P.setXYZ(i, x * 1.02, y * .92 + Math.sqrt(Math.abs(x) + .012) * .62 - .3, z * (.66 + y * .14)) } g.computeVertexNormals()
  const q = new T.Group(), m = new T.Mesh(g, mat(c, { roughness: .22, clearcoat: 1, clearcoatRoughness: .08, emissive: c, emissiveIntensity: .12 })), f = new T.Mesh(junta(cara(1.15, .72, .1, { chapas: 0xffa3a8, sep: .23 })), mat(0xffffff, { vertexColors: true, roughness: .25 })); m.castShadow = f.castShadow = true
  const base = new T.Mesh(new T.LatheGeometry([[0, -.95], [.86, -.95], [.92, -.86], [.8, -.76], [.62, -.72], [.52, -.6], [.3, -.56], [0, -.56]].map(([a, b]) => new T.Vector2(a, b)), 40), mat(oscuro, { metalness: .9, roughness: .28 })); base.castShadow = base.receiveShadow = true
  const guante = junta([bola(.17, .19, .14, [0, 0, 0], 0xffffff), ...[-.1, 0, .1].map(x => bola(.062, .13, .07, [x, .17, .02], 0xffffff)), bola(.06, .11, .06, [.17, .03, .03], 0xffffff, [0, 0, -.8]), tinte(new T.TorusGeometry(.12, .045, 8, 18).rotateX(Math.PI / 2).translate(0, -.16, 0), 0xffffff)]), mg = mat(0xffffff, { vertexColors: true, roughness: .6 }), manos = [-1, 1].map(s => { const h = new T.Mesh(guante, mg); h.scale.x = -s; h.position.set(s * 1.28, -.05, .25); h.rotation.z = -s * .35; h.castShadow = true; h.name = s < 0 ? 'izq' : 'der'; return h })
  const cu = new T.Group(); cu.name = 'cuerpo'; cu.add(m, f, ...manos); q.add(cu, base); return { g: q, golpe: 0, vida: 1 }
}

/** Hongo con cara, de pie sobre y = -1.2. `punt` y `tallM` se pueden compartir entre varios. */
export const crearHongo = (c: number, boca: 'risa' | 'o' | 'mueca', punt = mat(0xfff6df, { roughness: .45 }), tallM = mat(0xffffff, { vertexColors: true, roughness: .5, clearcoat: .25 })) => {
  const g = new T.Group(), som = new T.Mesh(new T.LatheGeometry([[0, .02], [.55, -.06], [.92, -.12], [1.03, -.05], [1.0, .12], [.86, .42], [.6, .68], [.3, .82], [0, .87]].map(([a, b]) => new T.Vector2(a, b)), 40), mat(c, { roughness: .3, clearcoat: .8, clearcoatRoughness: .25 })), pts: G[] = []
  for (const [a, h, r] of [[.3, .3, .19], [1.5, .55, .15], [2.6, .25, .17], [3.7, .5, .2], [4.9, .3, .15], [5.7, .62, .13], [0, .84, .2]]) { const R0 = h > .8 ? 0 : [1.0, .86, .6][h < .36 ? 0 : h < .56 ? 1 : 2] * (h < .36 ? .97 : .95), n = new T.Vector3(Math.sin(a) * R0, h > .8 ? 1 : h * .9, Math.cos(a) * R0).normalize(); pts.push(new T.SphereGeometry(r, 16, 10).scale(1, .22, 1).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), n)).translate(Math.sin(a) * R0 * .985, h, Math.cos(a) * R0 * .985)) }
  const pie = junta([tinte(new T.LatheGeometry([[0, -1.25], [.46, -1.25], [.52, -1.05], [.42, -.6], [.36, -.2], [.38, .05], [0, .05]].map(([a, b]) => new T.Vector2(a, b)), 30), 0xffe9c4), tinte(new T.TorusGeometry(.42, .06, 8, 28).rotateX(Math.PI / 2).translate(0, -.18, 0), 0xf6d6a0), ...cara(.85, .41, -.62, { boca, chapas: 0xffa090, sep: .19 })])
  const a = new T.Mesh(pie, tallM), b = new T.Mesh(junta(pts), punt); g.add(som, a, b); for (const o of [som, a, b]) { o.castShadow = true; o.receiveShadow = true }
  return g
}
/** Mata de pasto hebra por hebra y su material, que se mece con `viento.value` (segundos). Va en un InstancedMesh con color por mata. */
export const crearPasto = (R: () => number, viento: { value: number }) => {
  const hebra = (x: number, z: number, h: number, a: number, inc: number) => { const g = new T.BufferGeometry(), w = .035, P: number[] = [], C2: number[] = [], L = 3, dx = Math.cos(a), dz = Math.sin(a); for (let i = 0; i < L; i++) for (const [t, k] of [[i / L, -1], [i / L, 1], [(i + 1) / L, 1], [i / L, -1], [(i + 1) / L, 1], [(i + 1) / L, -1]]) { const an = w * (1 - t ** 1.6) * k, d = inc * t * t; P.push(x - dz * an + dx * d, h * t, z + dx * an + dz * d); const b = .42 + t * .72; C2.push(b, b, b * .9) } g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('color', new T.Float32BufferAttribute(C2, 3)); return g }
  const mata = junta(Array.from({ length: 9 }, () => hebra((R() - .5) * .5, (R() - .5) * .5, .24 + R() * .26, R() * 6.283, .08 + R() * .16))), mp = mat(0xffffff, { vertexColors: true, roughness: .85, side: T.DoubleSide }), pre = mp.onBeforeCompile
  mp.onBeforeCompile = (sh, r) => { pre.call(mp, sh, r); sh.uniforms.uV = viento; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uV;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{vec4 q=instanceMatrix*vec4(0.,0.,0.,1.);float f=sin(uV*1.6+q.x*.5+q.z*.4)+.5*sin(uV*3.7+q.x*1.3);transformed.xz+=vec2(.12,.05)*f*position.y*position.y*3.;}') }; mp.customProgramCacheKey = () => 'pasto-claro'
  return { mata, mp }
}
export const crearClaro = async (E: Escena): Promise<Claro> => {
  const { s, q } = E, R = rng(77), N = makeNoise(5), grupo = new T.Group(), alta = q === 'alta', K = alta ? 1 : q === 'media' ? .5 : .2, mueve: ((dt: number, t: number) => void)[] = [], viento = { value: 0 }; s.add(grupo)
  const pon = (g: G, m: T.Material, x = 0, y = 0, z = 0, som = true) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = som; o.receiveShadow = true; grupo.add(o); return o }
  // --- Luz de media tarde
  s.background = new T.Color(0x9edcff); s.fog = new T.Fog(0xb9e6fb, 34, 95)
  loadEnv('park').then(e => { s.environment = e; s.environmentIntensity = .55 }).catch(() => {})
  const sol = new T.DirectionalLight(0xffe2b0, 3.3), hem = new T.HemisphereLight(0xcfefff, 0x5d8a3a, .75), atras = new T.DirectionalLight(0xffc98a, 1.1); sol.position.set(-9, 15, 8); atras.position.set(8, 6, -12); sol.castShadow = true; sol.shadow.mapSize.set(alta ? 2048 : 1024, alta ? 2048 : 1024); Object.assign(sol.shadow.camera, { left: -13, right: 13, top: 12, bottom: -12, near: 1, far: 45 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .035; sol.shadow.radius = 3; const frente = new T.DirectionalLight(0xfff1dc, .75); frente.position.set(3, 5, 12); grupo.add(sol, sol.target, hem, atras, frente)
  // --- Terreno
  const alt = (x: number, z: number) => { const r = Math.hypot(x, z * 1.1), d = Math.abs(z - rio(x)); let y = MESA.suelo + (N(x / 40 + 2, z / 40 + 2, 8, 3) - .5) * 1.6 * suave(9, 16, r) + suave(18, 46, r) * 7 * (z < 0 ? 1 : .2); y -= (1 - suave(1.7, 2.7, d)) * 1.5 * (r < 60 ? 1 : 0); return y }
  const te = new T.PlaneGeometry(130, 110, 170, 150).rotateX(-Math.PI / 2).translate(0, 0, -16), tp = te.attributes.position, tc = new Float32Array(tp.count * 3), A = new T.Color(0x7eb528), B = new T.Color(0x4a8a1e), H = new T.Color(0x8a6238), C = new T.Color()
  for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), z = tp.getZ(i); tp.setY(i, alt(x, z)); C.copy(B).lerp(A, suave(.35, .65, N(x / 30 + 9, z / 30 + 9, 8, 3))); C.lerp(H, 1 - suave(1.6, 2.5, Math.abs(z - rio(x)))); tc.set([C.r, C.g, C.b], i * 3) }
  te.setAttribute('color', new T.BufferAttribute(tc, 3)); te.computeVertexNormals()
  const ru = makeNoise(9, 64), nPas = normalTex(256, (x, y) => ru(x, y, 32, 3) * .6 + ru(x, y, 8, 2) * .4, 5, 26), tierra = pon(te, mat(0xffffff, { vertexColors: true, roughness: .95, normalMap: nPas, normalScale: new T.Vector2(.8, .8) }), 0, 0, 0, false); tierra.name = 'tierra'
  // --- Río y sus orillas de madera
  const agua = mat(0x1f7fe0, { roughness: .32, clearcoat: .5, clearcoatRoughness: .3, transparent: true, opacity: .9, normalMap: normalTex(256, (x, y) => ru(x, y, 6, 3), 3, 1), normalScale: new T.Vector2(.55, .55) }), cur: T.Vector3[] = []; agua.normalMap!.repeat.set(9, 1.2)
  const NR = 90, gp: number[] = [], gu: number[] = [], gi: number[] = []; for (let i = 0; i <= NR; i++) { const x = -52 + i / NR * 104; for (const k of [-1, 1]) { gp.push(x, MESA.suelo - .42, rio(x) + k * 2.5); gu.push(i / NR * 3, (k + 1) / 2) } if (i < NR) { const a = i * 2; gi.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) } cur.push(new T.Vector3(x, 0, rio(x))) }
  const ga = new T.BufferGeometry(); ga.setAttribute('position', new T.Float32BufferAttribute(gp, 3)); ga.setAttribute('uv', new T.Float32BufferAttribute(gu, 2)); ga.setIndex(gi); ga.computeVertexNormals(); pon(ga, agua, 0, 0, 0, false); mueve.push((_d, t) => agua.normalMap!.offset.set(-t * .05, Math.sin(t * .3) * .03))
  const corteza = normalTex(256, (x, y) => ru(x, y * .25, 16, 3), 6, 1), madera = mat(0x8c5a31, { roughness: .8, normalMap: corteza, normalScale: new T.Vector2(1.1, 1.1) }), palos: G[] = []
  for (const k of [-1, 1]) for (let x = -34; x < 34; x += 3.1) { const x2 = x + 3.25, z = rio(x) + k * 2.35, z2 = rio(x2) + k * 2.35, L = Math.hypot(x2 - x, z2 - z), r = .2 + R() * .07; palos.push(new T.CapsuleGeometry(r, L - r, 6, 12).rotateZ(Math.PI / 2).rotateY(-Math.atan2(z2 - z, x2 - x)).translate((x + x2) / 2, MESA.suelo - .12 + (R() - .5) * .08, (z + z2) / 2)) } pon(junta(palos), madera)
  // --- La mesa: un tocón enorme con anillos y musgo
  const onda = (a: number) => 1 + Math.sin(a * 5 + 1) * .012 + Math.sin(a * 9) * .01 + Math.sin(a * 23) * .006, prof = [[0, -2.6], [1.1, -2.6], [1.075, -1.9], [1.01, -1.2], [.985, -.6], [1.0, -.26], [1.012, -.12], [.996, -.02], [.97, 0]]
  const lado = new T.LatheGeometry(prof.slice(1).map(([a, b]) => new T.Vector2(a, b)), 160), lp = lado.attributes.position; for (let i = 0; i < lp.count; i++) { const x = lp.getX(i), y = lp.getY(i), z = lp.getZ(i), a = Math.atan2(z, x), sur = y < -.3 ? 1 + Math.sin(a * 46 + Math.sin(y * 3)) * .012 + suave(-1.1, -2.4, y) * (.05 + .07 * Math.sin(a * 7)) : 1, k = onda(a) * sur; lp.setXYZ(i, x * MESA.rx * k, y, z * MESA.rz * k) } lado.computeVertexNormals()
  const barkT = normalTex(256, (x, y) => Math.abs(ru(x, y * .2, 24, 3) - .5) * 2, 7, 1); barkT.repeat.set(14, 1.4); pon(lado, mat(0x7a4b29, { roughness: .88, normalMap: barkT, normalScale: new T.Vector2(1.4, 1.4) }))
  const Z = alta ? 2048 : 1024, anillos = canvasTex(Z, (g, z) => {
    const gr = g.createRadialGradient(z / 2, z / 2, 0, z / 2, z / 2, z / 2); gr.addColorStop(0, '#d99a56'); gr.addColorStop(.55, '#e3ab68'); gr.addColorStop(.9, '#cf8f4e'); gr.addColorStop(1, '#7d4a26'); g.fillStyle = gr; g.fillRect(0, 0, z, z)
    for (let r = 0; r < 44; r++) { const b = (r + .3 + R() * .5) / 44 * z * .5; g.beginPath(); for (let i = 0; i <= 200; i++) { const a = i / 200 * Math.PI * 2, k = b * (1 + (N(Math.cos(a) * .12 + .5, Math.sin(a) * .12 + .5 + r * .004, 8, 2) - .5) * .13); g[i ? 'lineTo' : 'moveTo'](z / 2 + Math.cos(a) * k, z / 2 + Math.sin(a) * k) } g.closePath(); g.strokeStyle = `rgba(108,58,24,${.13 + R() * .22})`; g.lineWidth = z / 1024 * (1 + R() * 4); g.stroke() }
    for (let i = 0; i < 1500; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * z * .5; g.fillStyle = R() < .5 ? '#6b38180f' : '#fff0cf14'; g.beginPath(); g.ellipse(z / 2 + Math.cos(a) * d, z / 2 + Math.sin(a) * d, z * .012 * R(), z * .0016, a + Math.PI / 2, 0, 7); g.fill() }
    for (let i = 0; i < 7; i++) { const a = R() * 6.283, l = z * (.1 + R() * .14); g.strokeStyle = '#4f2a12b0'; g.lineWidth = z / 1024 * 4; g.beginPath(); g.moveTo(z / 2 + Math.cos(a) * z * .5, z / 2 + Math.sin(a) * z * .5); g.lineTo(z / 2 + Math.cos(a + .02) * (z * .5 - l), z / 2 + Math.sin(a + .02) * (z * .5 - l)); g.stroke() }
  })
  const tapa = new T.CircleGeometry(1, 160).rotateX(-Math.PI / 2), pp = tapa.attributes.position; for (let i = 1; i < pp.count; i++) { const x = pp.getX(i), z = pp.getZ(i), k = onda(Math.atan2(z, x)) * .972; pp.setXYZ(i, x * MESA.rx * k, 0, z * MESA.rz * k) } tapa.computeVertexNormals(); pon(tapa, mat(0xffffff, { map: anillos, roughness: .5, clearcoat: .35, clearcoatRoughness: .4, normalMap: normalTex(256, (x, y) => ru(x, y, 32, 2), 1.2, 6), normalScale: new T.Vector2(.35, .35) }), 0, 0, 0, false)
  // Casillas talladas, con filo de latón
  const redondo = (w: number, h: number, r: number) => { const c = new T.Shape(); c.moveTo(-w / 2 + r, -h / 2); c.lineTo(w / 2 - r, -h / 2); c.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0); c.lineTo(w / 2, h / 2 - r); c.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2); c.lineTo(-w / 2 + r, h / 2); c.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI); c.lineTo(-w / 2, -h / 2 + r); c.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5); return c }
  const tallado = canvasTex(512, (g, z) => { g.fillStyle = '#7b4a22'; g.fillRect(0, 0, z, z); for (let i = 0; i < 90; i++) { g.strokeStyle = R() < .5 ? '#5a321640' : '#a8703a30'; g.lineWidth = 1 + R() * 4; const x = R() * z; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 14, z * .3, x - 14, z * .6, x + 6, z); g.stroke() } g.translate(z / 2, z / 2); g.strokeStyle = '#4a2810'; g.lineCap = g.lineJoin = 'round'; for (const [k, c] of [[0, '#40210c'], [-3, '#b57a3e']] as const) { g.strokeStyle = c; g.lineWidth = 9; g.save(); g.translate(k, k); g.beginPath(); g.moveTo(0, 74); g.bezierCurveTo(-120, -10, -62, -96, 0, -38); g.bezierCurveTo(62, -96, 120, -10, 0, 74); g.stroke(); g.beginPath(); g.ellipse(0, 0, 150, 190, 0, 0, 7); g.lineWidth = 5; g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; g.beginPath(); g.arc(Math.cos(a) * 178, Math.sin(a) * 218, 7, 0, 7); g.stroke() } g.restore() } })
  tallado.repeat.set(1 / 2.36, 1 / 3.16); tallado.offset.set(.5, .5)
  const marco = redondo(2.5, 3.3, .3); marco.holes.push(redondo(2.34, 3.14, .23)); const gm = new T.ExtrudeGeometry(marco, { depth: .035, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 10 }).rotateX(-Math.PI / 2), laton = mat(0xf0b13e, { metalness: .55, roughness: .3, emissive: 0x7a4a08, emissiveIntensity: .35, clearcoat: 1 }), fondoC = new T.ShapeGeometry(redondo(2.36, 3.16, .24), 10).rotateX(-Math.PI / 2), hondoM = mat(0xffffff, { roughness: .75, map: tallado, normalMap: corteza, normalScale: new T.Vector2(.5, .5) }), luzG = new T.ShapeGeometry(redondo(2.36, 3.16, .24), 10).rotateX(-Math.PI / 2), casillas: T.Mesh[] = []
  for (const mio of [true, false]) for (let l = 0; l < 3; l++) { const p = casilla(l, mio); pon(fondoC, hondoM, p.x, .008, p.z, false); pon(gm, laton, p.x, .004, p.z, false); if (mio) { const o = new T.Mesh(luzG, new T.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); o.position.set(p.x, .02, p.z); grupo.add(o); casillas.push(o) } }
  // Franja del centro, incrustada
  pon(junta([...Array.from({ length: 9 }, (_, i) => new T.CylinderGeometry(.11, .11, .05, 6).translate((i - 4) * 1.28, .02, .05)), ...Array.from({ length: 8 }, (_, i) => new T.BoxGeometry(.9, .04, .05).translate((i - 3.5) * 1.28, .012, .05))].map(g => g.toNonIndexed())), laton, 0, 0, 0, false)
  // --- Musgo: matas de esferas pegadas a la orilla del tocón
  const M4 = new T.Matrix4(), Q = new T.Quaternion(), EU = new T.Euler(), V = new T.Vector3(), W = new T.Vector3(), im = (g: G, m: T.Material, n: number, f: (i: number, c: T.Color) => boolean, som = false) => { const o = new T.InstancedMesh(g, m, n), c = new T.Color(); let k = 0; for (let i = 0, t = 0; i < n && t < n * 8; t++) if (f(i, c)) { o.setMatrixAt(k, M4); o.setColorAt(k, c); k++; i++ } o.count = k; o.castShadow = som; o.receiveShadow = true; grupo.add(o); if (k > 300) enParcelas(s, o, 9) }
  im(alta ? new T.IcosahedronGeometry(1, 1) : new T.OctahedronGeometry(1, 1), mat(0xffffff, { roughness: 1, normalMap: nPas }), Math.round(4200 * (.25 + K * .75)), (_i, c) => { const a = R() * 6.283, m = N(Math.cos(a) * .3 + .5, Math.sin(a) * .3 + .5, 10, 2); if (m < .5) return false; const hacia = R(), k = onda(a), cae = hacia > .45 ? (hacia - .45) * 2.6 * (m - .35) * 3 : 0, r = cae ? 1.0 : 1 - R() * (m - .47) * .55; V.set(Math.cos(a) * MESA.rx * k * r, cae ? -cae : .01, Math.sin(a) * MESA.rz * k * r); if (Math.abs(V.x) < 5 && Math.abs(V.z) < 3.75) return false; const e = .035 + R() * .06; M4.compose(V, Q.setFromEuler(EU.set(R() * 3, R() * 3, 0)), W.set(e * 1.3, e * .8, e * 1.3)); c.setHSL(.215 + R() * .05, .75, .2 + R() * .17); return true }, alta)
  // --- Pasto hebra por hebra
  const { mata, mp } = crearPasto(R, viento)
  const libre = (x: number, z: number, m = 0) => (x / (MESA.rx * 1.07 + m)) ** 2 + (z / (MESA.rz * 1.07 + m)) ** 2 > 1 && Math.abs(z - rio(x)) > 2.55 + m
  const lugar = (max: number) => { const a = R() * 6.283, r = 5.5 + R() ** 1.5 * max; return [Math.cos(a) * r * 1.25, Math.sin(a) * r] as const }
  im(mata, mp, Math.round(11000 * K), (_i, c) => { const [x, z] = lugar(27); if (!libre(x, z) || z > 14) return false; const e = 1 + R() * .7; M4.compose(V.set(x, alt(x, z) - .03, z), Q.setFromEuler(EU.set(0, R() * 6.283, 0)), W.set(e, e * (.8 + R() * .5), e)); c.setHSL(.225 + N(x / 30 + 9, z / 30 + 9, 8, 2) * .07, .72, .27 + R() * .1); return true })
  // Flores
  const petalos = junta(Array.from({ length: 9 }, (_, i) => new T.SphereGeometry(1, alta ? 8 : 5, alta ? 6 : 3).scale(.045, .014, .1).translate(0, 0, .115).rotateY(i / 9 * 6.283))), centro = new T.SphereGeometry(.06, 10, 8).scale(1, .6, 1), tallo = new T.CylinderGeometry(.012, .016, .5, 5).translate(0, -.25, 0), FL: T.Matrix4[] = [], FC = [0xffffff, 0xffffff, 0xffd8ea, 0xfff0a0, 0xd9c8ff]
  im(petalos, mat(0xffffff, { roughness: .6 }), Math.round(260 * (.4 + K * .6)), (_i, c) => { const [x, z] = lugar(20); if (!libre(x, z, .2) || z > 12) return false; const e = .9 + R() * .8; M4.compose(V.set(x, alt(x, z) + .42 * e, z), Q.setFromEuler(EU.set((R() - .5) * .7 + .25, R() * 6, (R() - .5) * .5)), W.setScalar(e)); FL.push(M4.clone()); c.set(FC[Math.floor(R() * 5)]); return true })
  im(centro, mat(0xffffff, { roughness: .5 }), FL.length, (i, c) => { M4.copy(FL[i]); c.set(0xffc21c); return true }); im(tallo, mat(0xffffff), FL.length, (i, c) => { M4.copy(FL[i]); c.set(0x3f8a2a); return true })
  // --- Hongos con cara
  const punt = mat(0xfff6df, { roughness: .45 }), tallM = mat(0xffffff, { vertexColors: true, roughness: .5, clearcoat: .25 }), publico: { g: T.Object3D, y: number, f: number, s: number }[] = []; let animo = 0
  const hongo = (x: number, z: number, e: number, c: number, boca: 'risa' | 'o' | 'mueca', gira = 0) => {
    const g = crearHongo(c, boca, punt, tallM), y = alt(x, z); g.position.set(x, y + 1.2 * e, z); g.scale.setScalar(e); g.rotation.y = Math.atan2(-x * .7, 9 - z) + gira; grupo.add(g); publico.push({ g, y: y + 1.2 * e, f: R() * 6, s: e })
  }
  for (const h of [[-8.8, -2.4, 1.35, 0x7a4be0, 'risa'], [-10.3, -.7, .95, 0x9a6cf0, 'o'], [-7.9, -5.1, .8, 0x7a4be0, 'mueca'], [8.7, -3.7, 1.45, 0x14b3a6, 'o'], [10.2, -1.9, 1.0, 0x2fd0b8, 'risa'], [8.7, .2, .62, 0x14b3a6, 'risa'], [-3.2, -8.5, .75, 0xff5a6e, 'risa'], [-4.5, -8.2, .5, 0xff7d86, 'o'], [4.6, -8.6, .85, 0xffa928, 'mueca'], [-8.9, 2.4, .62, 0xff5a6e, 'risa']] as [number, number, number, number, 'risa' | 'o' | 'mueca'][]) hongo(...h)
  // Piedras de río que miran la partida
  const roca = (x: number, z: number, e: number, c: number, conCara: boolean) => { const g = new T.IcosahedronGeometry(1, 5), P = g.attributes.position; for (let i = 0; i < P.count; i++) { V.fromBufferAttribute(P, i); const k = 1 + (N(V.x * .1 + .5 + x * .01, V.y * .1 + .5 + V.z * .1, 12, 3) - .5) * .5; P.setXYZ(i, V.x * k * 1.15, V.y * k * .8, V.z * k) } const h = BGU.mergeVertices((g.deleteAttribute('uv'), g.deleteAttribute('normal'), g)); h.computeVertexNormals(); const q = new T.Group(), m = new T.Mesh(h, mat(c, { roughness: .85 })); m.castShadow = m.receiveShadow = true; q.add(m); if (conCara) { const f = new T.Mesh(junta(cara(1.25, 1.0, .12, { boca: 'mueca', sep: .2 })), tallM); q.add(f) } q.position.set(x, alt(x, z) + .32 * e, z); q.scale.setScalar(e); q.rotation.y = conCara ? Math.atan2(-x * .6, 10 - z) : R() * 6; grupo.add(q); if (conCara) publico.push({ g: q, y: q.position.y, f: R() * 6, s: e }) }
  for (const r of [[-6.7, -7.2, .62, 0x8f9aa6, 1], [-7.7, -7.8, .4, 0x7d8894, 0], [7.1, -6.9, .55, 0x9aa3ad, 1], [11.6, 1.2, .8, 0x8a95a1, 0], [-11.4, 2.6, .95, 0x8f9aa6, 1], [1.2, -9.6, .42, 0x8f9aa6, 0], [12.6, -5.8, .9, 0x7d8894, 0]] as number[][]) roca(r[0], r[1], r[2], r[3], !!r[4])
  // --- Árboles: copas de hojas grandes, una por una
  const hoja = (() => { const g = new T.PlaneGeometry(.5, .8, 2, 4), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), t = (y + .4) / .8, w = Math.sin(Math.PI * Math.min(1, t * .86 + .1)) ** .8; P.setXYZ(i, x * w, y, -Math.abs(x) * .35 - (t - .5) ** 2 * .35) } g.computeVertexNormals(); return g.toNonIndexed() })(), copas: { p: T.Vector3, r: number, h: number }[] = [], troncos: G[] = [], carasA: G[] = []
  for (const [x, z, e, h] of [[-15, -9, 1.5, .27], [-20, -3, 1.9, .24], [15.5, -8, 1.6, .29], [20, -4.5, 1.8, .25], [-9.5, -21, 1.8, .26], [2, -23, 2.1, .23], [12, -21, 1.8, .28], [-22, -16, 2.2, .3], [24, -17, 2.3, .24], [-17, 5, 1.5, .28], [18.5, 4.5, 1.6, .25], [-3.5, -28, 2.3, .28]]) {
    const y = alt(x, z); troncos.push(new T.CylinderGeometry(.34 * e, .62 * e, 3 * e, 14, 4).translate(x, y + 1.3 * e, z), ...[-1, 1].map(k => new T.CapsuleGeometry(.14 * e, 1.5 * e, 4, 8).rotateZ(k * -.85).translate(x + k * .75 * e, y + 2.6 * e, z)))
    const f = cara(1.5 * e, .56 * e, 0, { boca: R() < .5 ? 'o' : 'risa' }).map(q => q.rotateY(Math.atan2(-x, 12 - z)).translate(x, y + 1.35 * e, z)); carasA.push(...f)
    for (const [a, b, c, r] of [[0, 4.4, 0, 1.55], [-1.35, 3.6, .3, 1.2], [1.35, 3.55, .25, 1.25], [.3, 3.4, 1.05, 1.1], [-.2, 3.6, -1.1, 1.2]]) copas.push({ p: new T.Vector3(x + a * e, y + b * e, z + c * e), r: r * e, h })
  }
  pon(junta(troncos.map(g => g.toNonIndexed())), madera); pon(junta(carasA), tallM, 0, 0, 0, false)
  im(new T.SphereGeometry(1, 14, 10), mat(0xffffff, { roughness: 1 }), copas.length, (i, c) => { const k = copas[i]; M4.compose(k.p, Q.identity(), W.setScalar(k.r * .9)); c.setHSL(k.h, .6, .17); return true }, true)
  im(hoja, mat(0xffffff, { roughness: .55, side: T.DoubleSide }), Math.round(8600 * (.2 + K * .8)), (i, c) => { const k = copas[i % copas.length]; W.set(R() - .5, R() * 1.1 - .45, R() - .5).normalize(); V.copy(k.p).addScaledVector(W, k.r * (.93 + R() * .1)); Q.setFromUnitVectors(new T.Vector3(0, 0, 1), W); Q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), R() * 6)); Q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -.45)); const e = k.r * (.46 + R() * .26); M4.compose(V.clone(), Q, new T.Vector3(e, e, e)); c.setHSL(k.h + (R() - .5) * .03, .68, .32 + W.y * .1 + R() * .1); return true }, true)
  // --- Nubes gorditas y sol suave
  const nub = mat(0xffffff, { roughness: 1, emissive: 0xcfeaff, emissiveIntensity: .28, fog: false }), nubes = [[-26, 20, -52, 1.5], [6, 25, -60, 1.9], [33, 19, -50, 1.4], [-48, 27, -48, 1.8]].map(([x, y, z, e]) => { const m = new T.Mesh(junta([[0, 0, 0, 3], [3, -.4, .4, 2.3], [-3.1, -.5, .3, 2.2], [1.4, 1.7, -.3, 2.2], [-1.5, 1.3, 0, 2], [5, -1, 0, 1.4], [-5, -1.1, 0, 1.3]].map(([a, b, c, r]) => new T.SphereGeometry(r, 20, 14).translate(a, b, c))), nub); m.position.set(x, y, z); m.scale.setScalar(e); grupo.add(m); return m }); mueve.push(dt => { for (const n of nubes) if ((n.position.x += dt * .35) > 60) n.position.x = -60 })
  // --- Corazones de cada quien
  const cor: [Corazon, Corazon] = [corazon(0xf0283c, 0xe2ad4b), corazon(0x7b3ff2, 0xc9d3e0)]; cor[0].g.position.set(5.1, .72, 3.95); cor[1].g.position.set(-5.0, .9, -4.2); cor[0].g.scale.setScalar(.72); cor[1].g.scale.setScalar(.92); cor[0].g.rotation.y = -.3; cor[1].g.rotation.y = .3; grupo.add(cor[0].g, cor[1].g)
  const brillo = new Particles(900), humo = new Particles(400, false); grupo.add(brillo.pts, humo.pts)
  // Pelusas de luz que flotan
  let pel = 0; mueve.push(dt => { if ((pel -= dt) < 0) { pel = .16; brillo.emit({ x: (R() - .5) * 22, y: R() * 4 - 1, z: (R() - .5) * 16 - 2 }, { v: [.3, .25, 0], spread: .2, color: 0xfff0a8, size: .09, life: 4, a: .7 }) } })
  return {
    grupo, brillo, humo, casillas, cor, sol, anima(k) { animo = Math.max(animo, k) },
    update(dt, t) {
      viento.value = t; animo = Math.max(0, animo - dt * .8); for (const f of mueve) f(dt, t)
      for (const p of publico) { const b = Math.sin(t * 2.6 + p.f), sal = Math.max(0, Math.sin(t * 9 + p.f)) * animo; p.g.position.y = p.y + sal * .55 * p.s; const e = p.s * (1 + b * .018 - sal * .02); p.g.scale.set(p.s * (2 - e / p.s), e, p.s * (2 - e / p.s)); p.g.rotation.z = Math.sin(t * 1.3 + p.f) * .045 }
      cor.forEach((c, i) => { const u = c.g.getObjectByName('cuerpo')!, ap = 1 + (1 - c.vida) * 1.3, la = Math.pow(Math.max(0, Math.sin(t * 3.1 * ap + i)), 8) * .07; c.golpe = Math.max(0, c.golpe - dt * 1.8); u.scale.set(1 + la + c.golpe * .16, 1 + la - c.golpe * .2, 1 + la); u.rotation.z = Math.sin(t * 38) * c.golpe * .22 + Math.sin(t * 1.4 + i) * .05; u.position.y = .1 + Math.sin(t * 1.9 + i * 2) * .06; for (const h of u.children) if (h.name === 'izq' || h.name === 'der') h.position.y = -.05 + Math.sin(t * 2.4 + (h.name === 'izq' ? 0 : 2)) * .09 + c.golpe * .5 })
      brillo.update(dt); humo.update(dt)
    },
  }
}
