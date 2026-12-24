import * as T from 'three'
import { FullScreenQuad, Pass } from 'three/addons/postprocessing/Pass.js'

/** Aspecto de dibujo animado para todo lo que lleva luz: sombra en dos tonos suaves y un borde claro a contraluz. */
const C = T.ShaderChunk as Record<string, string>
if (!C.lights_physical_pars_fragment.includes('escalon')) {
  C.lights_physical_pars_fragment = C.lights_physical_pars_fragment.replace('void RE_Direct_Physical(', `float escalon(float x){return mix(x,smoothstep(.0,.1,x)*.42+smoothstep(.34,.46,x)*.4+x*.2,.72);}
void RE_Direct_Physical(`).replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );', 'float dotNL = escalon( saturate( dot( geometryNormal, directLight.direction ) ) );')
  C.opaque_fragment = `#if defined( STANDARD ) && ! defined( FLAT_SHADED )
{ float canto = 1. - saturate( dot( normalize( normal ), normalize( vViewPosition ) ) ); outgoingLight += ( diffuseColor.rgb * .8 + .06 ) * smoothstep( .62, .86, canto ) * saturate( normal.y * .6 + .45 ) * .22; }
#endif
` + C.opaque_fragment
}

/** El pasto y demás detalle fino no llevan contorno: su alfa a cero se lo dice al pase de dibujo. */
export const sinTrazo = (f: string) => f.replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a=0.;')
/** Letreros que van por encima de todo: borran el contorno de lo que tapan. */
export const encima = <M extends T.Material>(m: M) => { m.blending = T.CustomBlending; m.blendSrc = T.SrcAlphaFactor; m.blendDst = T.OneMinusSrcAlphaFactor; m.blendSrcAlpha = T.ZeroFactor; m.blendDstAlpha = T.OneMinusSrcAlphaFactor; return m }

export interface Trazo { umbral: number, lejos: number, grosor: number, fuerza: number, color: number, vivo: number }
/** Dibuja la escena en un lienzo propio y le pone contorno de tinta y color más vivo, a partir de la profundidad. */
export class PaseDibujo extends Pass {
  rt: T.WebGLRenderTarget
  mat: T.ShaderMaterial
  private fsq: FullScreenQuad
  constructor(private s: T.Scene, private cam: T.PerspectiveCamera, muestras: number, o: Partial<Trazo> = {}) {
    super()
    const d = new T.DepthTexture(4, 4, T.UnsignedIntType)
    this.rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: muestras, depthTexture: d })
    this.mat = new T.ShaderMaterial({
      depthTest: false, depthWrite: false,
      uniforms: { c: { value: this.rt.texture }, d: { value: d }, px: { value: new T.Vector2() }, cl: { value: new T.Vector2() }, u: { value: new T.Vector4(o.umbral ?? .16, o.lejos ?? 60, o.fuerza ?? .85, o.vivo ?? 1.1) }, tinta: { value: new T.Color(o.color ?? 0x1a0f1f) } },
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `uniform sampler2D c,d;uniform vec2 px,cl;uniform vec4 u;uniform vec3 tinta;varying vec2 v;
      float z(vec2 p){return texture2D(d,p).r;}
      void main(){vec4 k=texture2D(c,v);float o=z(v),l=1./(1./cl.x-o*(1./cl.x-1./cl.y));
        vec2 a=px,b=vec2(px.x,-px.y);vec4 n=vec4(z(v+a),z(v-a),z(v+b),z(v-b));
        float s=k.a<.02?0.:max(n.x+n.y-2.*o,n.z+n.w-2.*o),m=s*l*l*(1./cl.x-1./cl.y);
        float t=u.x*(1.+l*.035),e=smoothstep(t,t*2.2,m)*u.z*clamp(k.a,0.,1.)*(1.-smoothstep(u.y*.5,u.y,l));
        vec3 h=max(k.rgb,0.);float g=dot(h,vec3(.2126,.7152,.0722));h=max(mix(vec3(g),h,u.w),0.);
        gl_FragColor=vec4(mix(h,tinta,e),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    })
    this.fsq = new FullScreenQuad(this.mat); this.grosor = o.grosor ?? 1.5
  }
  grosor: number
  setSize(w: number, h: number) { this.rt.setSize(w, h); const g = Math.max(1, this.grosor * h / 1080); this.mat.uniforms.px.value.set(g / w, g / h) }
  render(r: T.WebGLRenderer, salida: T.WebGLRenderTarget | null) {
    this.mat.uniforms.cl.value.set(this.cam.near, this.cam.far)
    r.setRenderTarget(this.rt); r.clear(); r.render(this.s, this.cam); r.setRenderTarget(salida); this.fsq.render(r)
  }
  dispose() { this.rt.depthTexture?.dispose(); this.rt.dispose(); this.mat.dispose(); this.fsq.dispose() }
}
