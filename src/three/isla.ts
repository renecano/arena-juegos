import * as T from 'three'
import * as BGU from 'three/addons/utils/BufferGeometryUtils.js'
import { canvasTex, loadEnv, loadGlb, makeNoise, Particles, rng } from './kit'
import { cieloPintado } from './cielo'
import { CAIDA_MS, LUGARES, aCamino, altura, biomaEn, borde, crearMapa, enMata, type Bioma } from '../../shared/isla'
import { acabado } from './acabado'
import { arbol, flor, hongo, mata, pastoTupido, pino, roca } from './natura'
import { enParcelas } from './parcelas'
import type { Escena } from './escena'

const suave = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const COL: Record<Bioma, [number, number]> = { pasto: [0x7cc443, 0x5dab3a], bosque: [0xb9a03c, 0x8f9a35], nieve: [0xf4fbff, 0xcfe4f4], panteon: [0x6f7f5a, 0x55604f], arena: [0xf6d98c, 0xecc470], desierto: [0xe39a55, 0xcf7f45], cultivo: [0xa9c94a, 0x8bb83e], piedra: [0x9fb86a, 0x86a458] }
const ruido = makeNoise(41), C1 = new T.Color(), C2 = new T.Color(), C3 = new T.Color(), PAL = Object.fromEntries(Object.entries(COL).map(([k, v]) => [k, v.map(x => new T.Color(x))])) as Record<Bioma, T.Color[]>
const CAM = new T.Color(0xdcb77c), CAMN = new T.Color(0xb9a58a), HUM = new T.Color(0xc9a25e)
/** Color del suelo: mezcla suave de los biomas, caminos y playa. */
export const colorSuelo = (x: number, z: number, out = new T.Color()) => {
  const m = ruido(x / 70 + 3, z / 70 + 3, 8, 3), wx = x + (ruido(x / 40 + 9, z / 40, 8, 2) - .5) * 9, wz = z + (ruido(x / 40, z / 40 + 7, 8, 2) - .5) * 9
  out.copy(PAL.pasto[0]).lerp(PAL.pasto[1], suave(.42, .6, m))
  for (const l of LUGARES) { const d = Math.hypot(wx - l.x, wz - l.z), k = 1 - suave(l.r * (l.b === 'piedra' ? .8 : 1.1), l.r * (l.b === 'piedra' ? 1.05 : 1.5), d); if (k > 0) out.lerp(C1.copy(PAL[l.b][0]).lerp(PAL[l.b][1], suave(.4, .62, m)), k) }
  const nv = Math.hypot(x - LUGARES[2].x, z - LUGARES[2].z) < LUGARES[2].r * 1.2, c = 1 - suave(1.1, 1.9, aCamino(x, z) + (ruido(x / 12, z / 12, 16, 2) - .5) * 1.4); if (c > 0) out.lerp(nv ? CAMN : CAM, c * .85)
  const b = borde(x, z) - Math.hypot(x, z); if (!nv) out.lerp(C2.copy(PAL.arena[0]).lerp(PAL.arena[1], suave(.4, .6, m)), 1 - suave(5, 8.5, b + (m - .5) * 6)); out.lerp(HUM, 1 - suave(.2, 2.6, b)); return out
}

