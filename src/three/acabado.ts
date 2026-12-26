// Acabado de figura de vinil para toda la plataforma: metal que refleja, relieve de cuero, tela, pelo, escamas, piedra y madera, y borde de luz cálido.
//   const m = acabado('madera', { color: 0x8a5a34 })           material nuevo
//   acabar(m, 'piedra', { escala: .5 })                          sobre un MeshStandardMaterial que ya existe (conserva su mapa y su color)
// Los personajes horneados (public/m/pj_*.glb) usan `acabadoPersonaje`: ahí el tipo va en cada vértice.
import * as T from 'three'

const TIPOS = { vinil: [0, .4, 0], goma: [0, .2, 0], cuero: [0, .5, 1], tela: [0, .88, 2], lana: [0, .95, 3], pelo: [0, .8, 4], escama: [0, .36, 5], oro: [1, .2, 6], acero: [1, .3, 6], piedra: [0, .8, 7], madera: [0, .7, 8], astro: [.3, .3, 9], nieve: [0, .75, 10] } as const
export type Acabado = keyof typeof TIPOS

/** Cuatro relieves que se repiten sin costura: poros, celdas, tejido y hebras. */
let rel: T.DataTexture | null = null
const relieve = () => {
  if (rel) return rel; const n = 256, d = new Uint8Array(n * n * 4); let s = 7; const az = () => { s = Math.imul(s ^ s >>> 15, 1 | s) + 0x6d2b79f5 | 0; return ((s ^ s >>> 14) >>> 0) / 4294967296 }
  const red = (p: number) => { const g = Float32Array.from({ length: p * p }, az), f = (t: number) => t * t * (3 - 2 * t); return (x: number, y: number) => { x *= p; y *= p; const i = Math.floor(x), j = Math.floor(y), u = f(x - i), v = f(y - j), q = (a: number, b: number) => g[(b % p + p) % p * p + (a % p + p) % p]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v } }
  const a = red(8), b = red(20), c = red(56), e = red(110), K = 9, pts = Array.from({ length: K * K }, (_, i) => [(i % K + .04 + az() * .92) / K, (Math.floor(i / K) + .04 + az() * .92) / K])
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n, v = y / n, i = (y * n + x) * 4; let d1 = 9, d2 = 9; const cx = Math.floor(u * K), cy = Math.floor(v * K)
    for (let q = -1; q < 2; q++) for (let w = -1; w < 2; w++) { const p = pts[(cy + q + K) % K * K + (cx + w + K) % K], dx = p[0] + (cx + w < 0 ? -1 : cx + w >= K ? 1 : 0) - u, dy = p[1] + (cy + q < 0 ? -1 : cy + q >= K ? 1 : 0) - v, l = Math.hypot(dx, dy) * K; if (l < d1) { d2 = d1; d1 = l } else if (l < d2) d2 = l }
    d[i] = 255 * (a(u, v) * .35 + b(u, v) * .3 + c(u, v) * .22 + e(u, v) * .13); d[i + 1] = 255 * Math.min(1, (d2 - d1) * 1.7) ** .55
    const h = 16, X = u * h, Y = v * h, sob = (Math.floor(X) + Math.floor(Y)) % 2; d[i + 2] = 255 * (sob ? Math.sin((X % 1) * Math.PI) * (.7 + .3 * Math.sin((Y % 1) * Math.PI)) : Math.sin((Y % 1) * Math.PI) * (.7 + .3 * Math.sin((X % 1) * Math.PI))) ** .6
    d[i + 3] = 255 * (c(u, v * .09) * .45 + e(u + a(u, v) * .04, v * .06) * .35 + b(u, v * .2) * .2)
  }
  rel = new T.DataTexture(d, n, n); rel.wrapS = rel.wrapT = T.RepeatWrapping; rel.magFilter = T.LinearFilter; rel.minFilter = T.LinearMipmapLinearFilter; rel.generateMipmaps = true; rel.anisotropy = 4; rel.needsUpdate = true; return rel
}
/** Estudio de fotografía: dos cajas de luz, cielo cálido y piso oscuro. Es lo que se ve reflejado en los metales. */
let est: T.DataTexture | null = null
export const estudio = () => {
  if (est) return est; const w = 256, h = 128, d = new Uint16Array(w * h * 4), k = T.DataUtils.toHalfFloat, sua = (a: number, b: number, x: number) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const e = (y / h - .5) * Math.PI, a = x / w * Math.PI * 2, i = (y * w + x) * 4, t = Math.sin(e), up = sua(-.1, .55, t), bajo = sua(.05, -.35, t); let r = .34 + .5 * up - .2 * bajo, g = .33 + .56 * up - .22 * bajo, b = .36 + .72 * up - .2 * bajo
    const luz = (a0: number, e0: number, an: number, al: number, R: number, G: number, B: number) => { let q = Math.abs(a - a0); q = Math.min(q, Math.PI * 2 - q); const m = sua(an, an * .72, q) * sua(al, al * .72, Math.abs(e - e0)); r += R * m; g += G * m; b += B * m }
    luz(2.3, .62, .5, .34, 7, 6.2, 5); luz(4.5, .35, .26, .55, 2.6, 3.4, 5); luz(.6, .25, .3, .5, 3.4, 2.4, 2); luz(3.6, 1.15, 1, .2, 3, 3, 3); d.set([k(r), k(g), k(b), k(1)], i)
  }
  est = new T.DataTexture(d, w, h, T.RGBAFormat, T.HalfFloatType); est.mapping = T.EquirectangularReflectionMapping; est.magFilter = est.minFilter = T.LinearFilter; est.colorSpace = T.LinearSRGBColorSpace; est.needsUpdate = true; return est
}
const COMUN = `
uniform sampler2D uRel; varying vec3 vRep; varying vec3 vNr;
#ifdef ACAB_VERTICE
varying vec4 vMat; varying vec4 vCol;
#else
uniform vec4 uMat; uniform float uEsc;
#endif
float acTipo; float acAlto; float acHueco; float acCerca=1.; vec4 acMat; float acAO;
vec4 acLee(vec3 q){ vec3 n=abs(vNr); return n.y>n.x&&n.y>n.z?texture2D(uRel,q.xz):n.x>n.z?texture2D(uRel,q.zy):texture2D(uRel,q.xy); }
vec2 acUv(vec3 q){ vec3 n=abs(vNr); return n.y>n.x&&n.y>n.z?q.xz:n.x>n.z?q.zy:q.xy; }
// Punto de media: dos hebras inclinadas por columna.
float acPunto(vec2 p){ float x=fract(p.x),k=abs(x-.5)*2.; return sqrt(max(0.,sin(3.14159*fract(p.y+k*.55))))*sqrt(max(0.,sin(3.14159*k))); }
void acMide(vec3 desp){
  #ifdef ACAB_VERTICE
  acMat=vMat; acTipo=floor(vMat.b*15.+.5); acAO=vCol.a; vec3 q=vRep+desp;
  #else
  acMat=uMat; acTipo=uMat.b; acAO=1.; vec3 q=(vRep+desp)*uEsc;
  #endif
  float t=acTipo; acHueco=1.;
  if(t<.5){ acAlto=acLee(q*2.6).r*.007*smoothstep(.12,.4,acMat.g); }
  else if(t<1.5){ vec4 a=acLee(q*2.2); acAlto=a.g*.006+a.r*.012; acHueco=.72+.28*a.g; }
  else if(t<2.5){ vec4 a=acLee(q*2.3); acAlto=a.b*.0045; acHueco=.76+.24*a.b; }
  else if(t<3.5){ float a=acPunto(acUv(q)*vec2(17.,21.)); acAlto=a*.011+acLee(q*2.).r*.006; acHueco=.58+.42*a; }
  else if(t<4.5){ vec4 a=acLee(q*vec3(1.7,1.2,1.7)); acAlto=a.a*.034; acHueco=.5+.85*a.a; }
  else if(t<5.5){ vec4 a=acLee(q*1.25); acAlto=a.g*.014+a.r*.004; acHueco=.55+.45*a.g; }
  else if(t<6.5){ vec4 a=acLee(q*1.5); acAlto=a.r*.007; acMat.g=clamp(acMat.g+(a.r-.5)*.3,.06,1.); acHueco=.92+.08*a.r; }
  else if(t<7.5){ vec4 a=acLee(q*.6),b=acLee(q*1.7); acAlto=a.g*.02+b.r*.022; acHueco=.6+.25*a.g+.25*b.r; }
  else if(t<8.5){ vec4 a=acLee(q*vec3(.9,.6,.9)); acAlto=a.a*.026; acHueco=.5+.8*a.a; }
  else if(t<9.5){ acAlto=0.; }
  else { acAlto=acLee(q*2.1).r*.022; }
}`
const ANTES = `#include <common>${COMUN}`
interface Op { escala?: number, borde?: number, vertice?: boolean, relieve?: boolean, fino?: boolean, mat?: readonly number[] }
const mete = (m: T.MeshStandardMaterial, o: Op) => {
  const { escala = 1, borde = .3, vertice = false, relieve: conRel = true, fino = false } = o, uM = { value: new T.Vector4(...(o.mat ?? [0, .5, 0]), 0) }, uE = { value: escala }, antes = m.onBeforeCompile
  m.defines = { ...m.defines, ...(vertice ? { ACAB_VERTICE: '' } : {}), ...(conRel ? { ACAB_RELIEVE: '' } : {}), ...(fino ? { ACAB_FINO: '' } : {}) }
  m.onBeforeCompile = (s, r) => {
    antes.call(m, s, r); s.uniforms.uRel = { value: relieve() }; s.uniforms.uMat = uM; s.uniforms.uEsc = uE
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
varying vec3 vRep; varying vec3 vNr;
#ifdef ACAB_VERTICE
attribute vec4 _mat; attribute vec4 _col; varying vec4 vMat; varying vec4 vCol;
#endif`).replace('#include <begin_vertex>', `#include <begin_vertex>
vNr=normal;
#ifdef USE_SKINNING
vRep=(bindMatrix*vec4(position,1.)).xyz;
#elif defined(USE_INSTANCING)
vRep=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz))+instanceMatrix[3].xyz;
#else
vRep=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
#endif
#ifdef ACAB_VERTICE
vMat=_mat; vCol=_col;
#endif`)
    // Luz continua: el vinil no lleva la sombra en dos tonos de los demás materiales.
    s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', T.ShaderChunk.lights_physical_pars_fragment.replace(/float escalon\(float x\)\{[^}]*\}/, 'float escalon(float x){return x;}')).replace('#include <common>', ANTES)
      .replace('#include <color_fragment>', `#include <color_fragment>
#ifdef ACAB_RELIEVE
#ifdef ACAB_FINO
acMide(dFdx(vRep)); float acPx=acAlto; acMide(dFdy(vRep)); float acPy=acAlto;
#endif
acMide(vec3(0.));
#ifdef ACAB_FINO
acPx-=acAlto; acPy-=acAlto;
#endif
#else
  #ifdef ACAB_VERTICE
  acMat=vMat; acAO=vCol.a; acTipo=floor(vMat.b*15.+.5);
  #else
  acMat=uMat; acAO=1.; acTipo=uMat.b;
  #endif
  acHueco=1.; acAlto=0.;
#endif
#ifdef ACAB_VERTICE
diffuseColor.rgb*=pow(vCol.rgb,vec3(2.2));
#endif
{ acCerca=1.-smoothstep(.006,.03,length(fwidth(vRep))); float cerca=acCerca; diffuseColor.rgb*=mix(1.,acHueco,cerca); acAlto*=cerca; }
vec3 acBri=vec3(0.);
if(acTipo>8.5){ vec3 g=vRep*(acTipo<9.5?26.:40.),c=floor(g); float h=fract(sin(dot(c,vec3(12.9,78.2,37.7)))*43758.5),l=length(fract(g)-.5); float e=step(acTipo<9.5?.86:.95,h)*smoothstep(.34,.05,l); acBri=mix(diffuseColor.rgb,vec3(1.),.65)*e*(acTipo<9.5?2.4:.7); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=acMat.g;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=acMat.r;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#ifdef ACAB_RELIEVE
{ vec3 px=dFdx(vViewPosition),py=dFdy(vViewPosition); 
#ifdef ACAB_FINO
float hx=acPx*acCerca,hy=acPy*acCerca;
#else
float hx=dFdx(acAlto),hy=dFdy(acAlto);
#endif
 vec3 r1=cross(py,normal),r2=cross(normal,px); float de=dot(px,r1); vec3 gr=sign(de)*(hx*r1+hy*r2); normal=normalize(abs(de)*normal+gr); }
#endif`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*acMat.a*1.05+acBri; diffuseColor.rgb*=1.-acMat.a*.82;')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=acAO; reflectedLight.indirectSpecular*=acAO; reflectedLight.directDiffuse*=mix(1.,acAO,.45); reflectedLight.directSpecular*=acAO;')
      .replace('#include <opaque_fragment>', `{ float fr=1.-max(0.,dot(normalize(vViewPosition),normal)); outgoingLight+=(diffuseColor.rgb*1.1+.03)*pow(fr,2.6)*${borde.toFixed(2)}*acAO*(1.-acMat.r*.6)*vec3(1.12,1.,.94); }\n#include <opaque_fragment>`)
  }
  const previo = m.customProgramCacheKey(); m.customProgramCacheKey = () => `acab${borde}${vertice}${conRel}${fino}` + previo; m.userData.acabado = true
  if (!m.envMap) { m.envMap = estudio(); m.envMapIntensity = .75 } return m
}
/** Pone el acabado sobre un material que ya existe. `escala` agranda (menos de 1) o achica el relieve. */
export const acabar = <M extends T.MeshStandardMaterial>(m: M, tipo: Acabado, o: { escala?: number, borde?: number, relieve?: boolean } = {}): M => { const t = TIPOS[tipo]; m.metalness = t[0]; m.roughness = t[1]; mete(m, { ...o, mat: t }); return m }
export const acabado = (tipo: Acabado, o: { color?: T.ColorRepresentation, escala?: number, borde?: number, relieve?: boolean } & Omit<T.MeshStandardMaterialParameters, 'color'> = {}) => { const { escala, borde, relieve: r, ...p } = o; return acabar(new T.MeshStandardMaterial(p), tipo, { escala, borde, relieve: r }) }
/** Material de los personajes: color, metal, relieve y sombra de contacto vienen en cada vértice. `fino` cuida el relieve de cerca (escaparate). */
export const acabadoPersonaje = (conRelieve = true, fino = false) => mete(new T.MeshStandardMaterial(), { vertice: true, relieve: conRelieve, fino, borde: .34 })
