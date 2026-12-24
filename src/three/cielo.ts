import * as T from 'three'
/** Cielo pintado: degradado, nubes y estrellas. modo 0 día, 1 noche, 2 ocaso con humo, 3 ocaso con sol. */
export const cieloPintado = (c: readonly [number, number] | readonly number[], dir: readonly number[], modo: number, radio = 520) => {
  const u = { a: { value: new T.Color(c[0]) }, b: { value: new T.Color(c[1]) }, t: { value: 0 }, m: { value: modo }, sol: { value: new T.Vector3(dir[0], dir[1], dir[2]).normalize() } }
  const malla = new T.Mesh(new T.SphereGeometry(radio, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: u, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform vec3 a,b,sol;uniform float t,m;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    float fb(vec2 p){float s=0.,k=.5;for(int i=0;i<5;i++){s+=k*n2(p);p=p*2.03+7.;k*=.5;}return s;}
    void main(){vec3 e=normalize(d);float y=max(e.y,0.);vec3 c=mix(b,a,pow(y,.55));vec2 p=e.xz/(y+.18);float f=fb(p*1.3+t*.008);
    if(m<.5){c=mix(c,vec3(1.),smoothstep(.48,.78,f)*.9*smoothstep(0.,.12,e.y));c+=vec3(1.,.85,.5)*pow(max(dot(e,sol),0.),220.)*3.;}
    else if(m<1.5){c+=vec3(.9,.25,.9)*smoothstep(.5,.9,f)*.25;vec2 g=floor(e.xz/(abs(e.y)+.3)*90.);c+=step(.9965,h(g))*vec3(.8,.9,1.)*smoothstep(.05,.3,e.y);}
    else if(m>2.5){float g=smoothstep(.45,.8,f)*smoothstep(0.,.1,e.y);vec3 h=normalize(vec3(sol.x,max(.06,sol.y*.25),sol.z));float k=max(dot(e,h),0.);c=mix(c,mix(vec3(.42,.2,.26),vec3(1.,.72,.42),pow(k,3.)),g*.85);c+=vec3(1.,.62,.25)*(pow(k,9.)*.45+pow(k,500.)*5.);}
    else{c=mix(c,vec3(.05,.03,.04),smoothstep(.4,.7,f)*.85*smoothstep(0.,.2,e.y+.05));c+=vec3(1.,.3,.05)*pow(1.-y,9.)*.35;}
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` }))
  malla.renderOrder = -1; return { malla, t: u.t }
}
