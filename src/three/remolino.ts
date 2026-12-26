// Vitrina de los personajes: fondo de esmalte líquido en remolinos del color de cada quien y piso mojado que lo refleja.
import * as T from 'three'

const V = 'varying vec2 vP; void main(){ vP=position.xy; gl_Position=vec4(position.xy,.999,1.); }'
const FONDO = `varying vec2 vP; uniform vec3 uC,uD; uniform float uT,uAsp,uSem;
float alto(vec2 p){ p+=vec2(uSem,-uSem*.7); for(int i=1;i<6;i++){ float f=float(i); p+=vec2(.75/f*sin(f*1.35*p.y+uT*.16+f*1.7+uSem),.75/f*cos(f*1.5*p.x-uT*.13+f*2.3)); } return sin(p.x*1.25+sin(p.y*1.4))*.5+.5; }
void main(){ vec2 p=vP*vec2(uAsp,1.)*1.18; float e=.012,h=alto(p),hx=alto(p+vec2(e,0.))-h,hy=alto(p+vec2(0.,e))-h; vec3 n=normalize(vec3(-hx,-hy,e*.62));
 float s=smoothstep(.0,1.,h); vec3 c=mix(uC*.1,uC*.8,s); c=mix(c,uD*.9,smoothstep(.62,.95,h)*.75); c+=mix(uC,vec3(1.),.35)*smoothstep(.93,1.,h)*.35;
 float luz=max(0.,dot(n,normalize(vec3(-.45,.75,.55)))); c*=.45+.75*luz; c+=vec3(1.,.95,.85)*pow(luz,34.)*.85+uD*pow(max(0.,dot(n,normalize(vec3(.8,-.2,.45)))),14.)*.4;
 float d=length(vP*vec2(uAsp,1.)-vec2(0.,.1)); c*=mix(1.08,.42,smoothstep(.35,1.55,d)); c+=uC*.22*exp(-d*d*2.6); gl_FragColor=vec4(c,1.); 
 #include <colorspace_fragment>
}`
const PISO = `varying vec2 vP; uniform vec3 uC; uniform float uT,uH,uAsp;
void main(){ float k=uH-vP.y; if(k<0.) discard; float q=k/(1.+uH); vec2 p=vec2(vP.x*uAsp/(k+.35),1./(k+.18)); float o=sin(p.x*5.+sin(p.y*7.+uT*.5)*1.4)*sin(p.y*11.-uT*.4);
 vec3 c=uC*.055+vec3(.004,.006,.012)+uC*.1*smoothstep(.45,1.,o)*(1.-q); c+=mix(uC,vec3(1.),.4)*.55*exp(-k*70.); float a=mix(.42,.93,smoothstep(0.,.75,q)); gl_FragColor=vec4(c,a);
 #include <colorspace_fragment>
}`
export interface Vitrina {
  /** `figura` es el grupo que se refleja; el piso está en y=0 y cae en el punto `z` de la escena para calcular el horizonte. */
  dibuja(r: T.WebGLRenderer, s: T.Scene, c: T.Camera, figura: T.Object3D, t: number, z?: number): void
  pinta(color: string): void
}
export const crearVitrina = (): Vitrina => {
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), C = new T.Color(), D = new T.Color(), U = { uC: { value: C }, uD: { value: D }, uT: { value: 0 }, uAsp: { value: 1 }, uH: { value: -.6 }, uSem: { value: 0 } }, g = new T.PlaneGeometry(2, 2), una = (f: string, transparent: boolean) => { const e = new T.Scene(), m = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: V, fragmentShader: f, uniforms: U, transparent, depthTest: false, depthWrite: false })); m.frustumCulled = false; e.add(m); return e }, A = una(FONDO, false), B = una(PISO, true), v = new T.Vector3(), tam = new T.Vector2()
  const sombra = new T.Mesh(new T.CircleGeometry(1.05, 40).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 q; void main(){ q=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 q; void main(){ gl_FragColor=vec4(0.,0.,0.,.75*pow(max(0.,1.-length(q)),1.4)); }' })), E = new T.Scene(); E.add(sombra)
  return {
    pinta(color) { C.set(color); const h = { h: 0, s: 0, l: 0 }; C.getHSL(h); h.s = Math.max(.35, h.s); C.setHSL(h.h, h.s, Math.min(.56, Math.max(.42, h.l))); D.setHSL((h.h + (h.h > .1 && h.h < .45 ? .11 : .9)) % 1, Math.min(1, h.s * 1.1), .62); U.uSem.value = C.getHex() % 97 * .37 },
    dibuja(r, s, c, fig, t, z = -2.2) {
      c.updateMatrixWorld(); r.getDrawingBufferSize(tam); U.uAsp.value = tam.x / tam.y; U.uT.value = t; U.uH.value = v.set(0, 0, z).project(c).y; const auto = r.autoClear, tm = r.toneMapping, y = fig.scale.y; r.autoClear = false; r.clear(); r.toneMapping = T.NoToneMapping; r.render(A, cam); r.toneMapping = tm
      fig.scale.y = -y; r.render(s, c); fig.scale.y = y; r.toneMapping = T.NoToneMapping; r.render(B, cam); sombra.position.set(fig.position.x, .004, fig.position.z); r.clearDepth(); r.render(E, c); r.toneMapping = tm; r.clearDepth(); r.render(s, c); r.autoClear = auto
    },
  }
}