/** Mapa ilustrado de la isla, para elegir dónde caer y para el minimapa. */
export const pintaMapa = (z: number) => {
  const c = document.createElement('canvas'); c.width = c.height = z; const g = c.getContext('2d')!, n = 256, im = g.createImageData(n, n), k = new T.Color(), e = 192 / n
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + .5) * e - 96, y = (j + .5) * e - 96, d = borde(x, y) - Math.hypot(x, y); if (d > 0) { colorSuelo(x, y, k); const s = 1 + (altura(x + .8, y + .8) - altura(x - .8, y - .8)) * -.22; k.multiplyScalar(d < 1 ? .8 : s) } else k.set(d > -2 ? 0xd9f7ef : d > -5 ? 0x5fd3d8 : d > -10 ? 0x35b4cb : 0x2199b8); k.convertLinearToSRGB(); im.data.set([k.r * 255, k.g * 255, k.b * 255, 255], (j * n + i) * 4) }
  const t = document.createElement('canvas'); t.width = t.height = n; t.getContext('2d')!.putImageData(im, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(t, 0, 0, z, z)
  const M = crearMapa(), S = z / 192, X = (v: number) => (v + 96) * S
  for (const q of M.matas) { g.fillStyle = q.trigo ? '#d9b03a' : '#2f7a35'; g.beginPath(); g.arc(X(q.x), X(q.z), q.r * S, 0, 7); g.fill() }
  for (const o of M.cosas) if (/tree/.test(o.t)) { g.fillStyle = '#0003'; g.beginPath(); g.arc(X(o.x) + S * .4, X(o.z) + S * .5, 1.5 * S, 0, 7); g.fill(); g.fillStyle = /orange/.test(o.t) ? '#d8702a' : /yellow/.test(o.t) ? '#e0a52c' : /dead/.test(o.t) ? '#5d4a4a' : '#3c8f3c'; g.beginPath(); g.arc(X(o.x), X(o.z), 1.4 * S, 0, 7); g.fill() }
  for (const s of M.sol) if (s.w && s.w > 1.4 || s.w && s.d! > 1.4) { g.save(); g.translate(X(s.x), X(s.z)); g.rotate(-Math.atan2(s.s, s.c)); g.fillStyle = '#0004'; g.fillRect(-s.w * S + 1, -s.d! * S + 2, s.w * 2 * S, s.d! * 2 * S); g.fillStyle = s.d! < 1 || s.w < 1 ? '#8d8f96' : '#d9593d'; g.fillRect(-s.w * S, -s.d! * S, s.w * 2 * S, s.d! * 2 * S); if (s.d! > 1.2 && s.w > 1.2) { g.fillStyle = '#fff3'; g.fillRect(-s.w * S, -s.d! * S, s.w * S, s.d! * 2 * S) } g.restore() }
  return c
}

/** Uniformes compartidos: dónde está quien juega (para abrir un hueco en lo que lo tapa), viento y tormenta. */
export const U = { ojo: { value: new T.Vector3(0, 0, -20) }, hueco: { value: 1 }, t: { value: 0 }, zona: { value: new T.Vector3(0, 0, 200) }, sig: { value: new T.Vector3(0, 0, 0) } }
const HUECO = `
  { vec3 q=-vViewPosition; float L=length(uOjo); vec3 k=uOjo/L; float s=dot(q,k); float r=length(q-k*s);
    if(uHueco>.5&&s<L-1.1){ float a=smoothstep(1.5,3.4,r); vec2 g=mod(gl_FragCoord.xy,4.); float b=fract(dot(floor(g),vec2(.5,.25))+dot(floor(g*.5),vec2(.125,.0625))*2.); if(a<=b*.96+.03) discard; } }`
/** Material de caricatura: colores vivos, luz de borde y hueco automático frente al personaje. */
const viste = (m: T.MeshStandardMaterial, o: { hueco?: boolean, viento?: number, borde?: number, plana?: boolean } = {}) => {
  m.roughness = .82; m.metalness = 0
  m.onBeforeCompile = s => {
    s.uniforms.uOjo = U.ojo; s.uniforms.uHueco = U.hueco; s.uniforms.uT = U.t
    if (o.viento) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', `#include <begin_vertex>
      { mat4 mm=modelMatrix;
      #ifdef USE_INSTANCING
        mm=modelMatrix*instanceMatrix;
      #endif
      vec4 w0=mm*vec4(0.,0.,0.,1.); float wy=max(0.,(mm*vec4(transformed,1.)).y-w0.y); float es=length(mm[0].xyz); float f=sin(uT*1.7+w0.x*.35+w0.z*.27)+.4*sin(uT*4.1+w0.x+wy); transformed.x+=f*wy*${o.viento.toFixed(3)}/es; }`)
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uOjo;uniform float uHueco;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + (o.hueco === false ? '' : HUECO))
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>' + (o.plana ? '\nnormal=normalize(vNormal);' : ''))
      .replace('#include <opaque_fragment>', `{ float fr=1.-max(0.,dot(normalize(vViewPosition),normal)); outgoingLight+=diffuseColor.rgb*pow(fr,3.)*${(o.borde ?? .35).toFixed(2)}; }\n#include <opaque_fragment>`)
  }
  m.customProgramCacheKey = () => 'isla' + JSON.stringify(o); return m
}
export const vesti = viste

