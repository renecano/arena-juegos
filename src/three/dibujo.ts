import * as T from 'three'
import { FullScreenQuad, Pass } from 'three/addons/postprocessing/Pass.js'

/** Aspecto de juguete para todo lo que lleva luz: la sombra entra despacio, como en el vinil, y el canto recoge algo de cielo. */
const C = T.ShaderChunk as Record<string, string>
if (!C.lights_physical_pars_fragment.includes('vinil')) {
  // Solo la luz difusa rodea la figura; el brillo sigue siendo el físico
  C.lights_physical_pars_fragment = C.lights_physical_pars_fragment.replace('void RE_Direct_Physical(', `float vinil(float x){float w=saturate((x+.22)/1.22);return mix(saturate(x),w*w*(1.6-.6*w),.6);}
void RE_Direct_Physical(`).replace('reflectedLight.directDiffuse += irradiance *', 'reflectedLight.directDiffuse += vinil( dot( geometryNormal, directLight.direction ) ) * directLight.color *')
  C.opaque_fragment = `#if defined( STANDARD ) && ! defined( FLAT_SHADED )
{ float canto = 1. - saturate( dot( normalize( normal ), normalize( vViewPosition ) ) ); outgoingLight += ( diffuseColor.rgb * .85 + .05 ) * canto * canto * canto * saturate( normal.y * .6 + .5 ) * .3; }
#endif
` + C.opaque_fragment
}

/** El pasto y demás detalle fino no llevan contorno: su alfa a cero se lo dice al pase de dibujo. */
export const sinTrazo = (f: string) => f.replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a=0.;')
/** Letreros que van por encima de todo: borran el contorno de lo que tapan. */
export const encima = <M extends T.Material>(m: M) => { m.blending = T.CustomBlending; m.blendSrc = T.SrcAlphaFactor; m.blendDst = T.OneMinusSrcAlphaFactor; m.blendSrcAlpha = T.ZeroFactor; m.blendDstAlpha = T.OneMinusSrcAlphaFactor; return m }

/** `radio`: alcance de la sombra de contacto, en metros. `fuerza`: cuánto oscurece. `lejos`: distancia a la que se apaga. */
export interface Trazo { radio: number, lejos: number, fuerza: number, vivo: number }
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}'
/** Dibuja la escena en un lienzo propio y le pone sombra de contacto en rincones y uniones, y color más vivo, a partir de la profundidad. */
export class PaseDibujo extends Pass {
  rt: T.WebGLRenderTarget
  mat: T.ShaderMaterial
  /** Sombra de contacto encendida. */
  sombra = true
  private ao: T.WebGLRenderTarget
  private mao: T.ShaderMaterial
  private fsq: FullScreenQuad
  constructor(private s: T.Scene, private cam: T.PerspectiveCamera, muestras: number, o: Partial<Trazo> = {}) {
    super()
    const d = new T.DepthTexture(4, 4, T.UnsignedIntType)
    this.rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: muestras, depthTexture: d })
    this.ao = new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, format: T.RGFormat, depthBuffer: false })
    const cl = { value: new T.Vector2() }
    this.mao = new T.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: { d: { value: d }, cl, pr: { value: new T.Vector2() }, tam: { value: new T.Vector2() }, u: { value: new T.Vector2(o.radio ?? .7, o.lejos ?? 60) } }, vertexShader: VS,
      fragmentShader: `uniform sampler2D d;uniform vec2 cl,pr,tam,u;varying vec2 v;
      float l(vec2 p){return 1./(1./cl.x-texture2D(d,p).r*(1./cl.x-1./cl.y));}
      vec3 P(vec2 p){float z=l(p);return vec3((p*2.-1.)*z/pr,-z);}
      void main(){vec3 o=P(v);float z=-o.z;if(z>u.y){gl_FragColor=vec4(1.,z,0.,1.);return;}
        vec2 e=1./tam;vec3 a=P(v+vec2(e.x,0.))-o,b=o-P(v-vec2(e.x,0.)),c=P(v+vec2(0.,e.y))-o,f=o-P(v-vec2(0.,e.y));
        vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(f.z)?c:f));
        vec2 q=mod(floor(gl_FragCoord.xy),4.);float g=mod(q.x*4.+q.y*7.+q.x*q.y*3.,16.)/16.,s=0.;
        vec2 r=min(u.x*pr/z*.5,vec2(.16*tam.y/tam.x,.16));
        for(int i=0;i<12;i++){float k=(float(i)+.5+g*.5)/12.5,w=(float(i)+g)*2.39996;vec3 x=P(v+vec2(cos(w),sin(w))*r*k)-o;float m=dot(x,x),h=dot(x,n);s+=max(0.,h-.02*z*.12-.015*u.x)/sqrt(m+1e-5)*(1.-smoothstep(u.x*.6,u.x*1.6,sqrt(m)));}
        gl_FragColor=vec4(mix(clamp(1.-s/12.*2.1,0.,1.),1.,smoothstep(u.y*.6,u.y,z)),z,0.,1.);}`,
    })
    this.mat = new T.ShaderMaterial({
      depthTest: false, depthWrite: false,
      uniforms: { c: { value: this.rt.texture }, d: { value: d }, a: { value: this.ao.texture }, px: { value: new T.Vector2() }, cl, u: { value: new T.Vector2(o.fuerza ?? .85, o.vivo ?? 1.16) } }, vertexShader: VS,
      fragmentShader: `uniform sampler2D c,d,a;uniform vec2 px,cl,u;varying vec2 v;
      void main(){vec4 k=texture2D(c,v);float l=1./(1./cl.x-texture2D(d,v).r*(1./cl.x-1./cl.y)),s=0.,w=0.;
        if(u.x>0.)for(int i=0;i<16;i++){vec2 q=texture2D(a,v+px*(vec2(i&3,i>>2)-1.5)).rg;float e=1./(.02+abs(q.g-l)/l*8.);s+=q.r*e;w+=e;}
        float o=u.x>0.?mix(1.,s/w,u.x*clamp(k.a,0.,1.)):1.;
        vec3 h=max(k.rgb,0.);float g=dot(h,vec3(.2126,.7152,.0722));h=max(mix(vec3(g),h,u.y),0.);
        h*=mix(vec3(o),vec3(1.),(1.-o)*vec3(.26,.1,.16));
        gl_FragColor=vec4(h,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    })
    this.fsq = new FullScreenQuad(this.mat)
  }
  setSize(w: number, h: number) { this.rt.setSize(w, h); const a = Math.max(1, w >> 1), b = Math.max(1, h >> 1); this.ao.setSize(a, b); this.mao.uniforms.tam.value.set(a, b); this.mat.uniforms.px.value.set(1 / a, 1 / b) }
  render(r: T.WebGLRenderer, salida: T.WebGLRenderTarget | null) {
    const p = this.cam.projectionMatrix.elements; this.mat.uniforms.cl.value.set(this.cam.near, this.cam.far); this.mao.uniforms.pr.value.set(p[0], p[5])
    const f = this.mat.uniforms.u.value; if (!this.sombra) f.x = 0
    r.setRenderTarget(this.rt); r.clear(); r.render(this.s, this.cam); if (f.x > 0) { this.fsq.material = this.mao; r.setRenderTarget(this.ao); this.fsq.render(r) } this.fsq.material = this.mat; r.setRenderTarget(salida); this.fsq.render(r)
  }
  dispose() { this.rt.depthTexture?.dispose(); this.rt.dispose(); this.ao.dispose(); this.mat.dispose(); this.mao.dispose(); this.fsq.dispose() }
}