export const crearIsla = async (E: Escena) => {
  const { s, r, q } = E, baja = q === 'baja', alta = q === 'alta', M = crearMapa(), R = rng(77), anima: ((dt: number, t: number) => void)[] = []
  const [mundo, env] = await Promise.all([loadGlb('ro_mundo'), loadEnv('park')])
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.02; s.environment = env; s.environmentIntensity = .38; s.fog = new T.Fog(0x9fe0ee, 60, 210)
  const cielo = cieloPintado([0x2f8fe8, 0xbdeaf7], [40, 60, 30], 0, 420); s.add(cielo.malla)
  const sol = new T.DirectionalLight(0xfff0d0, 2.7); sol.castShadow = true; sol.shadow.mapSize.setScalar(alta ? 2048 : 1024); const sc = sol.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 26; sc.bottom = -26; sc.near = 1; sc.far = 120; sol.shadow.normalBias = .05; sol.shadow.bias = -.0004; sol.shadow.intensity = .82
  s.add(sol, sol.target, new T.HemisphereLight(0xcfeeff, 0x9a8a5a, 1.05))
  const modelo = (n: string) => mundo.scene.getObjectByName(n)

  // --- Terreno
  const seg = baja ? 130 : 230, tg = new T.PlaneGeometry(208, 208, seg, seg).rotateX(-Math.PI / 2), P = tg.attributes.position, co = new Float32Array(P.count * 3), K = new T.Color()
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, altura(x, z)); colorSuelo(x, z, K); co.set([K.r, K.g, K.b], i * 3) } tg.setAttribute('color', new T.BufferAttribute(co, 3)); tg.computeVertexNormals()
  const uv = tg.attributes.uv; for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / 9, P.getZ(i) / 9)
  const pt = pastoTupido()
  const tm = new T.MeshStandardMaterial({ vertexColors: true, map: pt.map, normalMap: pt.normal, normalScale: new T.Vector2(.7, .7), roughness: .95 })
  tm.onBeforeCompile = x => { Object.assign(x.uniforms, { uZ: U.zona, uS: U.sig, uT: U.t }); x.fragmentShader = x.fragmentShader.replace('#include <map_fragment>', `#ifdef USE_MAP
    // El césped solo donde el suelo es verde; en arena, nieve y tierra queda apenas el grano
    { vec3 q=texture2D(map,vMapUv).rgb; float ve=smoothstep(-.02,.16,vColor.g-vColor.r); float gr=dot(q,vec3(.33)); diffuseColor.rgb*=mix(vec3(.82+gr*.62),q*2.6+.05,ve); }
    #endif`); x.vertexShader = x.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;'); x.fragmentShader = x.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform vec3 uZ,uS;uniform float uT;').replace('#include <opaque_fragment>', `
    { float d=length(vW.xz-uZ.xy)-uZ.z; float k=smoothstep(-.1,.6,d); vec3 g=vec3(dot(outgoingLight,vec3(.3,.5,.2))); float o=.5+.5*sin(d*1.1-uT*2.2+sin(vW.x*.4+uT)*1.4); outgoingLight=mix(outgoingLight,g*vec3(.72,.42,1.15)+vec3(.05,.0,.12)*o,k*.78); outgoingLight+=vec3(.75,.3,1.5)*exp(-abs(d)*2.4)*.8;
      if(uS.z>.1){ float e=abs(length(vW.xz-uS.xy)-uS.z); float an=atan(vW.z-uS.y,vW.x-uS.x)*uS.z; outgoingLight=mix(outgoingLight,vec3(1.),(1.-smoothstep(.1,.24,e))*step(.35,fract(an*.35-uT*.3))*.85); } }
    #include <opaque_fragment>`) }
  const suelo = new T.Mesh(tg, tm); suelo.receiveShadow = true; s.add(suelo)

  // --- Mar con espuma que sigue la costa
  const mar = new T.Mesh(new T.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, uniforms: { uT: U.t, uZ: U.zona }, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: `varying vec3 w;uniform float uT;uniform vec3 uZ;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){float a=atan(w.z,w.x);float b=82.+5.*sin(3.*a+1.)+3.5*sin(5.*a+2.3)+2.*sin(9.*a);float d=length(w.xz)-b;float o=n(w.xz*.22+uT*.25);
    vec3 c=mix(vec3(.16,.78,.76),vec3(.03,.45,.68),smoothstep(0.,14.,d+o*4.));c=mix(c,vec3(.02,.3,.55),smoothstep(12.,60.,d));
    vec2 q=w.xz*.55;float v=n(q+vec2(uT*.35,0.))+n(q*1.9-vec2(0.,uT*.45))*.5;float re=smoothstep(.0,.05,abs(v-.78)-.02);c=mix(vec3(.75,.98,.95),c,mix(re,1.,smoothstep(4.,40.,d)*.55+.25));
    float e=d+1.7+sin(uT*.9+a*14.)*.55+o*1.4;float f=1.-smoothstep(.0,.55,abs(fract((e-uT*.35)*.32)-.5)*2.-(.72-.12*e));f*=smoothstep(6.5,1.,e);f=max(f,smoothstep(.75,.15,e+.4));c=mix(c,vec3(1.),clamp(f,0.,1.)*.92);
    float z=smoothstep(-.1,.6,length(w.xz-uZ.xy)-uZ.z);c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.62,.4,1.1),z*.7);
    c=mix(c,vec3(.36,.75,.88),smoothstep(70.,330.,d));gl_FragColor=vec4(c,mix(.72,1.,smoothstep(-1.,5.,d)));
    #include <colorspace_fragment>
    }` })); mar.position.y = -.42; s.add(mar)

  // --- Decorado: cada objeto es una malla propia, así lo que no se ve no se dibuja
  const mats = new Map<string, T.MeshStandardMaterial>(), mat = (m: T.MeshStandardMaterial, arbol: boolean) => { const k = m.name + arbol; let x = mats.get(k); if (!x) { x = viste(m.clone(), { viento: arbol ? .012 : 0 }); mats.set(k, x) } return x }
  const aspas: T.Object3D[] = [], AY = new T.Vector3(0, 1, 0)
  // Árboles, rocas y montañas propios, del mismo tamaño que el estorbo que ya conoce el servidor
  const hj = baja ? 90 : alta ? 180 : 130, mv = viste(new T.MeshStandardMaterial({ vertexColors: true }), { viento: .012, borde: .15 }), mr = viste(acabado('piedra', { vertexColors: true, escala: .5 }), { borde: .1 }), propias = new Map<string, T.BufferGeometry>()
  const PROPIO: [RegExp, () => T.BufferGeometry, number][] = [[/^tree_single_A/, () => pino({ hojas: hj }), 1.15], [/^tree_single_B/, () => arbol({ hojas: hj }), 1.12], [/^tree_pine_orange/, () => pino({ hojas: hj, base: 0x8a2f0c, luz: 0xff9a2e, semilla: 2 }), 1], [/^tree_pine_yellow/, () => pino({ hojas: hj, base: 0x94600a, luz: 0xffd640, semilla: 3 }), 1], [/^rock|^mountain/, () => roca({ semilla: 1 + propias.size, detalle: 3 }), 1]]
  const talla = (o: T.Object3D) => new T.Box3().setFromObject(o).getSize(new T.Vector3())
  const natural = (n: string, src: T.Object3D, x: number, z: number, a: number, e: number, y: number) => {
    const d = PROPIO.find(p => p[0].test(n)); if (!d) return null; let g = propias.get(n); if (!g) { g = d[1](); g.computeBoundingBox(); propias.set(n, g) }
    const piedra = /^rock|^mountain/.test(n), t0 = talla(src), t1 = g.boundingBox!.getSize(new T.Vector3()), m = new T.Mesh(g, piedra ? mr : mv); m.position.set(x, y, z); m.rotation.y = a; if (piedra) m.scale.set(t0.x / t1.x * e * 1.05, t0.y / t1.y * e, t0.z / t1.z * e * 1.05); else m.scale.setScalar(t0.y / t1.y * e * d[2])
    m.castShadow = true; m.receiveShadow = true; s.add(m); return m
  }
  const planta = (n: string, x: number, z: number, a: number, e: number, y: number) => {
    const src = modelo(n); if (!src) { console.warn('falta', n); return null } const nt = natural(n, src, x, z, a, e, y); if (nt) return nt; const o = src.clone(true); o.position.set(x, y, z); o.quaternion.setFromAxisAngle(AY, a); o.scale.setScalar(e); const arbol = /tree/.test(n)
    o.traverse(c => { const m = c as T.Mesh; if (/fan/.test(c.name)) aspas.push(c); if (m.isMesh) { m.material = mat(m.material as T.MeshStandardMaterial, arbol); m.castShadow = true; m.receiveShadow = !arbol } }); s.add(o); return o
  }
  for (const c of M.cosas) planta(c.t, c.x, c.z, c.a, c.e, altura(c.x, c.z) - (/mountain/.test(c.t) ? .3 : .04) + (c.y ?? 0)); anima.push(dt => aspas.forEach(a => a.rotateZ(dt * .7)))
  // Detalles sin choque: loseta del castillo, estandartes, antorchas, nubes, islotes
  for (let i = -2; i <= 2; i++) for (let j = -1; j <= 3; j++) if (R() < .8) planta('floor_tile_large', i * 4, LUGARES[0].z - 1 + j * 4, Math.floor(R() * 4) * Math.PI / 2, .98, altura(i * 4, j * 4 - 3) + .03 + R() * .03)
  for (const [n, l, x, z] of [['flag_red', 4, -6, 0], ['flag_yellow', 8, 0, 3], ['flag_blue', 5, 3, -3], ['flag_red', 8, -5, -3]] as const) planta(n, LUGARES[l].x + x, LUGARES[l].z + z, R() * 6, 13, altura(LUGARES[l].x + x, LUGARES[l].z + z))
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + R() * .2, d = 92 + R() * 34, x = Math.cos(a) * d, z = Math.sin(a) * d; planta(['rock_single_C', 'rock_single_D', 'rock_single_E', 'mountain_A'][i % 9 === 0 ? 3 : i % 3], x, z, R() * 6, i % 9 === 0 ? 5 + R() * 4 : 9 + R() * 16, -1.3) }
  const nubes: T.Object3D[] = []; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, d = 95 + R() * 60, n = modelo(i % 2 ? 'cloud_big' : 'cloud_small')!.clone(true); n.position.set(Math.cos(a) * d, 13 + R() * 16, Math.sin(a) * d); n.scale.setScalar(5 + R() * 6); n.rotation.y = R() * 6; n.traverse(o => { const m = o as T.Mesh; if (m.isMesh) m.material = new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0x8fb8cc, emissiveIntensity: .5, fog: false }) }); s.add(n); nubes.push(n) } anima.push(dt => nubes.forEach((n, i) => { n.position.applyAxisAngle(AY, dt * (.004 + i % 3 * .002)) }))

  // --- Pasto, flores y piedritas por parcelas
  const hoja = mata(5, .62)
  const mh = viste(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide }), { viento: .14, hueco: false, borde: 0, plana: true }), MM = new T.Matrix4(), Q = new T.Quaternion(), V = new T.Vector3(), V2 = new T.Vector3(), PC = 24
  const porCelda = new Map<string, { x: number, z: number, e: number }[]>(), tot = baja ? 2600 : alta ? 15000 : 7000
  for (let i = 0; i < tot; i++) { const x = (R() * 2 - 1) * 84, z = (R() * 2 - 1) * 84, b = biomaEn(x, z)[0]; if (Math.hypot(x, z) > borde(x, z) - 8 || aCamino(x, z) < 2 || b === 'arena' || b === 'desierto' || (b === 'nieve' && R() < .88) || (b === 'piedra' && R() < .55) || ruido(x / 26 + 2, z / 26, 8, 2) < .42) continue; const k = Math.floor(x / PC) + ',' + Math.floor(z / PC); (porCelda.get(k) ?? porCelda.set(k, []).get(k)!).push({ x, z, e: .7 + R() * .8 }) }
  for (const l of porCelda.values()) { const im = new T.InstancedMesh(hoja, mh, l.length); l.forEach((p, i) => { im.setMatrixAt(i, MM.compose(V.set(p.x, altura(p.x, p.z) - .03, p.z), Q.setFromAxisAngle(AY, R() * 6.28), V2.setScalar(p.e))); im.setColorAt(i, colorSuelo(p.x, p.z, K).multiplyScalar(1.12)) }); im.receiveShadow = true; im.computeBoundingSphere(); s.add(im) }
  { const pet = BGU.mergeGeometries([new T.CylinderGeometry(.015, .015, .34, 4).translate(0, .17, 0), ...[0, 1, 2, 3, 4].map(i => new T.SphereGeometry(.075, 6, 4).scale(1, .45, 1).translate(Math.cos(i * 1.257) * .09, .36, Math.sin(i * 1.257) * .09)), new T.SphereGeometry(.06, 6, 5).translate(0, .39, 0)]), pc = new Float32Array(pet.attributes.position.count * 3), cp = new T.SphereGeometry(.06, 6, 5).attributes.position.count, tl = new T.CylinderGeometry(.015, .015, .34, 4).attributes.position.count; for (let i = 0; i < pc.length / 3; i++) pc.set(i < tl ? [.12, .4, .1] : i >= pc.length / 3 - cp ? [1, .72, .08] : [1, 1, 1], i * 3); pet.setAttribute('color', new T.BufferAttribute(pc, 3))
    const n = baja ? 200 : 620, im = new T.InstancedMesh(pet, viste(new T.MeshStandardMaterial({ vertexColors: true }), { viento: .08, hueco: false }), n); for (let i = 0; i < n; i++) { let x = 0, z = 0, k = 0; do { x = (R() * 2 - 1) * 80; z = (R() * 2 - 1) * 80; k++ } while (k < 60 && (Math.hypot(x, z) > borde(x, z) - 9 || aCamino(x, z) < 2 || !['pasto', 'cultivo', 'bosque'].includes(biomaEn(x, z)[0]) || ruido(x / 20, z / 20 + 5, 8, 2) < .5)); im.setMatrixAt(i, MM.compose(V.set(x, altura(x, z), z), Q.setFromAxisAngle(AY, R() * 6), V2.setScalar(.9 + R() * .7))); im.setColorAt(i, K.set([0xffffff, 0xffe04a, 0xff7ab8, 0xa98bff, 0xff6b4a][Math.floor(R() * 5)])) } enParcelas(s, im, 28) }

  // --- Matorrales y trigo: dentro nadie te ve
  { const bola = new T.IcosahedronGeometry(1, 2), bp = bola.attributes.position; for (let i = 0; i < bp.count; i++) { V.fromBufferAttribute(bp, i); const k = .86 + Math.sin(V.x * 9) * Math.cos(V.y * 8 + V.z * 7) * .16; bp.setXYZ(i, V.x * k, V.y * k * .86, V.z * k) } bola.computeVertexNormals(); const bc = new Float32Array(bp.count * 3); for (let i = 0; i < bp.count; i++) { const k = .55 + suave(-.7, .9, bp.getY(i)) * .6; bc.set([k, k, k * .92], i * 3) } bola.setAttribute('color', new T.BufferAttribute(bc, 3))
    const tr = BGU.mergeGeometries([0, 1, 2, 3].map(i => { const a = new T.CylinderGeometry(.03, .045, 1.5, 4).translate(0, .75, 0).toNonIndexed(), b = new T.CapsuleGeometry(.09, .3, 2, 5).translate(0, 1.6, 0).toNonIndexed(), g = BGU.mergeGeometries([a, b]); g.rotateZ((i - 1.5) * .13).rotateY(i * 1.7).translate(Math.cos(i * 1.6) * .16, 0, Math.sin(i * 1.6) * .16); return g }))
    const bl: { x: number, z: number, y: number, e: number, c: number }[] = [], tl: { x: number, z: number, e: number }[] = []
    for (const m of M.matas) if (m.trigo) { for (let i = 0; i < (baja ? 45 : 90); i++) { const a = R() * 6.28, d = Math.sqrt(R()) * m.r; tl.push({ x: m.x + Math.cos(a) * d, z: m.z + Math.sin(a) * d, e: .85 + R() * .4 }) } } else { const b = biomaEn(m.x, m.z)[0], cs = b === 'bosque' ? [0xd98a2c, 0xc06f24, 0xb79a30] : b === 'nieve' ? [0xdff0f5, 0xb8dbe2, 0x7fb9a8] : b === 'panteon' ? [0x5d7a4c, 0x4a6650, 0x6c5a78] : b === 'desierto' || b === 'arena' ? [0x9fae45, 0xb4a13f, 0x7f9a42] : [0x3f9a3a, 0x56ae3c, 0x2f8a45], n = Math.round(m.r * m.r * 2.3); for (let i = 0; i < n; i++) { const a = i * 2.4, d = Math.sqrt((i + .5) / n) * (m.r - .45); bl.push({ x: m.x + Math.cos(a) * d, z: m.z + Math.sin(a) * d, y: .35 + R() * .35 * (1 - d / m.r), e: .72 + R() * .34, c: cs[Math.floor(R() * 3)] }) } }
    const ib = new T.InstancedMesh(bola, viste(new T.MeshStandardMaterial({ vertexColors: true }), { viento: .03 }), bl.length); bl.forEach((p, i) => { ib.setMatrixAt(i, MM.compose(V.set(p.x, altura(p.x, p.z) + p.y, p.z), Q.setFromAxisAngle(AY, R() * 6), V2.set(p.e, p.e * 1.15, p.e))); ib.setColorAt(i, K.set(p.c)) }); ib.castShadow = ib.receiveShadow = true; enParcelas(s, ib, 28)
    const it = new T.InstancedMesh(tr, viste(new T.MeshStandardMaterial({ color: 0xf0c04a }), { viento: .07 }), tl.length); tl.forEach((p, i) => { it.setMatrixAt(i, MM.compose(V.set(p.x, altura(p.x, p.z) - .05, p.z), Q.setFromAxisAngle(AY, R() * 6), V2.setScalar(p.e))); it.setColorAt(i, K.setHSL(.115 + R() * .02, .85, .5 + R() * .12)) }); it.castShadow = alta; it.receiveShadow = true; enParcelas(s, it, 28) }

  // --- Cofres con brillo y barriles que explotan
  const haz = canvasTex(64, (g, z) => { const d = g.createLinearGradient(0, 0, 0, z); d.addColorStop(0, '#fff0'); d.addColorStop(1, '#ffff'); g.fillStyle = d; g.fillRect(0, 0, z, z) }), gh = new T.CylinderGeometry(.75, .55, 3.2, 18, 1, true).translate(0, 1.6, 0), mhz = new T.MeshBasicMaterial({ map: haz, color: new T.Color(1.3, .95, .3), transparent: true, opacity: .3, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })
  const cofres = M.cofres.map(c => { const o = planta('chest_gold', c.x, c.z, c.a, .85, altura(c.x, c.z))!, l = o.getObjectByName('chest_gold_lid')!, b = new T.Mesh(gh, mhz); b.position.copy(o.position); s.add(b); return { o, l, b, ab: 0, abierto: false } })
  anima.push((dt, t) => { mhz.opacity = .24 + Math.sin(t * 2.6) * .08; for (const c of cofres) if (c.abierto && c.ab < 1) { c.ab = Math.min(1, c.ab + dt * 3.4); const u = c.ab, e = 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2; c.l.rotation.x = -1.9 * e; c.b.visible = false } })
  const eti = canvasTex(256, (g, z) => { g.fillStyle = '#e8372b'; g.fillRect(0, 0, z, z); g.fillStyle = '#ffcf3a'; g.fillRect(0, z * .3, z, z * .4); g.fillStyle = '#1c1512'; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * z / 8, z * .3); g.lineTo(i * z / 8 + z / 16, z * .3); g.lineTo(i * z / 8, z * .36); g.lineTo(i * z / 8 - z / 16, z * .36); g.moveTo(i * z / 8, z * .64); g.lineTo(i * z / 8 + z / 16, z * .64); g.lineTo(i * z / 8, z * .7); g.lineTo(i * z / 8 - z / 16, z * .7); g.fill() } for (const x of [.25, .75]) { g.font = `${z * .22}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.beginPath(); g.moveTo(x * z, z * .38); g.bezierCurveTo(x * z + z * .11, z * .48, x * z + z * .1, z * .62, x * z, z * .62); g.bezierCurveTo(x * z - z * .1, z * .62, x * z - z * .1, z * .5, x * z - z * .03, z * .47); g.closePath(); g.fillStyle = '#e8372b'; g.fill() } })
  const gb = new T.LatheGeometry([[0, 0], [.55, 0], [.62, .06], [.68, .7], [.62, 1.34], [.55, 1.4], [0, 1.4]].map(([a, b]) => new T.Vector2(a, b)), 22), mb = viste(new T.MeshStandardMaterial({ map: eti })), ga = BGU.mergeGeometries([.1, .7, 1.3].map(y => new T.TorusGeometry(y === .7 ? .69 : .63, .045, 6, 24).rotateX(Math.PI / 2).translate(0, y, 0))), ma = viste(new T.MeshStandardMaterial({ color: 0x3b3f48 }))
  const barriles = M.barriles.map((b, i) => { const g = new T.Group(); g.add(new T.Mesh(gb, mb), new T.Mesh(ga, ma)); g.children.forEach(m => { m.castShadow = m.receiveShadow = true }); g.position.set(b.x, altura(b.x, b.z), b.z); g.rotation.y = i; s.add(g); return g })

  // --- Muro de la tormenta
  const mt = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uT: U.t, uR: { value: 100 } }, vertexShader: 'varying vec2 u;varying float a;void main(){u=uv;a=atan(position.z,position.x);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 u;varying float a;uniform float uT,uR;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){float x=a*uR;float k=n(vec2(x*.35,u.y*5.-uT*.9))*.6+n(vec2(x*.9+uT*.4,u.y*11.-uT*2.))*.4;float y=1.-u.y;float r=smoothstep(.4,.95,k+y*.35);float o=(y*y*.62+r*.35*y)*smoothstep(1.,.9,u.y);vec3 c=mix(vec3(.36,.1,.85),vec3(1.,.5,1.),r);gl_FragColor=vec4(c,o);
    #include <colorspace_fragment>
    }` }), muro = new T.Mesh(new T.CylinderGeometry(1, 1, 9, 128, 1, true).translate(0, 4, 0), mt); muro.frustumCulled = false; muro.renderOrder = 5; s.add(muro)

  const humo = new Particles(alta ? 900 : 450, false), brillo = new Particles(alta ? 1300 : 650); s.add(humo.pts, brillo.pts); humo.pts.renderOrder = 6; brillo.pts.renderOrder = 7
  const foco = new T.Vector3()
  return {
    sol, humo, brillo, cofres, barriles, modelo, viste, haz,
    update(dt: number, t: number, f: T.Vector3) {
      U.t.value = t; for (const a of anima) a(dt, t); cielo.t.value = t; cielo.malla.position.copy(E.cam.position)
      const p = 60 / (alta ? 2048 : 1024) * 2; foco.set(Math.round(f.x / p) * p, 0, Math.round(f.z / p) * p); sol.target.position.copy(foco); sol.position.set(foco.x + 22, 46, foco.z + 14)
      const z = U.zona.value; muro.position.set(z.x, -1, z.y); muro.scale.set(Math.max(.01, z.z), 1, Math.max(.01, z.z)); mt.uniforms.uR.value = Math.max(4, z.z); humo.update(dt); brillo.update(dt)
    },
  }
}
export type Isla = Awaited<ReturnType<typeof crearIsla>>
export { altura, enMata, CAIDA_MS }
